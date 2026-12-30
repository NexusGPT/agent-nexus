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
 *   it presents is its body, not its credential). `access` cannot say that, so the
 *   contract package lists those routes by name, and a backend spec holds that list
 *   equal to the handlers.
 */
import type { HttpClient, RequestOptions } from "@agent-nexus/sdk";
import {
  V1_ROUTES_READING_THE_CHAT_SESSION_HEADER,
  ZPublicApiV1
} from "@nexusgpt/types/public-api-v1";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  CHAT_SESSION_ROUTES,
  chatSessionTokenFor
} from "../../src/commands/v1/chat-session-credential";
import { V1_ROUTE_COMMANDS } from "../../src/commands/v1/generated/index.generated";
import type { V1RouteCommand } from "../../src/commands/v1/route-command";
import { sendV1Route } from "../../src/commands/v1/send-v1-route";

function routesAdmittingTheTokenByContract(): string[] {
  return Object.entries(ZPublicApiV1)
    .filter(([, { access }]) => "browser" in access && access.browser.token === "chat-session")
    .map(([name]) => name);
}

function routesAdmittingTheToken(): string[] {
  return [
    ...new Set([
      ...routesAdmittingTheTokenByContract(),
      ...V1_ROUTES_READING_THE_CHAT_SESSION_HEADER
    ])
  ].sort();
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
    // A floor for the contract half, and a known name for the listed one: a name no
    // descriptor carries would join the union above as a route that does not exist.
    expect(routesAdmittingTheTokenByContract()).toContain("ChatSendMessageStream");
    expect(Object.keys(ZPublicApiV1)).toEqual(
      expect.arrayContaining([...V1_ROUTES_READING_THE_CHAT_SESSION_HEADER])
    );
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
