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
// the flag sits in a command module pulled in by this namespace's registrar, `commands/tracing.ts`.
// The contract has already been the wrong one: it lists a deployment type the server 500s on.

import type { ContractEnum } from "../contract-binding";
import type { ProjectedDescriptor } from "../contract-help.render";

export const TRACING_ANALYTICS_COST_BREAKDOWN__PARAMS_BUCKET = {
  path: "TracingAnalyticsCostBreakdown.Params.bucket",
  contractValues: [
    "hour",
    "day",
    "week"
  ]
} as const satisfies ContractEnum;

export const TRACING_ANALYTICS_EXPORT__PARAMS_FORMAT = {
  path: "TracingAnalyticsExport.Params.format",
  contractValues: [
    "json",
    "csv"
  ]
} as const satisfies ContractEnum;

export const TRACING_ANALYTICS_TIMELINE__PARAMS_GRANULARITY = {
  path: "TracingAnalyticsTimeline.Params.granularity",
  contractValues: [
    "hour",
    "day",
    "week"
  ]
} as const satisfies ContractEnum;

export const TRACING_EXPORT_BULK__BODY_FORMAT = {
  path: "TracingExportBulk.Body.format",
  contractValues: [
    "json",
    "csv"
  ]
} as const satisfies ContractEnum;

export const TRACING_EXPORT_BULK__BODY_STATUS = {
  path: "TracingExportBulk.Body.status",
  contractValues: [
    "IN_PROGRESS",
    "COMPLETED",
    "FAILED"
  ]
} as const satisfies ContractEnum;

export const TRACING_EXPORT_TRACE__BODY_FORMAT = {
  path: "TracingExportTrace.Body.format",
  contractValues: [
    "json",
    "csv"
  ]
} as const satisfies ContractEnum;

export const TRACING_LIST_GENERATIONS__PARAMS_PROVIDER = {
  path: "TracingListGenerations.Params.provider",
  contractValues: [
    "OPEN_AI",
    "ANTHROPIC",
    "GOOGLE_AI",
    "KIMI",
    "JEV",
    "ELEVENLABS",
    "GROQ"
  ]
} as const satisfies ContractEnum;

export const TRACING_LIST_GENERATIONS__PARAMS_STATUS = {
  path: "TracingListGenerations.Params.status",
  contractValues: [
    "PENDING",
    "RUNNING",
    "COMPLETED",
    "FAILED"
  ]
} as const satisfies ContractEnum;

export const TRACING_LIST_GENERATIONS__PARAMS_SORT_BY = {
  path: "TracingListGenerations.Params.sortBy",
  contractValues: [
    "startedAt",
    "costUsd",
    "durationMs"
  ]
} as const satisfies ContractEnum;

export const TRACING_LIST_GENERATIONS__PARAMS_ORDER = {
  path: "TracingListGenerations.Params.order",
  contractValues: [
    "asc",
    "desc"
  ]
} as const satisfies ContractEnum;

export const TRACING_LIST_TRACES__PARAMS_STATUS = {
  path: "TracingListTraces.Params.status",
  contractValues: [
    "IN_PROGRESS",
    "COMPLETED",
    "FAILED"
  ]
} as const satisfies ContractEnum;

export const TRACING_LIST_TRACES__PARAMS_SORT_BY = {
  path: "TracingListTraces.Params.sortBy",
  contractValues: [
    "startedAt",
    "totalCostUsd",
    "totalDurationMs"
  ]
} as const satisfies ContractEnum;

export const TRACING_LIST_TRACES__PARAMS_ORDER = {
  path: "TracingListTraces.Params.order",
  contractValues: [
    "asc",
    "desc"
  ]
} as const satisfies ContractEnum;

export const TRACING_LIST_TRACES__PARAMS_SOURCE = {
  path: "TracingListTraces.Params.source",
  contractValues: [
    "chatId",
    "cue",
    "workflow",
    "voice-relay",
    "agent-creation",
    "prompt-assistant",
    "ai-task-creation"
  ]
} as const satisfies ContractEnum;

