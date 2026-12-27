// GENERATED FILE — DO NOT EDIT BY HAND.
// Source: the v1 contract in @nexus/types (@nexusgpt/types), via z.toJSONSchema.
// Regenerate: pnpm --filter @agent-nexus/cli run gen:contract-help
//
// NOTHING UNDER `src/` RE-DERIVES THIS. That needs Zod, which the published
// binary does not depend on, so `commands/contract-help.test.ts` checks the
// flags against this data and says so in its own header — it cannot tell you
// the data is current. The `generated` job of pr-checks.yml is what does: it
// deletes and regenerates every contract module and requires a byte-exact
// match, on every pull request and again on every push to
// main.
//
// 🚨 THIS FILE IS ONE OF TWO OPINIONS, NEVER THE AUTHORITY. Where the CLI offers
// fewer values than the contract lists, the reason is declared at the flag itself and printed in --help;
// the flag sits in a command module pulled in by this namespace's registrar, `commands/access-card.ts`.
// The contract has already been the wrong one: it lists a deployment type the server 500s on.

import type { ContractEnum } from "../contract-binding";
import type { ProjectedDescriptor } from "../contract-help.render";

export const ACCESS_CARD_CREATE__BODY_VARIABLES_ITEM_TYPE = {
  path: "AccessCardCreate.Body.variables[].type",
  contractValues: [
    "string",
    "number",
    "boolean",
    "object",
    "array"
  ]
} as const satisfies ContractEnum;

export const ACCESS_CARD_CREATE__BODY_VARIABLES_ITEM_CONSTRAINT_FORMAT = {
  path: "AccessCardCreate.Body.variables[].constraint.format",
  contractValues: [
    "email",
    "uri",
    "uuid",
    "date-time",
    "e164"
  ]
} as const satisfies ContractEnum;

export const ACCESS_CARD_REQUEST_LIST__PARAMS_STATUS = {
  path: "AccessCardRequestList.Params.status",
  contractValues: [
    "PENDING",
    "APPROVED",
    "DECLINED",
    "WITHDRAWN"
  ]
} as const satisfies ContractEnum;

export const ACCESS_CARD_UPDATE__BODY_VARIABLES_ITEM_TYPE = {
  path: "AccessCardUpdate.Body.variables[].type",
  contractValues: [
    "string",
    "number",
    "boolean",
    "object",
    "array"
  ]
} as const satisfies ContractEnum;

export const ACCESS_CARD_UPDATE__BODY_VARIABLES_ITEM_CONSTRAINT_FORMAT = {
  path: "AccessCardUpdate.Body.variables[].constraint.format",
  contractValues: [
    "email",
    "uri",
    "uuid",
    "date-time",
    "e164"
  ]
} as const satisfies ContractEnum;

export const ACCESS_CARD_CREATE_CONTRACT = {
  name: "AccessCardCreate",
  method: "POST",
  route: "/public/v1/credentials/:credentialId/cards",
  fields: [
    { path: "PathVars.credentialId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.name", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.description", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.policies", slot: "Body", type: "object", required: true, depth: 0, opaque: true },
    { path: "Body.variables", slot: "Body", type: "array", required: false, depth: 0 },
    { path: "Body.variables[].name", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.variables[].title", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.variables[].type", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["string", "number", "boolean", "object", "array"] },
    { path: "Body.variables[].description", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.variables[].required", slot: "Body", type: "boolean", required: false, depth: 1 },
    { path: "Body.variables[].constraint", slot: "Body", type: "object", required: false, depth: 1 },
    { path: "Body.variables[].constraint.pattern", slot: "Body", type: "string", required: false, depth: 2 },
    { path: "Body.variables[].constraint.enum", slot: "Body", type: "array", required: false, depth: 2 },
    { path: "Body.variables[].constraint.maxLength", slot: "Body", type: "integer", required: false, depth: 2 },
    { path: "Body.variables[].constraint.format", slot: "Body", type: "string", required: false, depth: 2, enumValues: ["email", "uri", "uuid", "date-time", "e164"] },
    { path: "Body.color", slot: "Body", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ACCESS_CARD_DUPLICATE_CONTRACT = {
  name: "AccessCardDuplicate",
  method: "POST",
  route: "/public/v1/access-cards/:accessCardId/duplicate",
  fields: [
    { path: "PathVars.accessCardId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.name", slot: "Body", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ACCESS_CARD_LIST_CONTRACT = {
  name: "AccessCardList",
  method: "GET",
  route: "/public/v1/access-cards",
  responseListKey: "accessCards",
  fields: [
    { path: "Params.toolId", slot: "Params", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ACCESS_CARD_REQUEST_APPROVE_CONTRACT = {
  name: "AccessCardRequestApprove",
  method: "POST",
  route: "/public/v1/access-cards/:accessCardId/requests/:requestId/approve",
  fields: [
    { path: "PathVars.accessCardId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "PathVars.requestId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ACCESS_CARD_REQUEST_DECLINE_CONTRACT = {
  name: "AccessCardRequestDecline",
  method: "POST",
  route: "/public/v1/access-cards/:accessCardId/requests/:requestId/decline",
  fields: [
    { path: "PathVars.accessCardId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "PathVars.requestId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const ACCESS_CARD_REQUEST_LIST_CONTRACT = {
  name: "AccessCardRequestList",
  method: "GET",
  route: "/public/v1/access-cards/:accessCardId/requests",
  responseListKey: "requests",
  fields: [
    { path: "PathVars.accessCardId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Params.status", slot: "Params", type: "string", required: false, depth: 0, enumValues: ["PENDING", "APPROVED", "DECLINED", "WITHDRAWN"] }
  ]
} as const satisfies ProjectedDescriptor;

export const ACCESS_CARD_UPDATE_CONTRACT = {
  name: "AccessCardUpdate",
  method: "PATCH",
  route: "/public/v1/access-cards/:accessCardId",
  fields: [
    { path: "PathVars.accessCardId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.name", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.description", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.policies", slot: "Body", type: "object", required: false, depth: 0, opaque: true },
    { path: "Body.variables", slot: "Body", type: "array", required: false, depth: 0 },
    { path: "Body.variables[].name", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.variables[].title", slot: "Body", type: "string", required: true, depth: 1 },
    { path: "Body.variables[].type", slot: "Body", type: "string", required: false, depth: 1, enumValues: ["string", "number", "boolean", "object", "array"] },
    { path: "Body.variables[].description", slot: "Body", type: "string", required: false, depth: 1 },
    { path: "Body.variables[].required", slot: "Body", type: "boolean", required: false, depth: 1 },
    { path: "Body.variables[].constraint", slot: "Body", type: "object", required: false, depth: 1 },
    { path: "Body.variables[].constraint.pattern", slot: "Body", type: "string", required: false, depth: 2 },
    { path: "Body.variables[].constraint.enum", slot: "Body", type: "array", required: false, depth: 2 },
    { path: "Body.variables[].constraint.maxLength", slot: "Body", type: "integer", required: false, depth: 2 },
    { path: "Body.variables[].constraint.format", slot: "Body", type: "string", required: false, depth: 2, enumValues: ["email", "uri", "uuid", "date-time", "e164"] },
    { path: "Body.color", slot: "Body", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;
