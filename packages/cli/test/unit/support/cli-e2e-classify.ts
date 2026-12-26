/**
 * The harness behind the `scripts/cli-e2e-classify-failure.sh` tests: it drives the
 * REAL classifier end to end against a fixture window, with `gh` and `curl` stubbed
 * to fake the network and nothing else, and the REAL `jq` evaluating the script's
 * own filters.
 *
 * The one piece of state, the curl-call reader, is module-scoped and replaced by
 * every `classify`, so a test reads it only after the `classify` it is asking
 * about, and vitest's per-file module isolation keeps two files from sharing it.
 *
 * ⚠️ THE ONE HONEST GAP: real `gh --jq` embeds gojq, and this runs jq. The two agree
 * on every construct the script's filters use (`last` over an empty array is `null`,
 * `select(. != null)`, `min // ""`), but they are not the same engine, so this rig
 * cannot report a divergence between them.
 */
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import * as path from "node:path";

import { execFileAsync } from "./child-process-async";

export const REPO_ROOT = path.resolve(__dirname, "..", "..", "..", "..", "..");

/**
 * The classifier every arm drives.
 *
 * Overridable through `CLI_E2E_CLASSIFY_SCRIPT`, so an arm can be re-run against a
 * NAMED revision:
 *
 *     git show <sha>:scripts/cli-e2e-classify-failure.sh > /tmp/c.sh
 *     CLI_E2E_CLASSIFY_SCRIPT=/tmp/c.sh pnpm exec vitest run test/unit/cli-e2e-…
 *
 * 🔴 A STRAY OVERRIDE WOULD MAKE EVERY ARM MEASURE THE WRONG FILE AND SAY NOTHING
 * ABOUT THIS TREE. So an override that does not resolve to a file THROWS at
 * collection instead of falling back to the tree's own classifier.
 */
function resolveScript(): string {
  const override = process.env.CLI_E2E_CLASSIFY_SCRIPT;
  if (override === undefined || override === "") {
    return path.join(REPO_ROOT, "scripts", "cli-e2e-classify-failure.sh");
  }
  if (!existsSync(override)) {
    throw new Error(
      `CLI_E2E_CLASSIFY_SCRIPT is set to ${override}, which does not exist. ` +
        "Refusing to fall back to this tree's own classifier: a silent fallback " +
        "would report a measurement of the wrong file as a measurement of this one."
    );
  }
  return override;
}

export const SCRIPT = resolveScript();

export const THIS_SHA = "aaaa111111111111111111111111111111111111";
export const GREEN_SHA = "bbbb222222222222222222222222222222222222";

export const THIS_TREE = "tree1111111111111111111111111111111111111";
export const GREEN_TREE = "tree2222222222222222222222222222222222222";

export const THIS_CREATED = "2026-09-01T12:00:00Z";

/** Two backend commits, as `/api/version` names them. */
export const BACKEND = "abcd000000000000000000000000000000000001";
export const OTHER_BACKEND = "abcd000000000000000000000000000000000002";

export interface Run {
  readonly id: number;
  readonly head_sha: string;
  readonly created_at: string;
  readonly updated_at: string;
  readonly html_url: string;
  readonly event?: string;
  /**
   * REQUIRED, so that no fixture row can silently lack it. The classifier tests
   * success on this field rather than asking the API for a `status=success` page,
   * so a row without it is excluded — and a window of such rows reads as an empty
   * window, which is a verdict rather than an error.
   */
  readonly conclusion: string;
}

export const greenRun: Run = {
  id: 111,
  head_sha: GREEN_SHA,
  created_at: "2026-08-31T12:00:00Z",
  updated_at: "2026-08-31T12:05:00Z",
  html_url: "https://example.invalid/runs/111",
  event: "schedule",
  conclusion: "success"
};

/** The classifier's own run id, as the harness sets it. */
export const RUN_ID = "999";

/** A resolved `/api/version` read of `commit`, in the envelope `--record` writes. */
export const resolvedRead = (commit: string): Record<string, unknown> => ({
  ok: true,
  commitStatus: "resolved",
  commit,
  startedAt: "2026-08-31T00:00:00Z"
});

/** A job log as GitHub serves it, carrying the `--record` step's BEFORE read. */
export const greenLogFor = (read: unknown): string =>
  [
    "2026-08-31T12:01:00.0000000Z ##[group]Run bash scripts/cli-e2e-classify-failure.sh --record",
    "2026-08-31T12:01:01.0000000Z Backend build identity BEFORE the flows → /tmp/x.json",
    `2026-08-31T12:01:01.0000001Z   ${JSON.stringify(read)}`,
    ""
  ].join("\n");

/**
 * The between-runs axis MEASURED as "no deploy": this run's bracket held BACKEND on
 * both sides, and the last green run recorded BACKEND before its own flows. Spread
 * into a window whose arms are about something else, so that a changed tree reaches
 * the REPO arm on a measurement rather than abstaining on an unread axis.
 */
