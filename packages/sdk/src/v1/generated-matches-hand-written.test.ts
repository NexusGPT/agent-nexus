import { describe, expect, it } from "vitest";

import { HttpClient } from "../http-client";
import { type AssetsResource, AssetsResource as AssetsResourceImpl } from "../resources/assets";
import { ChatResource } from "../resources/chat";
import {
  type DeploymentFoldersResource,
  DeploymentFoldersResource as DeploymentFoldersResourceImpl
} from "../resources/deployment-folders";
import {
  type PhoneNumbersResource,
  PhoneNumbersResource as PhoneNumbersResourceImpl
} from "../resources/phone-numbers";
import type { Equals, Expect } from "../v1-contract-equality";
import {
  V1Api,
  type V1Assets,
  V1Assets as V1AssetsImpl,
  type V1DeploymentFolders,
  V1DeploymentFolders as V1DeploymentFoldersImpl,
  type V1PhoneNumbers,
  V1PhoneNumbers as V1PhoneNumbersImpl
} from "./resources.generated";

/**
 * PARITY between the generated v1 client and the hand-written resources that
 * customers already depend on, for three resources of three shapes:
 *
 * | resource | shape |
 * |---|---|
 * | `deploymentFolders` | plain CRUD — list, create, update, delete, assign |
 * | `phoneNumbers` | a paged list (`PageResponse<T>`), a bounded search, CRUD |
 * | `assets` | a multipart file upload, get, delete, and a paged list |
 *
 * Before any hand-written resource can be switched to generated code, its PUBLIC
 * signature has to be one the generated method reproduces — otherwise the switch
 * is a breaking change dressed as a refactor. This file is where that is proved
 * or the difference is named.
 *
 * ## Two verdicts, and which one each method gets
 *
 * - **`Expect<Equals<Hand, Generated>>`** — the method TYPES are identical:
 *   parameters, optionality, return. Exact equality, not mutual assignability
 *   (see `../v1-contract-equality.ts`), so `any` on either side fails it.
 * - **A named divergence** — `Expect<Equals<…, false>>` pins that the two DIFFER
 *   (so a later fix on either side reds this file and the row is removed), and
 *   `Expect<CallerSafe<Hand, Generated>>` states which direction a switch would
 *   be safe in: every call a customer writes against the hand-written method
 *   still compiles against the generated one, and what it returns is still
 *   assignable to what the customer was reading.
 *
 * These are checked by `tsc` (`pnpm --filter @agent-nexus/sdk typecheck` reads
 * `src/**`, tests included), never by vitest, which strips types. The vitest arms
 * at the bottom prove the OTHER half — that both methods put the same request on
 * the wire.
 */

/** Calls that compile against `H` still compile against `G`, and `G`'s result reads as `H`'s. */
type CallerSafe<H, G> = H extends (...args: infer HA) => Promise<infer HR>
  ? G extends (...args: infer GA) => Promise<infer GR>
    ? [HA] extends [GA]
      ? [GR] extends [HR]
        ? true
        : false
      : false
    : false
  : false;

// ─── deploymentFolders — plain CRUD ─────────────────────────────────────────

export type DeploymentFoldersParity = [
  Expect<Equals<DeploymentFoldersResource["list"], V1DeploymentFolders["deploymentFolderList"]>>,
  Expect<
    Equals<DeploymentFoldersResource["create"], V1DeploymentFolders["deploymentFolderCreate"]>
  >,
  Expect<
    Equals<DeploymentFoldersResource["delete"], V1DeploymentFolders["deploymentFolderDelete"]>
  >,
  Expect<
    Equals<DeploymentFoldersResource["assign"], V1DeploymentFolders["deploymentFolderAssign"]>
  >,
  // DIVERGENCE — `update(folderId, body)`: the hand-written method REQUIRES `body`,
  // the generated one makes it optional because every field of the contract's
  // `UpdateDeploymentFolderBodySchema` is optional, so the route accepts `{}`.
  // Neither is drift; the hand-written signature is the stricter convention.
  // A switch is caller-safe: every hand-written call compiles against generated.
  Expect<
    Equals<
      Equals<DeploymentFoldersResource["update"], V1DeploymentFolders["deploymentFolderUpdate"]>,
      false
    >
  >,
  Expect<
    CallerSafe<DeploymentFoldersResource["update"], V1DeploymentFolders["deploymentFolderUpdate"]>
  >
];

// ─── phoneNumbers — a paged list ────────────────────────────────────────────

