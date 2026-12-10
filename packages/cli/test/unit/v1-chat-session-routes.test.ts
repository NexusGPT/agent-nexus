/**
 * Which v1 routes take a chat-session token instead of the API key.
 *
 * `chat-session-credential.ts` keeps the list, and this holds it EQUAL to the
 * backend: a route that starts or stops accepting the token reds here. Two
 * sources, because the backend admits the token two ways:
 *
 * - by CONTRACT — a descriptor whose `access.browser` is the chat-session token.
 *   The backend's `@V1Route` applies exactly that, so the contract is what the
 *   guard reads, and it is read here directly;
 * - by HAND — a handler that reads the token's header itself (the refresh
 *   exchange, whose contract admits a browser holding nothing because the token
 *   it presents is its body, not its credential). That is a fact of the handler
 *   and not of the contract, so the controllers are read as text for it: the CLI
 *   cannot import a NestJS controller.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { HttpClient, RequestOptions } from "@agent-nexus/sdk";
import { ZPublicApiV1 } from "@nexus/types/public-api-v1";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  CHAT_SESSION_ROUTES,
  chatSessionTokenFor
} from "../../src/commands/v1/chat-session-credential";
import { V1_ROUTE_COMMANDS } from "../../src/commands/v1/generated/index.generated";
import type { V1RouteCommand } from "../../src/commands/v1/route-command";
import { sendV1Route } from "../../src/commands/v1/send-v1-route";
import { stripTsComments } from "../../src/util/strip-ts-comments";

const CONTROLLERS = path.resolve(__dirname, "../../../../apps/backend/src/public/v1");

/** One handler's slice starts at the decorator naming its descriptor. */
const HANDLER_START = /(?=@V1(?:Anonymous)?Route\(ZPublicApiV1\.)/;
const DESCRIPTOR = /^@V1(?:Anonymous)?Route\(ZPublicApiV1\.(\w+)\)/;
const READS_THE_HEADER = /@Headers\(CHAT_SESSION_TOKEN_HEADER\)/;

function routesAdmittingTheTokenByContract(): string[] {
  return Object.entries(ZPublicApiV1)
    .filter(([, { access }]) => "browser" in access && access.browser.token === "chat-session")
    .map(([name]) => name);
}

function routesReadingTheHeader(): string[] {
  const found: string[] = [];
  for (const file of readdirSync(CONTROLLERS).filter((f) => f.endsWith(".controller.ts"))) {
    const source = stripTsComments(readFileSync(path.join(CONTROLLERS, file), "utf8"));
    for (const handler of source.split(HANDLER_START).slice(1)) {
      const name = DESCRIPTOR.exec(handler)?.[1];
      if (name !== undefined && READS_THE_HEADER.test(handler)) found.push(name);
    }
  }
  return found;
}

function routesAdmittingTheToken(): string[] {
  return [...new Set([...routesAdmittingTheTokenByContract(), ...routesReadingTheHeader()])].sort();
}

const entry = (route: string): V1RouteCommand => {
  const found = V1_ROUTE_COMMANDS.find((e) => e.route === route);
  if (!found) throw new Error(`no v1 route ${route}`);
  return found;
};

afterEach(() => vi.unstubAllEnvs());

describe("chat-session routes", () => {
  it("are exactly the routes the backend lets a chat-session token reach", () => {
    expect(routesAdmittingTheToken()).toEqual([...CHAT_SESSION_ROUTES].sort());
  });

  it("read both sources, so neither can silently empty", () => {
    // Floors, one per source. Killed by a contract read that matched no arm
    // (the first) or a controller read that split on a decorator no handler
    // carries (the second) — either would shrink the union above and red it,
    // but only these say WHICH half went dark.
    expect(routesAdmittingTheTokenByContract()).toContain("ChatSendMessageStream");
    expect(routesReadingTheHeader()).toEqual(["DeploymentChatSessionRefresh"]);
  });

  it("refuse without the token, and say which variable to set", () => {
    vi.stubEnv("NEXUS_CHAT_SESSION_TOKEN", "");
    expect(() => chatSessionTokenFor(entry("ChatTurnStatus"))).toThrow(/NEXUS_CHAT_SESSION_TOKEN/);
  });

  it("send the token, and no other route ever does", async () => {
    vi.stubEnv("NEXUS_CHAT_SESSION_TOKEN", "t0ken");
    const sent: RequestOptions[] = [];
    const http: Pick<HttpClient, "requestWithMeta" | "openStream"> = {
      requestWithMeta: (_method, _path, options = {}) => {
        sent.push(options);
        return Promise.reject(new Error("stub"));
      },
      openStream: () => Promise.reject(new Error("stub"))
    };
    for (const route of ["ChatTurnStatus", "AgentGet"]) {
      const e = entry(route);
      const request = { path: { deploymentId: "d", agentId: "a" }, query: {}, body: undefined };
      const chatSessionToken = chatSessionTokenFor(e);
      await expect(
        sendV1Route(http, e, { ...request, files: [], chatSessionToken })
      ).rejects.toThrow("stub");
    }
    expect(sent.map((o) => o.chatSessionToken)).toEqual(["t0ken", undefined]);
  });
});
