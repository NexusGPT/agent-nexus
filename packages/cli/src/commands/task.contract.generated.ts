// GENERATED FILE — DO NOT EDIT BY HAND.
// Source: packages/types/src/api/public/v1/contract/, via z.toJSONSchema.
// Regenerate: pnpm --filter @agent-nexus/cli run gen:contract-help
//
// NOTHING UNDER `src/` RE-DERIVES THIS. That needs Zod, which the published
// binary does not depend on, so `commands/contract-help.test.ts` checks the
// flags against this data and says so in its own header — it cannot tell you
// the data is current. `scripts/generated-drift.mjs` is what does: it
// regenerates and requires a byte-exact match, at review time in the
// `Generated config` job of pr-checks.yml and again on every push to
// staging/main.
//
// 🚨 THIS FILE IS ONE OF TWO OPINIONS, NEVER THE AUTHORITY. Where the CLI offers
// fewer values than the contract lists, the reason is declared at the flag itself and printed in --help;
// the flag sits in a command module pulled in by this namespace's registrar, `commands/task.ts`.
// The contract has already been the wrong one: it lists a deployment type the server 500s on.

import type { ContractEnum } from "../contract-binding";
import type { ProjectedDescriptor } from "../contract-help.render";

export const SKILLS_BULK_UPDATE_TASK_MODEL_CONFIG__BODY_MODEL_PROVIDER = {
  path: "SkillsBulkUpdateTaskModelConfig.Body.modelProvider",
  contractValues: [
    "OPEN_AI",
    "ANTHROPIC",
    "GOOGLE_AI",
    "KIMI",
    "JEV"
  ]
} as const satisfies ContractEnum;

export const SKILLS_BULK_UPDATE_TASK_MODEL_CONFIG__BODY_REASONING_LEVEL = {
  path: "SkillsBulkUpdateTaskModelConfig.Body.reasoningLevel",
  contractValues: [
    "minimal",
    "low",
    "medium",
    "high",
    "xhigh",
    "max",
    "fast",
    "detailed",
    "extended",
    "dynamic",
    "none"
  ]
} as const satisfies ContractEnum;

export const SKILLS_CREATE_TASK__BODY_KIND = {
  path: "SkillsCreateTask.Body.kind",
  contractValues: [
    "GENERATIVE",
    "DECISION"
  ]
} as const satisfies ContractEnum;

export const SKILLS_CREATE_TASK__BODY_MODEL_PROVIDER = {
  path: "SkillsCreateTask.Body.modelProvider",
  contractValues: [
    "OPEN_AI",
    "ANTHROPIC",
    "GOOGLE_AI",
    "KIMI",
    "JEV"
  ]
} as const satisfies ContractEnum;

export const SKILLS_CREATE_TASK__BODY_REASONING_LEVEL = {
  path: "SkillsCreateTask.Body.reasoningLevel",
  contractValues: [
    "minimal",
    "low",
    "medium",
    "high",
    "xhigh",
    "max",
    "fast",
    "detailed",
    "extended",
    "dynamic",
    "none"
  ]
} as const satisfies ContractEnum;

export const SKILLS_CREATE_TASK__BODY_INPUT_FORMAT = {
  path: "SkillsCreateTask.Body.inputFormat",
  contractValues: [
    "text",
    "json"
  ]
} as const satisfies ContractEnum;

export const SKILLS_CREATE_TASK__BODY_OUTPUT_FORMAT = {
  path: "SkillsCreateTask.Body.outputFormat",
  contractValues: [
    "text",
    "json",
    "template"
  ]
} as const satisfies ContractEnum;

export const SKILLS_DUPLICATE_TASK__BODY_MODEL_PROVIDER = {
  path: "SkillsDuplicateTask.Body.modelProvider",
  contractValues: [
    "OPEN_AI",
    "ANTHROPIC",
    "GOOGLE_AI",
    "KIMI",
    "JEV"
  ]
} as const satisfies ContractEnum;

export const SKILLS_EXECUTE_TASK__BODY_MODEL_OVERRIDE_MODEL_PROVIDER = {
  path: "SkillsExecuteTask.Body.modelOverride.modelProvider",
  contractValues: [
    "OPEN_AI",
    "ANTHROPIC",
    "GOOGLE_AI",
    "KIMI",
    "JEV"
  ]
} as const satisfies ContractEnum;

export const SKILLS_EXECUTE_TASK__BODY_MODEL_OVERRIDE_REASONING_LEVEL = {
  path: "SkillsExecuteTask.Body.modelOverride.reasoningLevel",
  contractValues: [
    "minimal",
    "low",
    "medium",
    "high",
    "xhigh",
    "max",
    "fast",
    "detailed",
    "extended",
    "dynamic",
    "none"
  ]
} as const satisfies ContractEnum;