export type PhoneNumbersParity = [
  Expect<Equals<PhoneNumbersResource["list"], V1PhoneNumbers["phoneNumberList"]>>,
  Expect<Equals<PhoneNumbersResource["buy"], V1PhoneNumbers["phoneNumberBuy"]>>,
  Expect<Equals<PhoneNumbersResource["get"], V1PhoneNumbers["phoneNumberGet"]>>,
  // Equal because the generator narrows the contract's `z.preprocess(…)` boolean
  // flags (`sms` / `mms` / `voice`) to the type they parse to: zod infers their
  // INPUT as `unknown`, and the oracle asserts that narrowing ASSIGNABLE to it.
  Expect<
    Equals<PhoneNumbersResource["searchAvailable"], V1PhoneNumbers["phoneNumberSearchAvailable"]>
  >,
  Expect<Equals<PhoneNumbersResource["release"], V1PhoneNumbers["phoneNumberRelease"]>>
];

// ─── assets — a multipart upload ────────────────────────────────────────────

export type AssetsParity = [
  Expect<Equals<AssetsResource["upload"], V1Assets["assetUpload"]>>,
  Expect<Equals<AssetsResource["get"], V1Assets["assetGet"]>>,
  Expect<Equals<AssetsResource["delete"], V1Assets["assetDelete"]>>,
  // Equal because `AssetList` declares its bare-array `Response` and takes a
  // `page`, so the generator renders it as a page of the same element the
  // hand-written `PageResponse<Asset>` promises.
  Expect<Equals<AssetsResource["list"], V1Assets["assetList"]>>
];

// ─── The arm that must NOT compile — proof the checks above can bite ────────

/**
 * A deliberately wrong shape. If `Equals` ever degraded to something that
 * accepted any pair — both sides `any`, a broken import resolving to `unknown` —
 * every parity row above would pass in silence. This row would then compile, and
 * the `@ts-expect-error` would itself become the error.
 */
// @ts-expect-error — `get` returns an Asset, `delete` returns a delete result: they must differ.
export type MustNotCompile = Expect<Equals<AssetsResource["get"], V1Assets["assetDelete"]>>;

// ─── The wire: both methods send the same request ───────────────────────────

interface Sent {
  method: string;
  url: string;
  body: string | null;
  /** The multipart field names, in order, when the body is a form. */
  formKeys: string[] | null;
  /** Which credential the request carried — the org key, a chat-session token, or none. */
  credential: "api-key" | "chat-session" | "none";
}

function credentialOf(headers: Headers): Sent["credential"] {
  if (headers.has("x-chat-session-token")) return "chat-session";
  if (headers.has("api-key")) return "api-key";
  return "none";
}

