import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NexusClient } from "./client";
import { NexusTimeoutError } from "./errors";
import { DEFAULT_REQUEST_TIMEOUT_MS, LONG_RUNNING_TIMEOUT_MS, UPLOAD_TIMEOUT_MS } from "./timeouts";

/**
 * NEX-2492 — `POST /skills/tasks/:taskId/execute` runs a model before it can
 * answer. On a frontier model with structured JSON output that is 60–90 s, and
 * the SDK aborted every request at the transport's 30 s default: only fast or
 * degenerate generations ever came back, while the server ran to completion and
 * billed the tokens.
 *
 * It was reported against the CLI and patched there, in `task execute`, with a
 * command-local constant. That fixed one door. The SDK is the door every other
 * caller uses — a script, a customer integration, the CLI's own sibling
 * commands — and behind it the same request still aborted at 30 s.
 *
 * The fix states the deadline where the fact lives: the method that owns a
 * long-running route declares what it needs. These tests hold both halves of
 * that — the deadline a request actually runs under, and which operations are
 * in the set.
 */

// ---------------------------------------------------------------------------
// A fetch that never answers, and reports its own abort the way undici does
// ---------------------------------------------------------------------------

/**
 * Stand-in for a request the server is still working on.
 *
 * Resolves never; rejects only when the client's own abort fires, with the
 * `AbortError` `DOMException` that `HttpClient.attempt` maps to
 * {@link NexusTimeoutError}. So the deadline under test is the one that
 * actually armed the timer, not one read back off a config object.
 */
function neverAnsweringFetch() {
  return vi.fn(
    (_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(new DOMException("The operation was aborted.", "AbortError"));
        });
      })
  ) as unknown as typeof globalThis.fetch;
}

function clientThatNeverAnswers(timeout?: number): NexusClient {
  return new NexusClient({
    apiKey: "nxs_test",
    baseUrl: "https://api.nexusgpt.io",
    fetch: neverAnsweringFetch(),
    ...(timeout === undefined ? {} : { timeout })
  });
}

/**
 * The `NexusTimeoutError` a call ends in, or `null` while it is still waiting.
 *
 * Deliberately never awaits `call` itself: "still waiting" is one of the two
 * answers this has to be able to give, and awaiting a promise that is still
 * pending is how you wait out the test runner's own timeout instead of
 * reporting it.
 */
async function timeoutAfter(
  call: Promise<unknown>,
  advanceMs: number
): Promise<NexusTimeoutError | null> {
  // An array rather than a `let`: the assignment happens in a deferred callback,
  // which the compiler's flow analysis cannot see, so a nullable local would be
  // narrowed to `never` at the check below.
  const outcomes: unknown[] = [];
  call.then(
    () => outcomes.push(new Error("resolved, which this stub fetch never does")),
    (err: unknown) => outcomes.push(err)
  );

  await vi.advanceTimersByTimeAsync(advanceMs);
  // The rejection travels through `attempt` → `send` → `requestWithMeta` before
  // it reaches the handler above; each hop is a microtask.
  for (let i = 0; i < 10; i++) await Promise.resolve();

  if (outcomes.length === 0) return null;
  expect(outcomes[0]).toBeInstanceOf(NexusTimeoutError);
  return outcomes[0] as NexusTimeoutError;
}

