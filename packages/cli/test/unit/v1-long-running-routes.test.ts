/**
 * Which `nexus v1` leaves wait past the ordinary 30 s.
 *
 * A leaf sends through the raw HTTP client and not through `client.v1`, so the SDK method's
 * long deadline does not reach it. The contract's `longRunning` is what both generators
 * read, and this holds every leaf's request equal to it.
 */
import { type HttpClient, LONG_RUNNING_TIMEOUT_MS, type RequestOptions } from "@agent-nexus/sdk";
import { ZPublicApiV1 } from "@nexusgpt/types/public-api-v1";
import { describe, expect, it } from "vitest";

import { V1_ROUTE_COMMANDS } from "../../src/commands/v1/generated/index.generated";
import type { V1RouteCommand } from "../../src/commands/v1/route-command";
import { sendV1Route } from "../../src/commands/v1/send-v1-route";

/** The deadline one leaf's request carries, or `undefined` for the client's default. */
async function deadlineOf(entry: V1RouteCommand): Promise<number | undefined> {
  const sent: RequestOptions[] = [];
  const http: Pick<HttpClient, "requestWithMeta" | "openStream"> = {
    requestWithMeta: (_method, _path, options = {}) => {
      sent.push(options);
      return Promise.reject(new Error("stub"));
    },
    openStream: (_method, _path, options = {}) => {
      sent.push(options);
      return Promise.reject(new Error("stub"));
    }
  };
  const path = Object.fromEntries(entry.pathParams.map((name) => [name, "x"]));
  await expect(sendV1Route(http, entry, { path, query: {}, body: {}, files: [] })).rejects.toThrow(
    "stub"
  );
  return sent[0]?.timeoutMs;
}

describe("long-running v1 routes", () => {
  // Reds if the renderer drops the field, or if the sender stops turning it into a deadline.
  it("wait as long as the contract says, and no other leaf does", async () => {
    const sendable = V1_ROUTE_COMMANDS.filter((entry) => entry.upload === null);
    const waiting: string[] = [];
    for (const entry of sendable) {
      const deadline = await deadlineOf(entry);
      if (deadline === undefined) continue;
      expect(deadline).toBe(LONG_RUNNING_TIMEOUT_MS);
      waiting.push(entry.route);
    }

    const declared = Object.entries(ZPublicApiV1)
      .filter(([, descriptor]) => "longRunning" in descriptor)
      .map(([name]) => name);
    // A known member: two empty lists would be equal and prove nothing.
    expect(declared).toContain("VoicePreview");
    expect(waiting.sort()).toEqual(declared.sort());
  });
});
