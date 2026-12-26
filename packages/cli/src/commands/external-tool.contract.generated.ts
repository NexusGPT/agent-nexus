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
// the flag sits in a command module pulled in by this namespace's registrar, `commands/external-tool.ts`.
// The contract has already been the wrong one: it lists a deployment type the server 500s on.

import type { ProjectedDescriptor } from "../contract-help.render";

export const SKILLS_CREATE_EXTERNAL_TOOL_CONTRACT = {
  name: "SkillsCreateExternalTool",
  method: "POST",
  route: "/public/v1/skills/external-tools",
  fields: [
    { path: "Body.name", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.description", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.imageUrl", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.documentation", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.openApiSpec", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.endpointUrl", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.auth", slot: "Body", type: "unknown", required: true, depth: 0 },
    { path: "Body.customHeaders", slot: "Body", type: "object", required: false, depth: 0, opaque: true }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_DELETE_EXTERNAL_TOOL_CONTRACT = {
  name: "SkillsDeleteExternalTool",
  method: "DELETE",
  route: "/public/v1/skills/external-tools/:externalToolId",
  fields: [
    { path: "PathVars.externalToolId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Params.force", slot: "Params", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_EXTERNAL_TOOL_USAGE_CONTRACT = {
  name: "SkillsExternalToolUsage",
  method: "GET",
  route: "/public/v1/skills/external-tools/:externalToolId/usage",
  responseListKey: "agents",
  fields: [
    { path: "PathVars.externalToolId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_GET_EXTERNAL_TOOL_CONTRACT = {
  name: "SkillsGetExternalTool",
  method: "GET",
  route: "/public/v1/skills/external-tools/:externalToolId",
  fields: [
    { path: "PathVars.externalToolId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_LIST_EXTERNAL_TOOLS_CONTRACT = {
  name: "SkillsListExternalTools",
  method: "GET",
  route: "/public/v1/skills/external-tools",
  responseListKey: "items",
  fields: [
    { path: "Params.search", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.limit", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.offset", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.folder", slot: "Params", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_TEST_EXTERNAL_TOOL_CONTRACT = {
  name: "SkillsTestExternalTool",
  method: "POST",
  route: "/public/v1/skills/external-tools/:externalToolId/test",
  fields: [
    { path: "PathVars.externalToolId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Body.operationId", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.input", slot: "Body", type: "object", required: true, depth: 0, opaque: true },
    { path: "Body.toolCredentialId", slot: "Body", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_UPDATE_EXTERNAL_TOOL_CONTRACT = {
  name: "SkillsUpdateExternalTool",
  method: "PATCH",
  route: "/public/v1/skills/external-tools/:externalToolId",
  fields: [
    { path: "PathVars.externalToolId", slot: "PathVars", type: "string", required: true, depth: 0 },
    { path: "Params.force", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Body.name", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.description", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.documentation", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.openApiSpec", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.endpointUrl", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.auth", slot: "Body", type: "unknown", required: false, depth: 0 },
    { path: "Body.customHeaders", slot: "Body", type: "object", required: false, depth: 0, opaque: true }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_UPLOAD_EXTERNAL_TOOL_ICON_CONTRACT = {
  name: "SkillsUploadExternalToolIcon",
  method: "POST",
  route: "/public/v1/skills/external-tools/:externalToolId/upload-icon",
  fields: [
    { path: "PathVars.externalToolId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;
