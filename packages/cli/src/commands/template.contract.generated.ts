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
// the flag sits in a command module pulled in by this namespace's registrar, `commands/template.ts`.
// The contract has already been the wrong one: it lists a deployment type the server 500s on.

import type { ContractEnum } from "../contract-binding";
import type { ProjectedDescriptor } from "../contract-help.render";

export const SKILLS_CREATE_DOCUMENT_TEMPLATE__BODY_TYPE = {
  path: "SkillsCreateDocumentTemplate.Body.type",
  contractValues: [
    "WORD_FORMAT",
    "WORD_TEMPLATE",
    "WORD_CONTENT",
    "POWERPOINT_TEMPLATE",
    "EXCEL_TEMPLATE"
  ]
} as const satisfies ContractEnum;

export const DOCUMENT_TEMPLATE_FOLDER_REMOVE_ICON_CONTRACT = {
  name: "DocumentTemplateFolderRemoveIcon",
  method: "DELETE",
  route: "/public/v1/document-template-folders/:folderId/icon",
  fields: [
    { path: "PathVars.folderId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const DOCUMENT_TEMPLATE_FOLDER_UPDATE_ICON_CONTRACT = {
  name: "DocumentTemplateFolderUpdateIcon",
  method: "POST",
  route: "/public/v1/document-template-folders/:folderId/icon",
  fields: [
    { path: "PathVars.folderId", slot: "PathVars", type: "string", required: true, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_CREATE_DOCUMENT_TEMPLATE_CONTRACT = {
  name: "SkillsCreateDocumentTemplate",
  method: "POST",
  route: "/public/v1/skills/document-templates",
  fields: [
    { path: "Body.name", slot: "Body", type: "string", required: true, depth: 0 },
    { path: "Body.description", slot: "Body", type: "string", required: false, depth: 0 },
    { path: "Body.type", slot: "Body", type: "string", required: true, depth: 0, enumValues: ["WORD_FORMAT", "WORD_TEMPLATE", "WORD_CONTENT", "POWERPOINT_TEMPLATE", "EXCEL_TEMPLATE"] }
  ]
} as const satisfies ProjectedDescriptor;

export const SKILLS_LIST_DOCUMENT_TEMPLATES_CONTRACT = {
  name: "SkillsListDocumentTemplates",
  method: "GET",
  route: "/public/v1/skills/document-templates",
  responseListKey: "items",
  fields: [
    { path: "Params.search", slot: "Params", type: "string", required: false, depth: 0 },
    { path: "Params.limit", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.offset", slot: "Params", type: "integer", required: false, depth: 0 },
    { path: "Params.folder", slot: "Params", type: "string", required: false, depth: 0 }
  ]
} as const satisfies ProjectedDescriptor;
