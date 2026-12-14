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
// the flag sits in a command module pulled in by this namespace's registrar, `commands/analytics.ts`.
// The contract has already been the wrong one: it lists a deployment type the server 500s on.

import type { ContractEnum } from "../contract-binding";
import type { ProjectedDescriptor } from "../contract-help.render";

export const ANALYTICS_EXPORT__PARAMS_TIME_PERIOD = {
  path: "AnalyticsExport.Params.timePeriod",
  contractValues: [
    "last_7_days",
    "last_30_days",
    "last_90_days",
    "last_12_months"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_FEEDBACK__PARAMS_TIME_PERIOD = {
  path: "AnalyticsFeedback.Params.timePeriod",
  contractValues: [
    "last_7_days",
    "last_30_days",
    "last_90_days",
    "last_12_months"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_OVERVIEW__PARAMS_TIME_PERIOD = {
  path: "AnalyticsOverview.Params.timePeriod",
  contractValues: [
    "last_7_days",
    "last_30_days",
    "last_90_days",
    "last_12_months"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_QUERY_STRUCTURED__BODY_VIEW = {
  path: "AnalyticsQueryStructured.Body.view",
  contractValues: [
    "generations",
    "traces",
    "conversations",
    "messages",
    "executions",
    "node_runs",
    "scores",
    "score_events"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_QUERY_STRUCTURED__BODY_FILTERS_ITEM_OP = {
  path: "AnalyticsQueryStructured.Body.filters[].op",
  contractValues: [
    "eq",
    "neq",
    "in",
    "gt",
    "gte",
    "lt",
    "lte"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_QUERY_STRUCTURED__BODY_GRANULARITY = {
  path: "AnalyticsQueryStructured.Body.granularity",
  contractValues: [
    "hour",
    "day",
    "week",
    "month"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_QUERY_STRUCTURED__BODY_PERIOD = {
  path: "AnalyticsQueryStructured.Body.period",
  contractValues: [
    "last_24_hours",
    "last_7_days",
    "last_30_days",
    "last_90_days",
    "last_12_months",
    "all_time"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_QUERY_STRUCTURED__BODY_ORDER = {
  path: "AnalyticsQueryStructured.Body.order",
  contractValues: [
    "asc",
    "desc"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_CREATE__BODY_QUERY_VIEW = {
  path: "AnalyticsReportCreate.Body.query.view",
  contractValues: [
    "generations",
    "traces",
    "conversations",
    "messages",
    "executions",
    "node_runs",
    "scores",
    "score_events"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_CREATE__BODY_QUERY_FILTERS_ITEM_OP = {
  path: "AnalyticsReportCreate.Body.query.filters[].op",
  contractValues: [
    "eq",
    "neq",
    "in",
    "gt",
    "gte",
    "lt",
    "lte"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_CREATE__BODY_QUERY_GRANULARITY = {
  path: "AnalyticsReportCreate.Body.query.granularity",
  contractValues: [
    "hour",
    "day",
    "week",
    "month"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_CREATE__BODY_QUERY_PERIOD = {
  path: "AnalyticsReportCreate.Body.query.period",
  contractValues: [
    "last_24_hours",
    "last_7_days",
    "last_30_days",
    "last_90_days",
    "last_12_months",
    "all_time"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_CREATE__BODY_QUERY_ORDER = {
  path: "AnalyticsReportCreate.Body.query.order",
  contractValues: [
    "asc",
    "desc"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_CREATE__BODY_FORMAT = {
  path: "AnalyticsReportCreate.Body.format",
  contractValues: [
    "CSV",
    "JSON",
    "XLSX",
    "PDF"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_UPDATE__BODY_QUERY_VIEW = {
  path: "AnalyticsReportUpdate.Body.query.view",
  contractValues: [
    "generations",
    "traces",
    "conversations",
    "messages",
    "executions",
    "node_runs",
    "scores",
    "score_events"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_UPDATE__BODY_QUERY_FILTERS_ITEM_OP = {
  path: "AnalyticsReportUpdate.Body.query.filters[].op",
  contractValues: [
    "eq",
    "neq",
    "in",
    "gt",
    "gte",
    "lt",
    "lte"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_UPDATE__BODY_QUERY_GRANULARITY = {
  path: "AnalyticsReportUpdate.Body.query.granularity",
  contractValues: [
    "hour",
    "day",
    "week",
    "month"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_UPDATE__BODY_QUERY_PERIOD = {
  path: "AnalyticsReportUpdate.Body.query.period",
  contractValues: [
    "last_24_hours",
    "last_7_days",
    "last_30_days",
    "last_90_days",
    "last_12_months",
    "all_time"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_UPDATE__BODY_QUERY_ORDER = {
  path: "AnalyticsReportUpdate.Body.query.order",
  contractValues: [
    "asc",
    "desc"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_UPDATE__BODY_FORMAT = {
  path: "AnalyticsReportUpdate.Body.format",
  contractValues: [
    "CSV",
    "JSON",
    "XLSX",
    "PDF"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_REPORT_UPDATE__BODY_STATUS = {
  path: "AnalyticsReportUpdate.Body.status",
  contractValues: [
    "ACTIVE",
    "PAUSED"
  ]
} as const satisfies ContractEnum;

export const ANALYTICS_EXPORT_CONTRACT = {
  name: "AnalyticsExport",
  method: "GET",
  route: "/public/v1/analytics/export",
  fields: [
    { path: "Params.timePeriod", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["last_7_days", "last_30_days", "last_90_days", "last_12_months"] },
    { path: "Params.deploymentId", slot: "Params", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_FEEDBACK_CONTRACT = {
  name: "AnalyticsFeedback",
  method: "GET",
  route: "/public/v1/analytics/feedback",
  fields: [
    { path: "Params.page", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.limit", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.timePeriod", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["last_7_days", "last_30_days", "last_90_days", "last_12_months"] },
    { path: "Params.deploymentId", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.score", slot: "Params", type: "number", required: false, depth: 0 },
    { path: "Params.search", slot: "Params", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_OVERVIEW_CONTRACT = {
  name: "AnalyticsOverview",
  method: "GET",
  route: "/public/v1/analytics/overview",
  fields: [
    { path: "Params.timePeriod", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["last_7_days", "last_30_days", "last_90_days", "last_12_months"] },
    { path: "Params.deploymentId", slot: "Params", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_QUERY_CONTRACT = {
  name: "AnalyticsQuery",
  method: "POST",
  route: "/public/v1/analytics/query",
  fields: [
    { path: "Body.query", slot: "Body", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_QUERY_STRUCTURED_CONTRACT = {
  name: "AnalyticsQueryStructured",
  method: "POST",
  route: "/public/v1/analytics/query/structured",
  fields: [
    { path: "Body.view", slot: "Body", type: "string", required: true, depth: 0, enumValues: ["generations", "traces", "conversations", "messages", "executions", "node_runs", "scores", "score_events"] },
    { path: "Body.metrics", slot: "Body", type: "array", required: true, depth: 0 },
    { path: "Body.groupBy", slot: "Body", type: "array", required: false, depth: 0 },
    { path: "Body.filters", slot: "Body", type: "array", required: false, depth: 0 },
    { path: "Body.filters[].field", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.filters[].op", slot: "Body", type: "string", required: true, depth: 1, enumValues: ["eq", "neq", "in", "gt", "gte", "lt", "lte"] },
    { path: "Body.filters[].value", slot: "Body", type: "unknown", required: true, depth: 1 },
    { path: "Body.granularity", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["hour", "day", "week", "month"] },
    { path: "Body.period", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["last_24_hours", "last_7_days", "last_30_days", "last_90_days", "last_12_months", "all_time"] },
    { path: "Body.limit", slot: "Body", type: "integer", required: false, depth: 0 },
    { path: "Body.orderBy", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.order", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["asc", "desc"] }
  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_REPORT_CREATE_CONTRACT = {
  name: "AnalyticsReportCreate",
  method: "POST",
  route: "/public/v1/analytics/reports",
  fields: [
    { path: "Body.name", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.query", slot: "Body", type: "object", required: true, depth: 0 },
    { path: "Body.query.view", slot: "Body", type: "string", required: true, depth: 1, enumValues: ["generations", "traces", "conversations", "messages", "executions", "node_runs", "scores", "score_events"] },
    { path: "Body.query.metrics", slot: "Body", type: "array", required: true, depth: 1 },
    { path: "Body.query.groupBy", slot: "Body", type: "array", required: false, depth: 1 },
    { path: "Body.query.filters", slot: "Body", type: "array", required: false, depth: 1 },
    { path: "Body.query.filters[].field", slot: "Body", type: "string", required: true, depth: 2 },
    { path: "Body.query.filters[].op", slot: "Body", type: "string", required: true, depth: 2, enumValues: ["eq", "neq", "in", "gt", "gte", "lt", "lte"] },
    { path: "Body.query.filters[].value", slot: "Body", type: "unknown", required: true, depth: 2 },
    { path: "Body.query.granularity", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["hour", "day", "week", "month"] },
    { path: "Body.query.period", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["last_24_hours", "last_7_days", "last_30_days", "last_90_days", "last_12_months", "all_time"] },
    { path: "Body.query.limit", slot: "Body", type: "integer", required: false, depth: 1 },
    { path: "Body.query.orderBy", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.query.order", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["asc", "desc"] },
    { path: "Body.cronExpression", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.timezone", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.recipients", slot: "Body", type: "array", required: false, depth: 0 },
    { path: "Body.slack", slot: "Body", type: "object", required: false, depth: 0 },
    { path: "Body.slack.deploymentId", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.slack.channelId", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.webhook", slot: "Body", type: "object", required: false, depth: 0 },
    { path: "Body.webhook.url", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.webhook.secret", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.format", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["CSV", "JSON", "XLSX", "PDF"] }
  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_REPORT_GET_CONTRACT = {
  name: "AnalyticsReportGet",
  method: "GET",
  route: "/public/v1/analytics/reports/:id",
  responseListKey: "recipients",
  fields: [
    { path: "PathVars.id", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_REPORT_LIST_CONTRACT = {
  name: "AnalyticsReportList",
  method: "GET",
  route: "/public/v1/analytics/reports",
  responseListKey: "reports",
  fields: [

  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_REPORT_LIST_RUNS_CONTRACT = {
  name: "AnalyticsReportListRuns",
  method: "GET",
  route: "/public/v1/analytics/reports/:id/runs",
  responseListKey: "runs",
  fields: [
    { path: "PathVars.id", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_REPORT_LIST_SLACK_CHANNELS_CONTRACT = {
  name: "AnalyticsReportListSlackChannels",
  method: "GET",
  route: "/public/v1/analytics/reports/slack-channels/:deploymentId",
  responseListKey: "channels",
  fields: [
    { path: "PathVars.deploymentId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ANALYTICS_REPORT_UPDATE_CONTRACT = {
  name: "AnalyticsReportUpdate",
  method: "PATCH",
  route: "/public/v1/analytics/reports/:id",
  fields: [
    { path: "PathVars.id", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.name", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.query", slot: "Body", type: "object", required: false, depth: 0 },
    { path: "Body.query.view", slot: "Body", type: "string", required: true, depth: 1, enumValues: ["generations", "traces", "conversations", "messages", "executions", "node_runs", "scores", "score_events"] },
    { path: "Body.query.metrics", slot: "Body", type: "array", required: true, depth: 1 },
    { path: "Body.query.groupBy", slot: "Body", type: "array", required: false, depth: 1 },
    { path: "Body.query.filters", slot: "Body", type: "array", required: false, depth: 1 },
    { path: "Body.query.filters[].field", slot: "Body", type: "string", required: true, depth: 2 },
    { path: "Body.query.filters[].op", slot: "Body", type: "string", required: true, depth: 2, enumValues: ["eq", "neq", "in", "gt", "gte", "lt", "lte"] },
    { path: "Body.query.filters[].value", slot: "Body", type: "unknown", required: true, depth: 2 },
    { path: "Body.query.granularity", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["hour", "day", "week", "month"] },
    { path: "Body.query.period", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["last_24_hours", "last_7_days", "last_30_days", "last_90_days", "last_12_months", "all_time"] },
    { path: "Body.query.limit", slot: "Body", type: "integer", required: false, depth: 1 },
    { path: "Body.query.orderBy", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.query.order", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["asc", "desc"] },
    { path: "Body.cronExpression", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.timezone", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.recipients", slot: "Body", type: "array", required: false, depth: 0 },
    { path: "Body.slack", slot: "Body", type: "object", required: false, depth: 0 },
    { path: "Body.slack.deploymentId", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.slack.channelId", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.webhook", slot: "Body", type: "object", required: false, depth: 0 },
    { path: "Body.webhook.url", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.webhook.secret", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.format", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["CSV", "JSON", "XLSX", "PDF"] },
    { path: "Body.status", slot: "Body", type: "string", required: false, depth: 0, enumValues: ["ACTIVE", "PAUSED"] }
  ]
} as const satisfies ProjectedDescriptor;