describe("the deadline a request runs under", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("gives an ordinary read the 30 s default", async () => {
    const client = clientThatNeverAnswers();

    const err = await timeoutAfter(client.skills.getTask("task-uuid"), DEFAULT_REQUEST_TIMEOUT_MS);

    expect(err?.timeoutMs).toBe(DEFAULT_REQUEST_TIMEOUT_MS);
  });

  it("does NOT abort `executeTask` at 30 s — the generation is still legitimately running", async () => {
    const client = clientThatNeverAnswers();

    const stillWaiting = await timeoutAfter(
      client.skills.executeTask("task-uuid", { input: "…" }),
      DEFAULT_REQUEST_TIMEOUT_MS
    );

    // The whole of NEX-2492 in one assertion: at the 30 s mark the CLI used to
    // be told the API was unreachable, while the server was 30 s into a 90 s
    // generation it would go on to finish and bill.
    expect(stillWaiting).toBeNull();
  });

  it("aborts `executeTask` at its own deadline, and names it", async () => {
    const client = clientThatNeverAnswers();

    const err = await timeoutAfter(
      client.skills.executeTask("task-uuid", { input: "…" }),
      LONG_RUNNING_TIMEOUT_MS
    );

    expect(err?.timeoutMs).toBe(LONG_RUNNING_TIMEOUT_MS);
  });

  it("does NOT abort a 45 MB `uploadBatch` at 30 s — the body is still being sent", async () => {
    // The default deadline covers the whole request, body included, so a full
    // push pack on a slow uplink was aborted mid-send while the server went on
    // to write the files the client had given up on.
    const client = clientThatNeverAnswers();
    const stillSending = await timeoutAfter(
      client.workspaces.uploadBatch("docs", [{ path: "a.txt", file: new Blob(["x"]) }]),
      DEFAULT_REQUEST_TIMEOUT_MS
    );
    expect(stillSending).toBeNull();

    const err = await timeoutAfter(
      clientThatNeverAnswers().workspaces.uploadBatch("docs", [
        { path: "a.txt", file: new Blob(["x"]) }
      ]),
      UPLOAD_TIMEOUT_MS
    );
    expect(err?.timeoutMs).toBe(UPLOAD_TIMEOUT_MS);
  });

  it("lets an explicit client timeout override the operation's own, in both directions", async () => {
    // Down: the caller wants to give up sooner than the operation would.
    const impatient = clientThatNeverAnswers(5_000);
    const early = await timeoutAfter(
      impatient.skills.executeTask("task-uuid", { input: "…" }),
      5_000
    );
    expect(early?.timeoutMs).toBe(5_000);

    // Up: `--timeout 3600` on an ordinary route, which must not be clipped back
    // to 30 s. This is the direction the CLI's global flag depends on.
    const patient = clientThatNeverAnswers(3_600_000);
    const notYet = await timeoutAfter(
      patient.skills.getTask("task-uuid"),
      DEFAULT_REQUEST_TIMEOUT_MS
    );
    expect(notYet).toBeNull();
  });

  // Measured on staging: the first listen of a voice records its sample, and one voice took
  // over 30 s, so the caller was told the request timed out and the sample was stored anyway.
  // Reds if the generator renders a `longRunning` route through `with`.
  it("does NOT abort the generated `voicePreview` at 30 s, and aborts it at the long deadline", async () => {
    const body = { provider: "gpt-live", model: "gpt-live-1.1", voiceId: "flitz" } as const;
    const stillRecording = await timeoutAfter(
      clientThatNeverAnswers().v1.voices.voicePreview(body),
      DEFAULT_REQUEST_TIMEOUT_MS
    );
    expect(stillRecording).toBeNull();

    const err = await timeoutAfter(
      clientThatNeverAnswers().v1.voices.voicePreview(body),
      LONG_RUNNING_TIMEOUT_MS
    );
    expect(err?.timeoutMs).toBe(LONG_RUNNING_TIMEOUT_MS);
  });

  // Reds if the generator renders a multipart route through `with`: an asset upload was cut
  // off at 30 s like any read, while the body was still being sent.
  it("does NOT abort a generated multipart upload at 30 s, and aborts it at the upload deadline", async () => {
    const file = new Blob(["x"], { type: "image/png" });
    const stillSending = await timeoutAfter(
      clientThatNeverAnswers().v1.assets.assetUpload(file, "a.png"),
      DEFAULT_REQUEST_TIMEOUT_MS
    );
    expect(stillSending).toBeNull();

    const err = await timeoutAfter(
      clientThatNeverAnswers().v1.assets.assetUpload(file, "a.png"),
      UPLOAD_TIMEOUT_MS
    );
    expect(err?.timeoutMs).toBe(UPLOAD_TIMEOUT_MS);
  });

  // Reds if the hand-written skill create sends its ZIP on the default deadline. It stays
  // hand-written because the bundle is optional there, so the generator's rule never reaches it.
  it("does NOT abort `agents.skills.create` at 30 s, and aborts it at the upload deadline", async () => {
    const bundle = new Blob(["PK"], { type: "application/zip" });
    const stillSending = await timeoutAfter(
      clientThatNeverAnswers().agents.skills.create("agent-uuid", { name: "s" }, bundle),
      DEFAULT_REQUEST_TIMEOUT_MS
    );
    expect(stillSending).toBeNull();

    const err = await timeoutAfter(
      clientThatNeverAnswers().agents.skills.create("agent-uuid", { name: "s" }, bundle),
      UPLOAD_TIMEOUT_MS
    );
    expect(err?.timeoutMs).toBe(UPLOAD_TIMEOUT_MS);
  });

  // The API makes up to three calls to Twilio before it answers, 30 s each. Reds when the
  // transport stops telling the release apart, whichever client sent it.
  it.each([
    ["phoneNumbers.release", (c: NexusClient) => c.phoneNumbers.release("n-1")],
    ["v1.phoneNumbers", (c: NexusClient) => c.v1.phoneNumbers.phoneNumberRelease("n-1")]
  ])(
    "does NOT abort a release sent by `%s` at 30 s, and aborts it at the long deadline",
    async (_door, release) => {
      const stillReleasing = await timeoutAfter(
        release(clientThatNeverAnswers()),
        DEFAULT_REQUEST_TIMEOUT_MS
      );
      expect(stillReleasing).toBeNull();

      const err = await timeoutAfter(release(clientThatNeverAnswers()), LONG_RUNNING_TIMEOUT_MS);
      expect(err?.timeoutMs).toBe(LONG_RUNNING_TIMEOUT_MS);
    }
  );

  // Reds when the release's deadline reaches a read of the same path, or outranks the caller's.
  it("gives a read of the same number 30 s, and a release the caller's own timeout", async () => {
    const read = await timeoutAfter(
      clientThatNeverAnswers().phoneNumbers.get("n-1"),
      DEFAULT_REQUEST_TIMEOUT_MS
    );
    expect(read?.timeoutMs).toBe(DEFAULT_REQUEST_TIMEOUT_MS);

    const early = await timeoutAfter(
      clientThatNeverAnswers(5_000).phoneNumbers.release("n-1"),
      5_000
    );
    expect(early?.timeoutMs).toBe(5_000);
  });

  // Reds if `withLongDeadline` lays the route's deadline over the bound options.
  it("keeps a deadline the caller bound on the generated client", async () => {
    const bound = clientThatNeverAnswers().v1.withRequestOptions({ timeoutMs: 5_000 });
    const err = await timeoutAfter(
      bound.skills.skillsExecuteTask("task-uuid", { input: "…" }),
      5_000
    );
    expect(err?.timeoutMs).toBe(5_000);
  });
});

