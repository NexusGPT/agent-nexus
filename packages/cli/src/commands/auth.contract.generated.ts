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
// the flag sits in a command module pulled in by this namespace's registrar, `commands/auth.ts`.
// The contract has already been the wrong one: it lists a deployment type the server 500s on.

import type { ContractEnum } from "../contract-binding";
import type { ProjectedDescriptor } from "../contract-help.render";

export const ME_NOTIFICATION_PREFERENCES_UPDATE__BODY_EMAIL_TARGET = {
  path: "MeNotificationPreferencesUpdate.Body.emailTarget",
  contractValues: [
    "USER_EMAIL",
    "ORGANIZATION_EMAIL",
    "CUSTOM_EMAIL"
  ]
} as const satisfies ContractEnum;

export const ME_NOTIFICATION_PREFERENCES_UPDATE_CONTRACT = {
  name: "MeNotificationPreferencesUpdate",
  method: "PUT",
  route: "/public/v1/me/notification-preferences",
  fields: [
    { path: "Body.billingAlerts", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.inboxNewConversation", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.inboxConversationStatus", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.inboxAssignedToMe", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.orgMemberJoined", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.orgMemberLeft", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.agentCreationComplete", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.agentCreationFailed", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.deploymentConnectionError", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.documentProcessingComplete", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.workflowExecutionFailed", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.orgMemberRoleChanged", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.vibeSoftLimitWarning", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.monthlyReport", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.weeklyReport", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.weeklyAgentPerformanceReport", slot: "Body", type: "boolean", required: true, depth: 0 },
    { path: "Body.vibeAppFailing", slot: "Body", type: "boolean", required: false, depth: 0 },
    { path: "Body.apiKeyOwnerDeparted", slot: "Body", type: "boolean", required: false, depth: 0 },
    { path: "Body.vibeSpendCeilingAlert", slot: "Body", type: "boolean", required: false, depth: 0 },
    { path: "Body.emailTarget", slot: "Body", type: "string", required: true, depth: 0, enumValues: ["USER_EMAIL", "ORGANIZATION_EMAIL", "CUSTOM_EMAIL"] },
    { path: "Body.customEmail", slot: "Body", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;
