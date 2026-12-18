import type { V1 } from "@agent-nexus/sdk";

import type { Column, RecordField } from "../../output";

type CatalogModel = V1.CatalogModelGetResponse;

/** One catalog row's rates, in one cell, in the unit it bills in. */
export function describePricing(model: CatalogModel): string {
  const pricing = model.pricing;
  switch (pricing.billingUnit) {
    case "TOKENS": {
      const input = pricing.inputTokenPrice ?? pricing.audioInputTokenPrice;
      const output = pricing.outputTokenPrice ?? pricing.audioOutputTokenPrice;
      return `$${input ?? "?"} in / $${output ?? "?"} out per 1M tokens`;
    }
    case "AUDIO_DURATION":
      return `$${pricing.audioDurationPricePerMinute} per minute`;
    case "CHARACTERS":
      return `$${pricing.characterPricePer1k} per 1k characters`;
  }
}

/** The lifecycle, in one cell: `retires 2027-01-01 → gpt-5`, or `—`. */
export function describeLifecycle(model: CatalogModel): string {
  const { retiresAt, replacementModelId, vendorShutdownAt } = model.lifecycle;
  const parts: string[] = [];
  if (retiresAt !== null) parts.push(`retires ${retiresAt} → ${replacementModelId ?? "?"}`);
  if (vendorShutdownAt !== null) parts.push(`vendor shutdown ${vendorShutdownAt}`);
  return parts.length > 0 ? parts.join(" · ") : "—";
}

/**
 * Where a voice model runs and where its voices are, in one cell:
 * `gpt-live · web, phone · nexus deployment voices --provider gpt-live --model gpt-live-1.1`,
 * or `—` for a model a voice session does not run on.
 */
export function describeVoice(model: CatalogModel): string {
  const { voice } = model;
  if (voice === null) return "—";
  const surfaces = [...(voice.web ? ["web"] : []), ...(voice.phone ? ["phone"] : [])];
  return [
    voice.provider,
    surfaces.length > 0 ? surfaces.join(", ") : "no deployment",
    `nexus deployment voices --provider ${voice.provider} --model ${model.modelId}`
  ].join(" · ");
}

/** The table `model catalog` prints with no model id. */
export function catalogColumns(): readonly Column<CatalogModel>[] {
  return [
    { key: "modelId", label: "MODEL ID", width: 32 },
    { key: "provider", label: "PROVIDER", width: 11 },
    { key: "modality", label: "MODALITY", width: 15 },
    { key: "displayName", label: "NAME", width: 28 },
    { key: "contextSize", label: "CONTEXT", width: 10 }
  ];
}

/** The record `model catalog <model-id>` prints for one model. */
export function catalogFields(model: CatalogModel): readonly RecordField<CatalogModel>[] {
  return [
    { key: "modelId", label: "Model ID" },
    { key: "displayName", label: "Name" },
    { key: "provider", label: "Provider" },
    { key: "protocol", label: "Protocol" },
    { key: "modality", label: "Modality" },
    { key: "contextSize", label: "Context", format: () => String(model.contextSize ?? "—") },
    { key: "enabled", label: "Enabled" },
    { key: "pricing", label: "Pricing", format: () => describePricing(model) },
    { key: "lifecycle", label: "Lifecycle", format: () => describeLifecycle(model) },
    { key: "voice", label: "Voice", format: () => describeVoice(model) },
    { key: "capabilities", label: "Capabilities", format: () => JSON.stringify(model.capabilities) }
  ];
}
