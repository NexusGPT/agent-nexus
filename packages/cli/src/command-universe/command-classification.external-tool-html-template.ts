/**
 * DECLARED DISPOSITIONS, `external-tool create` … `html-template update`.
 *
 * ONE SLICE of the single table `./command-classification.ts` assembles. DATA, and nothing
 * else: one `"<path>": "<disposition>"` line per leaf, held in the order the table has always
 * carried them, so which slice a leaf sits in is invisible to `COMMAND_CLASSIFICATION`'s readers.
 *
 * WHAT BELONGS HERE: a leaf whose path falls inside the span above, with a
 * comment where its disposition is surprising. The promotion rules live on
 * `COMMAND_CLASSIFICATION` itself, so there is exactly one copy of them.
 *
 * WHAT DOES NOT: logic of any kind, and no second table —
 * `./sweep-expected-skips.ts` answers what one ENVIRONMENT does, which is a
 * different question from what may be done with a leaf.
 *
 * ⚠️ FILING A LEAF IN THE WRONG SLICE COSTS TIDINESS AND NOTHING ELSE, because
 * the assembler unions them. DECLARING ONE LEAF IN TWO SLICES THROWS, and that
 * refusal is what replaces the `ts(1117)` a single object literal used to get
 * from the compiler for free.
 */

import type { CommandDisposition } from "./disposition";

/** 28 leaves, `external-tool create` … `html-template update`. */
export const EXTERNAL_TOOL_TO_HTML_TEMPLATE: Readonly<Record<string, CommandDisposition>> = {
  // ── external-tool ──────────────────────────────────────────────────────────
  "external-tool create": "registration-only",
  "external-tool delete": "registration-only",
  "external-tool execute": "registration-only",
  "external-tool get": "registration-only",
  "external-tool initiate-oauth": "never-execute", // opens a browser OAuth flow
  "external-tool list": "safe",
  "external-tool test": "registration-only",
  "external-tool test-auth": "registration-only",
  "external-tool update": "registration-only",
  "external-tool update-auth": "registration-only",
  "external-tool update-spec": "registration-only",
  "external-tool upload-icon": "registration-only",
  "external-tool usage": "registration-only",

  // ── feature-flags ──────────────────────────────────────────────────────────
  "feature-flags show": "safe",

  // ── folder ─────────────────────────────────────────────────────────────────
  "folder assign": "registration-only",
  "folder create": "registration-only",
  "folder delete": "registration-only",
  "folder list": "safe",
  "folder remove-icon": "registration-only",
  "folder update": "registration-only",
  "folder upload-icon": "registration-only",

  // ── html-template ──────────────────────────────────────────────────────────
  "html-template create": "registration-only",
  "html-template delete": "registration-only",
  "html-template fill": "registration-only",
  "html-template get": "registration-only",
  "html-template list": "safe-with-fixture",
  "html-template render": "registration-only",
  "html-template update": "registration-only"
};