// ---------------------------------------------------------------------------
// Which operations are in the set
// ---------------------------------------------------------------------------

/**
 * The generated methods that ask the transport for the long deadline, read out of
 * `v1/resources.generated.ts`: each is a route whose contract declares `longRunning`.
 */
function generatedLongRunningMethods(): string[] {
  const source = readFileSync(join(__dirname, "v1", "resources.generated.ts"), "utf8");
  return [...source.matchAll(/^ {2}async (\w+)\([^\n]*\n[^\n]*this\.withLongDeadline\(/gm)]
    .map(([, name]) => name)
    .sort();
}

/**
 * Every SDK method that takes {@link LONG_RUNNING_TIMEOUT_MS}, read out of the
 * resource sources: either it declares the constant itself, or it delegates to a
 * generated method that asks for the long deadline (`return this.v1.<method>(`, or
 * `this.v1<Suffix>.<method>(` on a resource that spans several generated classes).
 * The second arm is what keeps a hand method in the set once it stops building its
 * own request — the deadline then lives in the generated client, not in its source.
 *
 * Read from source rather than asserted method by method because the failure
 * this guards is an ABSENCE: a new synchronous model-running route added
 * without a deadline looks exactly like a route that does not need one, and no
 * test that only checks the routes it already knows about would notice.
 */
function methodsDeclaringLongRunning(): string[] {
  const dir = join(__dirname, "resources");
  const longGenerated = new Set(generatedLongRunningMethods());
  const found: string[] = [];

  for (const file of readdirSync(dir).sort()) {
    if (!file.endsWith(".ts") || file.endsWith(".test.ts")) continue;
    const source = readFileSync(join(dir, file), "utf8");

    const resource = file.replace(/\.ts$/, "");
    // Walk the file once, remembering the most recent method signature, and
    // record it when the constant shows up before the next one starts.
    let currentMethod: string | undefined;
    for (const line of source.split("\n")) {
      const signature = /^\s{2}(?:async\s+)?([A-Za-z_$][\w$]*)\s*[(<]/.exec(line);
      if (signature) currentMethod = signature[1];
      if (!currentMethod) continue;
      const delegate = /this\.v1[A-Za-z0-9]*(?:\([^)]*\))?\.(\w+)\(/.exec(line)?.[1];
      if (
        line.includes("timeoutMs: LONG_RUNNING_TIMEOUT_MS") ||
        (delegate !== undefined && longGenerated.has(delegate))
      ) {
        found.push(`${resource}.${currentMethod}`);
      }
    }
  }

  return found.sort();
}

/**
 * The operations that cannot answer without first running a model, or without
 * waiting on a third party that may itself be running one.
 *
 * Membership is a judgement about the ROUTE, so it is stated here rather than
 * derived: adding a name is a claim that the server holds the connection open
 * across work of unbounded length, and removing one is a claim that it no
 * longer does.
 *
 * Deliberately absent, with reasons, so the omissions are not read as oversight:
 *   - `emulator.sendMessage` — the SERVER bounds its own wait at 25 s
 *     (`EMULATOR_TURN_SYNC_WAIT_MS`) and returns `status: "processing"` for a
 *     slow turn, so the 30 s default already outlasts anything it can do.
 *   - `evaluations.execute` / `evaluations.judge` — these acknowledge and run in
 *     the background; progress is read from `getSession()`.
 *   - `workflows.testWorkflow` — likewise an acknowledgement: its result type is
 *     `{ executionId, status: "RUNNING" }`, and the run is followed with
 *     `getExecutionStatus()`. Its sibling `testNode` IS here, because that one
 *     answers with the node's own output.
 *   - `skills.generateDocumentTemplate` — renders a docx/pptx from stored
 *     variables and uploads it. Slow-ish I/O, but no model runs: the route is
 *     templating, not generation in the sense this deadline is about.
 *   - `phoneNumbers.release` — it has the long deadline, given by the transport
 *     and not declared by the method: see `./phone-number-release.ts`.
 */
const LONG_RUNNING_OPERATIONS = [
  "agents.generateProfilePicture",
  "golden-conversations.generate",
  "prompt-assistant.chat",
  "skills.executeTask",
  "skills.testExternalTool",
  "tool-discovery.execute",
  "workflows.testNode"
].sort();

/**
 * The generated methods that take the long deadline. Each is a route whose contract declares
 * `longRunning`: the hand-written operations above, plus `voicePreview`, which has no
 * hand-written twin.
 */
const GENERATED_LONG_RUNNING_METHODS = [
  "agentGenerateProfilePicture",
  "goldenConversationGenerate",
  "promptAssistantChat",
  "skillsExecuteTask",
  "skillsTestExternalTool",
  "toolDiscoveryExecute",
  "voicePreview",
  "workflowTestingTestNode"
];

/**
 * Every generated method that builds a multipart body, read out of
 * `v1/resources.generated.ts`, with the deadline helper its call goes through.
 */
function generatedMultipartBindings(): Array<[string, string]> {
  const source = readFileSync(join(__dirname, "v1", "resources.generated.ts"), "utf8");
  return [
    ...source.matchAll(/^ {2}async (\w+)\([^\n]*\n[^\n]*this\.(\w+)\(\{ body: toFormData\(/gm)
  ].map(([, name, bind]) => [name, bind]);
}

describe("multipart uploads", () => {
  // Reds when a multipart route is rendered on the default deadline. The long deadline is
  // also ten minutes, so a route that is both may take either.
  it("every generated multipart method takes the upload or the long deadline", () => {
    const bindings = generatedMultipartBindings();
    // The scan is alive: fifteen multipart routes when this was written.
    expect(bindings.length).toBeGreaterThan(10);
    expect(bindings.filter(([, bind]) => bind === "with")).toEqual([]);
    expect(bindings.map(([name]) => name)).toContain("workspaceUploadBatch");
  });

  // Reds when a hand-written resource builds a form and sends it without the upload
  // deadline — the generator's rule does not reach a method it did not render.
  it("every hand-written form upload takes the upload deadline", () => {
    const sites = handWrittenFormUploads();
    // The scan is alive: `agent-skills.ts#create` is the one hand-written form upload.
    expect(sites.map(([file]) => file)).toContain("agent-skills.ts");
    expect(
      sites.filter(([, request]) => !request.includes("timeoutMs: UPLOAD_TIMEOUT_MS"))
    ).toEqual([]);
  });
});

/**
 * Each hand-written `new FormData()` in `resources/`, paired with the text from it to the end
 * of the first `this.http.request(…)` call after it — the request that sends that form.
 */
function handWrittenFormUploads(): Array<[string, string]> {
  const dir = join(__dirname, "resources");
  const sites: Array<[string, string]> = [];
  for (const file of readdirSync(dir).sort()) {
    if (!file.endsWith(".ts") || file.endsWith(".test.ts")) continue;
    const source = readFileSync(join(dir, file), "utf8");
    for (const [request] of source.matchAll(
      /new FormData\(\)[\s\S]*?this\.http\.request[\s\S]*?\}\);/g
    )) {
      sites.push([file, request]);
    }
  }
  return sites;
}

describe("the set of long-running operations", () => {
  // Reds when a contract route gains or loses `longRunning` without this list moving.
  it("is the same for the generated client, plus the route only it has", () => {
    expect(generatedLongRunningMethods()).toEqual(GENERATED_LONG_RUNNING_METHODS);
  });

  it("is exactly the routes that run a model or wait on a third party", () => {
    expect(methodsDeclaringLongRunning()).toEqual(LONG_RUNNING_OPERATIONS);
  });

  it("finds the declarations at all — the scan is alive", () => {
    // Guards the scan itself: a regex that silently matched nothing would make
    // the assertion above pass against an empty expectation just as happily.
    expect(methodsDeclaringLongRunning().length).toBeGreaterThan(0);
  });

  it("states the deadline through the constant, never as a bare number", () => {
    const dir = join(__dirname, "resources");
    // The denominator. A renamed directory, a sparse checkout or a listing that
    // resolved nothing all leave `offenders` empty and print the same green.
    // The sibling control above floors a DIFFERENT scan — the declarations, not
    // this directory — so it says nothing about this one. 45 files today.
    const resourceFiles = readdirSync(dir).sort();
    expect(resourceFiles.length, "the resources listing resolved nothing").toBeGreaterThan(20);

    const offenders: string[] = [];

    for (const file of resourceFiles) {
      if (!file.endsWith(".ts") || file.endsWith(".test.ts")) continue;
      const source = readFileSync(join(dir, file), "utf8");
      for (const [, raw] of source.matchAll(/timeoutMs:\s*([^,\n}]+)/g)) {
        const value = raw.trim();
        // A deadline must NAME the constant it is built from. Equality to
        // `LONG_RUNNING_TIMEOUT_MS` is the common case; a route whose deadline is
        // genuinely derived — `awaitThread` sizes its abort off the hold the caller
        // asked the server for — still qualifies, because it references a named
        // `*_MS` constant rather than picking a number. What stays refused is the
        // bare literal, which is the thing that reads as fixed.
        if (!/[A-Z0-9_]*_MS\b/.test(value)) offenders.push(`${file}: ${value}`);
      }
    }

    // A literal here is how the two classes drift back together: a "safe" 60_000
    // on one route reads as fixed and still aborts the 90 s generation this
    // whole mechanism exists for.
    expect(offenders).toEqual([]);
  });
});