export const sameBackend = {
  bracket: { before: resolvedRead(BACKEND), after: resolvedRead(BACKEND) },
  greenLog: greenLogFor(resolvedRead(BACKEND))
} as const;

export interface Window {
  /** Runs of `cli-e2e.yml` the unfiltered listing returns. */
  readonly greenRuns: readonly Run[];
  /**
   * What a `status=success` request would be answered with, when that differs from
   * the unfiltered listing. The stub answers a request carrying `status=success` from
   * this array and every other request from `greenRuns`, so a classifier that still
   * asked for the filtered page reads it. Defaults to `greenRuns`.
   */
  readonly staleGreenRuns?: readonly Run[];
  /**
   * Make the COMPLETENESS read fail while every other query still answers. It is a
   * second call to the SAME url as the selection query, differing only in its jq, so
   * the stub discriminates on the filter.
   */
  readonly unreadablePageSpan?: boolean;
  /** Equal to THIS_TREE means "the repository did not change". */
  readonly greenTree?: string;
  /** Extra environment for the classifier — the step outcomes, chiefly. */
  readonly env?: Readonly<Record<string, string>>;
  /**
   * This run's two `/api/version` reads. Present, the classifier gets a base URL and
   * a `curl` that answers `after`; absent, the bracket is UNMEASURED and this run's
   * BEFORE read is missing.
   */
  readonly bracket?: { readonly before?: unknown; readonly after: unknown };
  /** The body the last green run's job log answers with. Absent: HTTP 404. */
  readonly greenLog?: string;
  /** Answer the green run's jobs listing with no `CLI: E2E flows` job. */
  readonly noGreenJob?: boolean;
  /** What Flow C recorded about its failure — an object, or raw text. */
  readonly flowClass?: unknown;
  /**
   * The diagnostic dump the flows appended during the run, verbatim. `undefined`
   * writes no file at all, which is NOT the same as an empty one.
   */
  readonly upstreamDump?: string;
}

/**
 * A stand-in for `gh api <path> --jq <filter>` that fakes the network and nothing
 * else: it picks a fixture body by API path and hands the script's OWN filter to the
 * real jq. `-r`, because `gh --jq` emits raw strings.
 */
const GH_STUB = `#!/usr/bin/env bash
set -uo pipefail
api_path=""
filter=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    api) shift ;;
    --jq) filter="$2"; shift 2 ;;
    *) api_path="$1"; shift ;;
  esac
done
printf '%s\\n' "\${api_path}" >> "\${GH_STUB_DIR}/gh-calls.txt"
if [[ -n "\${GH_STUB_FAIL_SPAN:-}" && "\${filter}" == *"(.workflow_runs | length)"* ]]; then
  printf 'stub gh: simulated completeness-read failure for %s\\n' "\${api_path}" >&2
  exit 1
fi
case "\${api_path}" in
  *"/commits/${GREEN_SHA}") body="\${GH_STUB_DIR}/green-commit.json" ;;
  *"/commits/"*)            body="\${GH_STUB_DIR}/this-commit.json" ;;
  *"/actions/runs/"*"/jobs") body="\${GH_STUB_DIR}/green-jobs.json" ;;
  *"/actions/runs/${RUN_ID}") body="\${GH_STUB_DIR}/this-run.json" ;;
  # The stale arm comes FIRST and is strictly narrower; ordered the other way the
  # broad arm swallows both and the distinction silently stops existing.
  *"cli-e2e.yml/runs"*"status=success"*) body="\${GH_STUB_DIR}/stale-green-runs.json" ;;
  *"cli-e2e.yml/runs"*)     body="\${GH_STUB_DIR}/green-runs.json" ;;
  *) printf 'stub gh: no fixture for %s\\n' "\${api_path}" >&2; exit 1 ;;
esac
jq -r "\${filter}" < "\${body}"
`;

/**
 * A stand-in for the two `curl` calls the classifier makes: `/api/version` on the
 * host under test, and the last green run's job log. It writes the fixture to the
 * `-o` file and prints the `-w` status. Every call is appended to `curl-calls.txt`.
 */
const CURL_STUB = `#!/usr/bin/env bash
out=""; url=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    -o) out="$2"; shift 2 ;;
    -w|-H|--max-time) shift 2 ;;
    http*) url="$1"; shift ;;
    *) shift ;;
  esac
done
printf '%s\\n' "\${url}" >> "\${GH_STUB_DIR}/curl-calls.txt"
case "\${url}" in
  */api/version) f="\${GH_STUB_DIR}/version.json" ;;
  */logs)        f="\${GH_STUB_DIR}/green-log.txt" ;;
  *)             f="" ;;
esac
if [[ -n "\${f}" && -f "\${f}" ]]; then cp "\${f}" "\${out}"; printf 200; else printf 404; fi
`;

/** The URLs the stubbed `curl` was asked for, by the most recent `classify`. */
let readCurlCalls = (): string => "";