export const TRACING_ANALYTICS_COST_BREAKDOWN_CONTRACT = {
  name: "TracingAnalyticsCostBreakdown",
  method: "GET",
  route: "/public/v1/tracing/analytics/cost-breakdown",
  fields: [
    { path: "Params.startDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.endDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.groupBy", slot: "Params", type: "unknown", required: false, depth: 0 },
    { path: "Params.bucket", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["hour", "day", "week"] }
  ]
} as const satisfies ProjectedDescriptor;

export const TRACING_ANALYTICS_EXPORT_CONTRACT = {
  name: "TracingAnalyticsExport",
  method: "GET",
  route: "/public/v1/tracing/analytics/export",
  fields: [
    { path: "Params.format", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["json", "csv"] },
    { path: "Params.startDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.endDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.deploymentId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.customerId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.agentId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.workflowExecutionId", slot: "Params", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const TRACING_ANALYTICS_TIMELINE_CONTRACT = {
  name: "TracingAnalyticsTimeline",
  method: "GET",
  route: "/public/v1/tracing/analytics/timeline",
  responseListKey: "points",
  fields: [
    { path: "Params.startDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.endDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.granularity", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["hour", "day", "week"] }
  ]
} as const satisfies ProjectedDescriptor;

export const TRACING_EXPORT_BULK_CONTRACT = {
  name: "TracingExportBulk",
  method: "POST",
  route: "/public/v1/tracing/export",
  fields: [
    { path: "Body.format", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["json", "csv"] },
    { path: "Body.status", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["IN_PROGRESS", "COMPLETED", "FAILED"] },
    { path: "Body.agentId", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.workflowId", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.startDate", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.endDate", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.limit", slot: "Body", type: "integer", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const TRACING_EXPORT_TRACE_CONTRACT = {
  name: "TracingExportTrace",
  method: "POST",
  route: "/public/v1/tracing/traces/:traceId/export",
  fields: [
    { path: "PathVars.traceId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.format", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["json", "csv"] }
  ]
} as const satisfies ProjectedDescriptor;

export const TRACING_LIST_GENERATIONS_CONTRACT = {
  name: "TracingListGenerations",
  method: "GET",
  route: "/public/v1/tracing/generations",
  fields: [
    { path: "Params.page", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.limit", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.traceId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.provider", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["OPEN_AI", "ANTHROPIC", "GOOGLE_AI", "KIMI", "JEV", "ELEVENLABS", "GROQ"] },
    { path: "Params.modelName", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.status", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["PENDING", "RUNNING", "COMPLETED", "FAILED"] },
    { path: "Params.agentId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.taskId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.messageContent", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.startDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.endDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.minCostUsd", slot: "Params", type: "number", required: false, depth: 0 },
    { path: "Params.maxCostUsd", slot: "Params", type: "number", required: false, depth: 0 },
    { path: "Params.sortBy", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["startedAt", "costUsd", "durationMs"] },
    { path: "Params.order", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["asc", "desc"] }
  ]
} as const satisfies ProjectedDescriptor;

export const TRACING_LIST_TRACES_CONTRACT = {
  name: "TracingListTraces",
  method: "GET",
  route: "/public/v1/tracing/traces",
  fields: [
    { path: "Params.page", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.limit", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.status", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["IN_PROGRESS", "COMPLETED", "FAILED"] },
    { path: "Params.agentId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.workflowId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.conversationId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.messageContent", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.model", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.startDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.endDate", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.sortBy", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["startedAt", "totalCostUsd", "totalDurationMs"] },
    { path: "Params.order", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["asc", "desc"] },
    { path: "Params.tags", slot: "Params", type: "unknown", required: false, depth: 0 },
    { path: "Params.source", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["chatId", "cue", "workflow", "voice-relay", "agent-creation", "prompt-assistant", "ai-task-creation"] }
  ]
} as const satisfies ProjectedDescriptor;