export const SKILLS_EXECUTE_TASK__BODY_MODEL_OVERRIDE_THINKING_DISPLAY = {
  path: "SkillsExecuteTask.Body.modelOverride.thinkingDisplay",
  contractValues: [
    "summarized",
    "omitted"
  ]
} as const satisfies ContractEnum;

export const SKILLS_UPDATE_TASK__BODY_MODEL_PROVIDER = {
  path: "SkillsUpdateTask.Body.modelProvider",
  contractValues: [
    "OPEN_AI",
    "ANTHROPIC",
    "GOOGLE_AI",
    "KIMI",
    "JEV"
  ]
} as const satisfies ContractEnum;

export const SKILLS_UPDATE_TASK__BODY_REASONING_LEVEL = {
  path: "SkillsUpdateTask.Body.reasoningLevel",
  contractValues: [
    "minimal",
    "low",
    "medium",
    "high",
    "xhigh",
    "max",
    "fast",
    "detailed",
    "extended",
    "dynamic",
    "none"
  ]
} as const satisfies ContractEnum;

export const SKILLS_UPDATE_TASK__BODY_INPUT_FORMAT = {
  path: "SkillsUpdateTask.Body.inputFormat",
  contractValues: [
    "text",
    "json"
  ]
} as const satisfies ContractEnum;

export const SKILLS_UPDATE_TASK__BODY_OUTPUT_FORMAT = {
  path: "SkillsUpdateTask.Body.outputFormat",
  contractValues: [
    "text",
    "json",
    "template"
  ]
} as const satisfies ContractEnum;