export function lastCurlCalls(): string {
  return readCurlCalls();
}

/**
 * The real jq, refused rather than stubbed: a stub would evaluate the filter under
 * test with a reader of this file's own making, which would make every arm vacuous.
 * Probed once, on the first `classify`.
 */
let jqProbe: Promise<string> | undefined;

/** Run the classifier against one window and return everything it printed. */
export async function classify(window: Window): Promise<string> {
  jqProbe ??= execFileAsync("sh", ["-c", "command -v jq || true"]);
  if ((await jqProbe).trim() === "") {
    throw new Error(
      "jq is not installed — this test evaluates the REAL filter and will not stub it"
    );
  }

  const dir = mkdtempSync(path.join(tmpdir(), "cli-e2e-classify-"));
  const bin = path.join(dir, "bin");
  mkdirSync(bin);

  const write = (name: string, body: unknown): void =>
    writeFileSync(path.join(dir, name), JSON.stringify(body));

  write("this-commit.json", { commit: { tree: { sha: THIS_TREE } } });
  write("green-commit.json", { commit: { tree: { sha: window.greenTree ?? GREEN_TREE } } });
  write("this-run.json", { created_at: THIS_CREATED });
  write("green-runs.json", { workflow_runs: window.greenRuns });
  // Defaulted to the live array rather than to `[]`: an absent `staleGreenRuns` must
  // make the two requests INDISTINGUISHABLE.
  write("stale-green-runs.json", { workflow_runs: window.staleGreenRuns ?? window.greenRuns });
  write("green-jobs.json", {
    jobs: window.noGreenJob
      ? [{ id: 778, name: "something else" }]
      : [{ id: 777, name: "CLI: E2E flows" }]
  });
  writeFileSync(path.join(dir, "curl-calls.txt"), "");
  writeFileSync(path.join(dir, "gh-calls.txt"), "");
  const bracketFile = path.join(dir, window.bracket ? "bracket.json" : "no-such-bracket.json");
  if (window.bracket) {
    if (window.bracket.before !== undefined) write("bracket.json", window.bracket.before);
    write("version.json", window.bracket.after);
  }
  // Named unconditionally so the classifier always has the variable set, and WRITTEN
  // only when the window says so — an unset variable and an unwritten file are two
  // different states of this input and the script reports them differently.
  const dumpFile = path.join(dir, "diagnostic-dump.txt");
  if (window.upstreamDump !== undefined) writeFileSync(dumpFile, window.upstreamDump);
  const classFile = path.join(dir, "flow-c-class.json");
  if (window.flowClass !== undefined) {
    writeFileSync(
      classFile,
      typeof window.flowClass === "string" ? window.flowClass : JSON.stringify(window.flowClass)
    );
  }
  if (window.greenLog !== undefined)
    writeFileSync(path.join(dir, "green-log.txt"), window.greenLog);

  for (const [name, body] of [
    ["gh", GH_STUB],
    ["curl", CURL_STUB]
  ] as const) {
    writeFileSync(path.join(bin, name), body);
    chmodSync(path.join(bin, name), 0o755);
  }

  readCurlCalls = (): string => readFileSync(path.join(dir, "curl-calls.txt"), "utf8");
  return execFileAsync("bash", [SCRIPT], {
    env: {
      ...process.env,
      PATH: `${bin}${path.delimiter}${process.env.PATH ?? ""}`,
      GH_STUB_DIR: dir,
      GITHUB_REPOSITORY: "NexusGPT/nexus-sdk",
      GITHUB_RUN_ID: RUN_ID,
      GITHUB_SHA: THIS_SHA,
      GH_STUB_FAIL_SPAN: window.unreadablePageSpan ? "1" : "",
      // No bracket file and no base URL unless the window carries a bracket, so the
      // build-identity axis is `unmeasured` and neither read needs a network:
      // `probe_build_identity` returns `no-base-url` before it reaches curl.
      CLI_E2E_BUILD_IDENTITY_FILE: bracketFile,
      NEXUS_BASE_URL: window.bracket ? "https://stub.invalid" : "",
      GITHUB_STEP_SUMMARY: "",
      CLI_E2E_FLOW_C_CLASS_FILE: classFile,
      CLI_E2E_DIAGNOSTIC_DUMP_FILE: dumpFile,
      ...window.env
    }
  });
}

/** The `CLI E2E FAILURE CLASSIFICATION: <verdict>` token, or "" when absent. */
export function verdictOf(output: string): string {
  const row = /^CLI E2E FAILURE CLASSIFICATION: (\S+)$/m.exec(output);
  return row ? row[1] : "";
}

/** One labelled row of the COMMON block (`this run`, `deploys before`, …), or "". */
export function rowOf(output: string, label: string): string {
  const row = new RegExp(`^\\s*${label}:\\s*(.*)$`, "m").exec(output);
  return row ? row[1] : "";
}
