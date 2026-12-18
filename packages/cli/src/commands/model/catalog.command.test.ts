import type { V1 } from "@agent-nexus/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../../output";
import { buildRootProgram } from "../../root-program";
import { describePricing, describeVoice } from "./catalog-fields";

/**
 * `nexus model catalog [model-id]` — one leaf over the two catalog routes.
 *
 * The leaf's whole decision is which route the optional positional selects, so
 * each direction is its own `it`: a failing arm aborts its block, and one block
 * asserting both would score whichever arm a mutant reaches first.
 */

const fakeClient = {
  v1: {
    models: {
      catalogModelList: vi.fn(),
      catalogModelGet: vi.fn()
    }
  }
};

vi.mock("../../client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../client")>();
  return { ...actual, createClient: () => fakeClient };
});

const TEXT_ROW: V1.CatalogModelGetResponse = {
  modelId: "gpt-4.1",
  provider: "OPEN_AI",
  protocol: "OPENAI_RESPONSES",
  modality: "TEXT",
  displayName: "GPT-4.1",
  modelDisplayName: "GPT-4.1",
  contextSize: 1_047_576,
  enabled: true,
  lifecycle: {
    vendorShutdownAt: null,
    vendorReplacement: null,
    replacementModelId: null,
    retiresAt: null,
    lifecycleDoc: null
  },
  pricing: {
    billingUnit: "TOKENS",
    inputTokenPrice: 2,
    outputTokenPrice: 8,
    cacheReadTokenPrice: null,
    cacheWriteTokenPrice: null,
    audioInputTokenPrice: null,
    audioCacheReadTokenPrice: null,
    audioOutputTokenPrice: null,
    longContext: null
  },
  capabilities: { v: 1, modality: "TEXT", protocol: "OPENAI_RESPONSES" },
  voice: null
};

const VOICE = {
  provider: "gpt-live",
  voicesPath: "/voices?provider=gpt-live&model=gpt-live-1.1",
  web: true,
  phone: true
} as const;

/** Run one argv under `--json` through the real root, returning stdout. */
async function runJson(argv: string[]): Promise<string> {
  const stdout: string[] = [];
  const spy = vi
    .spyOn(console, "log")
    .mockImplementation((...a: unknown[]) => void stdout.push(a.map(String).join(" ")));
  try {
    await buildRootProgram().parseAsync(["node", "nexus", "--json", ...argv]);
  } finally {
    spy.mockRestore();
    setJsonMode(false);
  }
  return stdout.join("\n");
}

beforeEach(() => {
  vi.clearAllMocks();
  fakeClient.v1.models.catalogModelList.mockResolvedValue([TEXT_ROW]);
  fakeClient.v1.models.catalogModelGet.mockResolvedValue(TEXT_ROW);
});

afterEach(() => {
  process.exitCode = undefined;
});

describe("model catalog", () => {
  // Reds when the `modelId === undefined` test is inverted: the list route is
  // then never called and stdout is the single record, not `{data:[…]}`.
  it("with no model id, prints the whole catalog as {data:[…]}", async () => {
    const stdout = await runJson(["model", "catalog"]);
    expect(JSON.parse(stdout)).toEqual({ data: [TEXT_ROW] });
  });

  // Reds when the flag is parsed and not sent: the caller would get every modality back.
  it("sends --modality to the list route", async () => {
    await runJson(["model", "catalog", "--modality", "REALTIME_AUDIO"]);
    expect(fakeClient.v1.models.catalogModelList.mock.calls).toEqual([
      [{ modality: "REALTIME_AUDIO" }]
    ]);
  });

  // Reds when the list branch also runs for an id, or the id is not forwarded.
  it("with a model id, reads that one model by its modelId", async () => {
    await runJson(["model", "catalog", "gpt-4.1"]);
    expect(fakeClient.v1.models.catalogModelGet.mock.calls).toEqual([["gpt-4.1"]]);
  });

  // Reds when the get branch prints through `printList`, or narrows the record.
  it("with a model id, prints the model as one object", async () => {
    const stdout = await runJson(["model", "catalog", "gpt-4.1"]);
    expect(JSON.parse(stdout)).toEqual(TEXT_ROW);
  });
});

describe("describePricing names each billing unit's own rate", () => {
  // Three units, three distinct literals, so a mutant swapping two arms or
  // hardcoding one unit's sentence cannot pass every case.
  it.each([
    [TEXT_ROW.pricing, "$2 in / $8 out per 1M tokens"],
    [
      {
        billingUnit: "AUDIO_DURATION",
        audioDurationPricePerMinute: "0.006",
        audioMinimumBilledSeconds: null
      },
      "$0.006 per minute"
    ],
    [{ billingUnit: "CHARACTERS", characterPricePer1k: "0.3" }, "$0.3 per 1k characters"]
  ] as const)("%o → %s", (pricing: V1.CatalogModelGetResponse["pricing"], expected: string) => {
    expect(describePricing({ ...TEXT_ROW, pricing })).toBe(expected);
  });
});

describe("describeVoice names where a model runs and where its voices are", () => {
  // Reds when a text model's null block is read as a voice model's.
  it("is a dash for a model no voice session runs on", () => {
    expect(describeVoice(TEXT_ROW)).toBe("—");
  });

  // Reds when the provider, a surface or the model id is dropped from the cell.
  it("names the provider, both surfaces and the voices command", () => {
    expect(describeVoice({ ...TEXT_ROW, modelId: "gpt-live-1.1", voice: VOICE })).toBe(
      "gpt-live · web, phone · nexus deployment voices --provider gpt-live --model gpt-live-1.1"
    );
  });

  // A second value of `phone`, so a cell that always prints both surfaces cannot pass.
  it("leaves out the phone line for a model kept off it", () => {
    expect(
      describeVoice({ ...TEXT_ROW, modelId: "gpt-live-1.1", voice: { ...VOICE, phone: false } })
    ).toBe("gpt-live · web · nexus deployment voices --provider gpt-live --model gpt-live-1.1");
  });
});
