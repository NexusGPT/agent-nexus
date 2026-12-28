import { NexusClient } from "@agent-nexus/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { attachPresetBundles } from "./add-preset.attach";
import type { PresetBundle } from "./add-preset.bundles";

/**
 * NEX-4809: an agent holds 20 skills, and `add-preset` sends one request per preset. A set
 * that does not fit has to be refused before the first request, because the ones that
 * landed are skipped by a re-run and the rest are refused again.
 */

const AGENT = "11111111-1111-4111-8111-111111111111";

function bundle(name: string): PresetBundle {
  return {
    preset: { name, repoPath: `skills/${name}`, description: name },
    zip: Buffer.from("zip"),
    fileCount: 1
  };
}

const names = (count: number) => Array.from({ length: count }, (_, i) => `attached-${i}`);

/** An agent already holding `attached`, and every write it was sent. */
function agentHolding(attached: readonly string[]) {
  const writes: string[] = [];
  const envelope = (data: unknown) =>
    new Response(JSON.stringify({ success: true, data }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  const fetchFn = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    if (method === "GET") {
      return envelope({ skills: attached.map((name) => ({ id: `id-${name}`, name })) });
    }
    writes.push(`${method} ${new URL(String(url)).pathname}`);
    return envelope({ id: "written" });
  });
  const client = new NexusClient({
    apiKey: "nxs_test",
    baseUrl: "https://api.example.com",
    fetch: fetchFn
  });
  return { client, writes };
}

describe("add-preset and the number of skills an agent holds", () => {
  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("attaches nothing when the set does not fit, and names both figures and the limit", async () => {
    const { client, writes } = agentHolding(names(19));

    await expect(
      attachPresetBundles(client, AGENT, [bundle("pdf"), bundle("docx")], false)
    ).rejects.toThrow(/holds 19 skill\(s\) and this would add 2, over the limit of 20/);

    expect(writes).toEqual([]);
  });

  it("fills the agent up to the limit", async () => {
    const { client, writes } = agentHolding(names(18));

    await attachPresetBundles(client, AGENT, [bundle("pdf"), bundle("docx")], false);

    expect(writes).toHaveLength(2);
  });

  it("does not count a preset that is already attached", async () => {
    const { client, writes } = agentHolding([...names(18), "pdf"]);

    await attachPresetBundles(client, AGENT, [bundle("pdf"), bundle("docx")], false);

    expect(writes).toHaveLength(1);
  });

  it("still replaces on a full agent, because a replacement adds nothing", async () => {
    const { client, writes } = agentHolding([...names(19), "pdf"]);

    await attachPresetBundles(client, AGENT, [bundle("pdf")], true);

    expect(writes).toHaveLength(1);
  });
});
