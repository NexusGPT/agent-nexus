/**
 * Which v1 routes take a chat-session token instead of the API key.
 *
 * The contract does not say, so `chat-session-credential.ts` keeps the list, and
 * this holds it EQUAL to what the backend's controllers declare: a route that
 * starts or stops accepting the token reds here. The controllers are read as text
 * because the CLI cannot import a NestJS controller.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { HttpClient, RequestOptions } from "@agent-nexus/sdk";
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

/** A handler admits the token by decorator, or reads its header itself (the refresh exchange). */
const ADMITS_TOKEN = /@AllowChatSessionToken\(|@Headers\(CHAT_SESSION_TOKEN_HEADER\)/;

function routesAdmittingTheToken(): string[] {
  const found: string[] = [];
  for (const file of readdirSync(CONTROLLERS).filter((f) => f.endsWith(".controller.ts"))) {
    const source = stripTsComments(readFileSync(path.join(CONTROLLERS, file), "utf8"));
    const prefix = /@Controller\("public\/v1\/?([^"]*)"\)/.exec(source)?.[1];
    if (prefix === undefined) continue;
    // One slice per handler: from its `@PublicAPI(` to the next one.
    for (const handler of source.split(/(?=@PublicAPI\()/).slice(1)) {
      const verb = /@(Get|Post|Put|Patch|Delete)\("([^"]*)"\)/.exec(handler);
      if (verb && ADMITS_TOKEN.test(handler)) {
        found.push(`${verb[1].toUpperCase()} /${prefix}/${verb[2]}`);
      }
    }
  }
  return found.sort();
}

const entry = (route: string): V1RouteCommand => {
  const found = V1_ROUTE_COMMANDS.find((e) => e.route === route);
  if (!found) throw new Error(`no v1 route ${route}`);
  return found;
};

afterEach(() => vi.unstubAllEnvs());

describe("chat-session routes", () => {
  it("are exactly the routes the backend lets a chat-session token reach", () => {
    const listed = [...CHAT_SESSION_ROUTES].map((r) => `${entry(r).method} ${entry(r).path}`);
    expect(routesAdmittingTheToken()).toEqual(listed.sort());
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
