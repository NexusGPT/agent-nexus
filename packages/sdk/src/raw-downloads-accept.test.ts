import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { NexusClient } from "./client";
import { NexusConnectionError } from "./errors";

/**
 * A raw-response route is asked for the media types it serves. `openStream` used to send
 * `Accept: text/event-stream` for every one of them, so a CSV export, a ZIP archive or an
 * audio preview was requested as an event stream — a format those routes never produce.
 */

function recordingClient(): { client: NexusClient; accepts: string[] } {
  const accepts: string[] = [];
  const fetchImpl: typeof globalThis.fetch = async (_input, init) => {
    accepts.push(new Headers(init?.headers).get("accept") ?? "<none>");
    return new Response("a,b\n1,2\n", { status: 200, headers: { "content-type": "text/csv" } });
  };
  return {
    client: new NexusClient({
      apiKey: "nxs_test",
      baseUrl: "https://api.nexusgpt.io",
      fetch: fetchImpl,
      maxRetries: 0
    }),
    accepts
  };
}

describe("raw downloads ask for their own media types", () => {
  // Reds if a raw route is rendered without its content types, or `openStream` ignores them.
  it("sends each route's content types as Accept", async () => {
    const { client, accepts } = recordingClient();

    const csv = await client.analytics.exportCsv({ timePeriod: "last_7_days" });
    await client.cueTranscripts.export();
    await client.workspaces.downloadFolderArchive("docs");
    await client.v1.tracing.tracingAnalyticsExport();

    expect(csv).toBe("a,b\n1,2\n");
    expect(accepts).toEqual([
      "text/csv",
      "application/x-ndjson, application/json",
      "application/zip",
      "text/csv, application/json"
    ]);
  });

  // Reds if an export reads the body with a bare `.text()`: a connection dropped mid-body
  // would then surface as the raw transport error instead of the SDK's connection error.
  it("maps a body that fails mid-read to NexusConnectionError", async () => {
    const droppingBody = () =>
      new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new TextEncoder().encode("a,b\n"));
          controller.error(new TypeError("terminated"));
        }
      });
    const client = new NexusClient({
      apiKey: "nxs_test",
      baseUrl: "https://api.nexusgpt.io",
      fetch: async () => new Response(droppingBody(), { status: 200 }),
      maxRetries: 0
    });

    await expect(client.analytics.exportCsv()).rejects.toBeInstanceOf(NexusConnectionError);
    await expect(client.cueTranscripts.export()).rejects.toBeInstanceOf(NexusConnectionError);
  });

  // CONTROL: a real stream is still asked for as one, so the arm above is not satisfied by
  // a header that simply stopped being sent.
  it("still asks a chat stream for `text/event-stream`", async () => {
    const { client, accepts } = recordingClient();
    await client.v1.chat.chatResumeStream("deployment-uuid");
    expect(accepts).toEqual(["text/event-stream"]);
  });

  // Reds when a generated raw route reaches `openStream` without naming what it accepts.
  it("every generated `openStream` call names the route's content types", () => {
    const source = readFileSync(join(__dirname, "v1", "resources.generated.ts"), "utf8");
    const calls = [...source.matchAll(/this\.http\.openStream\(([^\n]*)\);/g)].map(
      ([, args]) => args
    );
    // The scan is alive: nine raw routes when this was written.
    expect(calls.length).toBeGreaterThan(5);
    expect(calls.filter((args) => !/, "[a-z]+\/[^"]+"\)?$/.test(args))).toEqual([]);
  });
});