export const SKILLS_ATTACH_TASK_COLLECTIONS_CONTRACT = {
  name: "SkillsAttachTaskCollections",
  method: "POST",
  route: "/public/v1/skills/tasks/:taskId/collections",
  fields: [
    { path: "PathVars.taskId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.collectionIds", slot: "Body", type: "array", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_BULK_UPDATE_TASK_MODEL_CONFIG_CONTRACT = {
  name: "SkillsBulkUpdateTaskModelConfig",
  method: "POST",
  route: "/public/v1/skills/tasks/bulk/model-config",
  fields: [
    { path: "Body.taskIds", slot: "Body", type: "array", required: true, depth: 0 },
    { path: "Body.modelName", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.modelProvider", slot: "Body", type: "string", required: true, depth: 0, enumValues: ["OPEN_AI", "ANTHROPIC", "GOOGLE_AI", "KIMI", "JEV"] },
    { path: "Body.customModelId", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.temperature", slot: "Body", type: "number", required: false, depth: 0 },
    { path: "Body.reasoningLevel", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["minimal", "low", "medium", "high", "xhigh", "max", "fast", "detailed", "extended", "dynamic", "none"] }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_CREATE_TASK_CONTRACT = {
  name: "SkillsCreateTask",
  method: "POST",
  route: "/public/v1/skills/tasks",
  fields: [
    { path: "Body.name", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.kind", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["GENERATIVE", "DECISION"] },
    { path: "Body.description", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.modelName", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.modelProvider", slot: "Body", type: "string", required: true, depth: 0, enumValues: ["OPEN_AI", "ANTHROPIC", "GOOGLE_AI", "KIMI", "JEV"] },
    { path: "Body.customModelId", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.prompt", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.temperature", slot: "Body", type: "number", required: false, depth: 0 },
    { path: "Body.reasoningLevel", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["minimal", "low", "medium", "high", "xhigh", "max", "fast", "detailed", "extended", "dynamic", "none"] },
    { path: "Body.inputFormat", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["text", "json"] },
    { path: "Body.outputFormat", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["text", "json", "template"] },
    { path: "Body.multimodal", slot: "Body", type: "boolean", required: false, depth: 0 },
    { path: "Body.allowDuplicate", slot: "Body", type: "boolean", required: false, depth: 0 },
    { path: "Body.fewShots", slot: "Body", type: "array", required: false, depth: 0 },
    { path: "Body.fewShots[].input", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.fewShots[].output", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.generation", slot: "Body", type: "object", required: true, depth: 0 },
    { path: "Body.generation.multimodal", slot: "Body", type: "boolean", required: false, depth: 1 },
    { path: "Body.generation.prompt", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.generation.expectedInput", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.generation.jsonInputSchema", slot: "Body", type: "object", required: false, depth: 1, opaque: true },
    { path: "Body.generation.expectedOutput", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.generation.jsonOutputSchema", slot: "Body", type: "object", required: false, depth: 1, opaque: true },
    { path: "Body.generation.documentTemplateId", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.promptText", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.systemPrompt", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.instructions", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.text", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.examples", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.fewShotExamples", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.samples", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.demonstrations", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.category", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.classification", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.extraction", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.translation", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.summarisation", slot: "Body", type: "unknown", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_DETACH_TASK_COLLECTIONS_CONTRACT = {
  name: "SkillsDetachTaskCollections",
  method: "DELETE",
  route: "/public/v1/skills/tasks/:taskId/collections",
  fields: [
    { path: "PathVars.taskId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.collectionIds", slot: "Body", type: "array", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_DUPLICATE_TASK_CONTRACT = {
  name: "SkillsDuplicateTask",
  method: "POST",
  route: "/public/v1/skills/tasks/:taskId/duplicate",
  fields: [
    { path: "PathVars.taskId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.name", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.description", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.modelName", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.modelProvider", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["OPEN_AI", "ANTHROPIC", "GOOGLE_AI", "KIMI", "JEV"] },
    { path: "Body.customModelId", slot: "Body", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_EXECUTE_TASK_CONTRACT = {
  name: "SkillsExecuteTask",
  method: "POST",
  route: "/public/v1/skills/tasks/:taskId/execute",
  fields: [
    { path: "PathVars.taskId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.input", slot: "Body", type: "unknown", required: true, depth: 0 },
    { path: "Body.modelOverride", slot: "Body", type: "object", required: false, depth: 0 },
    { path: "Body.modelOverride.modelName", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.modelOverride.modelProvider", slot: "Body", type: "string", required: true, depth: 1, enumValues: ["OPEN_AI", "ANTHROPIC", "GOOGLE_AI", "KIMI", "JEV"] },
    { path: "Body.modelOverride.customModelId", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.modelOverride.reasoningLevel", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["minimal", "low", "medium", "high", "xhigh", "max", "fast", "detailed", "extended", "dynamic", "none"] },
    { path: "Body.modelOverride.thinkingDisplay", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["summarized", "omitted"] }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_LIST_TASK_COLLECTIONS_CONTRACT = {
  name: "SkillsListTaskCollections",
  method: "GET",
  route: "/public/v1/skills/tasks/:taskId/collections",
  fields: [
    { path: "PathVars.taskId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_TASK_USAGE_CONTRACT = {
  name: "SkillsTaskUsage",
  method: "GET",
  route: "/public/v1/skills/tasks/:taskId/usage",
  fields: [
    { path: "PathVars.taskId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_UPDATE_TASK_CONTRACT = {
  name: "SkillsUpdateTask",
  method: "PATCH",
  route: "/public/v1/skills/tasks/:taskId",
  fields: [
    { path: "PathVars.taskId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.name", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.description", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.modelName", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.modelProvider", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["OPEN_AI", "ANTHROPIC", "GOOGLE_AI", "KIMI", "JEV"] },
    { path: "Body.customModelId", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.prompt", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.temperature", slot: "Body", type: "number", required: false, depth: 0 },
    { path: "Body.reasoningLevel", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["minimal", "low", "medium", "high", "xhigh", "max", "fast", "detailed", "extended", "dynamic", "none"] },
    { path: "Body.inputFormat", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["text", "json"] },
    { path: "Body.outputFormat", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["text", "json", "template"] },
    { path: "Body.multimodal", slot: "Body", type: "boolean", required: false, depth: 0 },
    { path: "Body.expectedInput", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.jsonInputSchema", slot: "Body", type: "object", required: false, depth: 0, opaque: true },
    { path: "Body.expectedOutput", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.jsonOutputSchema", slot: "Body", type: "object", required: false, depth: 0, opaque: true },
    { path: "Body.documentTemplateId", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.fewShots", slot: "Body", type: "array", required: false, depth: 0 },
    { path: "Body.fewShots[].input", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.fewShots[].output", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.generation", slot: "Body", type: "object", required: false, depth: 0 },
    { path: "Body.generation.multimodal", slot: "Body", type: "boolean", required: false, depth: 1 },
    { path: "Body.generation.prompt", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.generation.expectedInput", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.generation.jsonInputSchema", slot: "Body", type: "object", required: false, depth: 1, opaque: true },
    { path: "Body.generation.expectedOutput", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.generation.jsonOutputSchema", slot: "Body", type: "object", required: false, depth: 1, opaque: true },
    { path: "Body.generation.documentTemplateId", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.kind", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.promptText", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.systemPrompt", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.instructions", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.text", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.examples", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.fewShotExamples", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.samples", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.demonstrations", slot: "Body", type: "unknown", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;
