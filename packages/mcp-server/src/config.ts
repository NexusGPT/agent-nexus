/**
 * THE CONFIG LAYER'S ONE SPECIFIER. Every module here that needs a credential or
 * a host imports `./config` — six of them statically, and `cli.ts` through a
 * dynamic `await import`, which a static grep for the specifier does not see.
 * This file is what keeps that one specifier true while each concern lives in
 * its own leaf below.
 *
 * ── WHY THIS INDEX DECLARES NOTHING ─────────────────────────────────────────
 *
 * 🔴 `import/no-cycle` IS ARMED ON THIS PACKAGE — from
 * `@nexusgpt/config`'s `lint/oxlint/workspace-files.json`, which the root `.oxlintrc.json`
 * extends: oxlint walks UP from a package with no config of its own to that root
 * config, and `import/` appears nowhere in the root file itself. It
 * is a `warn` and this package lints at `--max-warnings 0`, so one warning is a
 * red. A re-export index that declared a shared value and whose leaves then
 * imported it back would cost one per leaf, so every value and every type is
 * declared in a LEAF and this file holds `export … from` lines and nothing else.
 *
 * ── WHERE EACH RULE LIVES, BECAUSE TWO GATES NAME THEM BY PATH ──────────────
 *
 * Each precedence chain is ONE rule in ONE file, and the two cross-package gates
 * that pin them read that file off disk rather than importing it:
 *
 * | the rule     | the file                 | the gate that pins its ORDER                  |
 * | ------------ | ------------------------ | --------------------------------------------- |
 * | API host     | `config-base-url.ts`     | `base-url-precedence-is-one-rule.test.ts`     |
 * | organization | `config-organization.ts` | `organization-precedence-is-one-rule.test.ts` |
 * | API key      | `config-api-key.ts`      | NONE — it is this package's alone             |
 *
 * Both gates live in `packages/cli/src`, and each one also censuses every
 * non-test source in this package for its environment variable and asserts set
 * equality against a sanctioned list naming one file here.
 *
 * 🔴 THE API KEY HAS NO CROSS-PACKAGE GATE AND IS NOT THEREBY UNPINNED — read
 * that absence as a different SCOPE, never as a hole. Its precedence shares no
 * term with the other two (no flag, no region, no URL map), so there is no order
 * for a gate to compare; what it needs is a behavioural arm, and
 * `config-api-key.test.ts` is it. Before that file existed the function was
 * mocked by `proxy.test.ts` and named in one comment, which is compatible with
 * it being wrong.
 *
 * ⚠️ MOVING A RESOLVER OUT OF ITS FILE REDS ITS GATE RATHER THAN SLIPPING PAST
 * IT — both locate their subject by name and refuse a `null` region — but the
 * gate's hand-written path has to move WITH the code, or the census it runs is
 * a census of the wrong file.
 *
 * ── MODULE-LOAD TIMING IS PRESERVED AND IS LOAD-BEARING ─────────────────────
 *
 * `config-store.ts` resolves `~/.nexus-mcp/config.json` ONCE, from
 * `os.homedir()`, at module load. Several suites move `HOME` in a `vi.hoisted`
 * block before importing `./config` for that reason. Importing this index still
 * loads that leaf at the same instant, so the hoist keeps working.
 */

// The surface below is EXACTLY what `config.ts` exported before the split —
// nothing added. `URL_MAP`, `CONFIG_DIR` and `CONFIG_FILE` were private to this
// module and stay unreachable through it. `selectedProfileName` is exported from
// its leaf only so the store's two halves can share it, and is deliberately not
// forwarded here: `config-profile-name.ts`'s own header says what a second
// answer to that question cost.
export { resolveApiKey } from "./config-api-key";
export {
  type BaseUrlSelection,
  type BaseUrlSource,
  resolveBaseUrl,
  resolveBaseUrlWithSource
} from "./config-base-url";
export {
  type OrganizationSource,
  type ResolvedOrganization,
  resolveOrganization,
  resolveOrganizationId
} from "./config-organization";
export { loadConfig, type NexusMcpConfig, saveConfig } from "./config-store";