function recordingHttp(payload: unknown, meta?: unknown): { http: HttpClient; sent: Sent[] } {
  const sent: Sent[] = [];
  const fetchImpl: typeof globalThis.fetch = async (input, init) => {
    const body = init?.body;
    sent.push({
      method: init?.method ?? "GET",
      url: String(input),
      body: typeof body === "string" ? body : null,
      formKeys: body instanceof FormData ? [...body.keys()] : null,
      credential: credentialOf(new Headers(init?.headers))
    });
    return new Response(JSON.stringify({ success: true, data: payload, meta }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  };
  const http = new HttpClient({
    baseUrl: "https://example.invalid",
    apiKey: "k",
    fetch: fetchImpl,
    maxRetries: 0
  });
  return { http, sent };
}

describe("the generated v1 client sends what the hand-written resources send", () => {
  it("deploymentFolders: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new DeploymentFoldersResourceImpl(hand.http);
    const g = new V1DeploymentFoldersImpl(gen.http);

    await h.list();
    await g.deploymentFolderList();
    await h.create({ name: "n" });
    await g.deploymentFolderCreate({ name: "n" });
    await h.update("f-1", { name: "m" });
    await g.deploymentFolderUpdate("f-1", { name: "m" });
    await h.delete("f-1");
    await g.deploymentFolderDelete("f-1");
    await h.assign({ deploymentId: "d", folderId: null });
    await g.deploymentFolderAssign({ deploymentId: "d", folderId: null });

    // Pinned to the literal requests rather than only to each other: the hand-written
    // resource now delegates to the generated one, so equality alone would hold whatever
    // either sent.
    const sentAs = (method: string, url: string, body: string | null) => ({
      method,
      url: `https://example.invalid/api/public/v1${url}`,
      body,
      formKeys: null,
      credential: "api-key"
    });
    expect(hand.sent).toEqual([
      sentAs("GET", "/deployment-folders", null),
      sentAs("POST", "/deployment-folders", '{"name":"n"}'),
      sentAs("PATCH", "/deployment-folders/f-1", '{"name":"m"}'),
      sentAs("DELETE", "/deployment-folders/f-1", null),
      sentAs("POST", "/deployment-folders/assign", '{"deploymentId":"d","folderId":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("phoneNumbers: the paged list sends the same query and returns the same page", async () => {
    const hand = recordingHttp([{ id: "p" }], { page: 2, limit: 1, total: 3 });
    const gen = recordingHttp([{ id: "p" }], { page: 2, limit: 1, total: 3 });
    const h = new PhoneNumbersResourceImpl(hand.http);
    const g = new V1PhoneNumbersImpl(gen.http);

    const handPage = await h.list({ page: 2, limit: 1 });
    const genPage = await g.phoneNumberList({ page: 2, limit: 1 });

    expect(gen.sent).toEqual(hand.sent);
    expect(hand.sent.map((sent) => [sent.method, sent.url])).toEqual([
      ["GET", "https://example.invalid/api/public/v1/phone-numbers?page=2&limit=1"]
    ]);
    expect(genPage).toEqual(handPage);
    expect(handPage.meta.paging).toBe("has-more");
  });

  it("assets: the upload is multipart on the same URL, under the same field", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const file = new Blob(["x"], { type: "image/png" });

    await new AssetsResourceImpl(hand.http).upload(file, "a.png");
    await new V1AssetsImpl(gen.http).assetUpload(file, "a.png");

    expect(hand.sent).toEqual([
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/assets",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      }
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });
});

/**
 * The chat visitor routes authenticate with a chat-session token and REFUSE the
 * org API key, so a generated method that could only send the key could never
 * reach them. `client.v1.withRequestOptions({ chatSessionToken })` is how a
 * caller binds the token; these arms prove the bound call matches the
 * hand-written `ChatResource`, and the unbound control proves the binding is what
 * changed the credential.
 */
describe("generated chat routes carry a bound chat-session token", () => {
  it("chatTurnStatus sends the token, and only the token, exactly as chat.status does", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});

    await new ChatResource(hand.http).status("dep-1", { token: "tok" });
    await new V1Api(gen.http)
      .withRequestOptions({ chatSessionToken: "tok" })
      .chat.chatTurnStatus("dep-1");

    expect(hand.sent[0]?.credential).toBe("chat-session");
    expect(gen.sent).toEqual(hand.sent);
  });

  it("the same call UNBOUND sends the org key — the binding is what changes it", async () => {
    const gen = recordingHttp({});
    await new V1Api(gen.http).chat.chatTurnStatus("dep-1");
    expect(gen.sent[0]?.credential).toBe("api-key");
  });

  it("binding returns a new client and leaves the receiver unbound", async () => {
    const gen = recordingHttp({});
    const v1 = new V1Api(gen.http);
    v1.withRequestOptions({ chatSessionToken: "tok" });
    await v1.chat.chatTurnStatus("dep-1");
    expect(gen.sent[0]?.credential).toBe("api-key");
  });
});

/**
 * A route declaring `multipart.multiple` takes a list of files under one field —
 * including an empty one, which its handlers accept. The hand-written
 * `chat.uploadAttachments` is the reference for both the parts and the credential.
 */
describe("generated multi-file uploads send every part", () => {
  const a = new Blob(["a"], { type: "image/png" });
  const b = new Blob(["b"], { type: "image/png" });

  it("chatUploadAttachments sends two parts under `files`, as uploadAttachments does", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});

    await new ChatResource(hand.http).uploadAttachments(
      "dep-1",
      [
        { file: a, fileName: "a.png" },
        { file: b, fileName: "b.png" }
      ],
      { token: "tok" }
    );
    await new V1Api(gen.http)
      .withRequestOptions({ chatSessionToken: "tok" })
      .chat.chatUploadAttachments("dep-1", [
        { file: a, fileName: "a.png" },
        { file: b, fileName: "b.png" }
      ]);

    expect(hand.sent[0]?.formKeys).toEqual(["files", "files"]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("an empty list sends an empty form rather than refusing", async () => {
    const gen = recordingHttp({});
    await new V1Api(gen.http)
      .withRequestOptions({ chatSessionToken: "tok" })
      .chat.chatUploadAttachments("dep-1", []);
    expect(gen.sent[0]?.formKeys).toEqual([]);
  });
});
