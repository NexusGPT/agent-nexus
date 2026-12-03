/**
 * THE ORGANIZATION PRECEDENCE — one rule, in one file, because a copy of it that
 * drifts does not fail: it picks a different tenant.
 *
 * 🔴 `packages/cli/src/organization-precedence-is-one-rule.test.ts` READS THIS
 * FILE OFF DISK BY PATH, slices `resolveOrganization` and `resolveOrganizationId`
 * by name, and compares the selector ORDER against the CLI's own
 * `config-organization.ts`. It also censuses every non-test source in `cli` and
 * `mcp-server` for a `NEXUS_ORGANIZATION_ID` read and asserts SET EQUALITY
 * against two sanctioned files, of which this is one. So moving either resolver
 * out of here, or reading that variable anywhere else in this package, reds that
 * gate — and the gate's hand-written path has to move WITH the code, or its
 * census is a census of the wrong file.
 */
import { loadConfig } from "./config-store";

/**
 * Resolve the organization the `organization-id` header will name.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 OMITTING THIS HEADER SENT TOOL CALLS TO ANOTHER TENANT, SILENTLY (NEX-3022)
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * A personal cross-org token (`nxs_p_`) or a platform-operator token (`nxs_o_`)
 * belongs to no single organization. The one it acts on is whichever
 * `organization-id` names, and `nexus auth use-org` is what stores that on the
 * profile. This bridge sent `api-key` and nothing else, so every tool call under
 * such a key ran against the organization the SERVER defaults to, while
 * `nexus agent list` in the same shell — same key, same config file — ran
 * against the selected one. Reads answered from another tenant and writes landed
 * in it, and neither surface said so.
 *
 * Precedence mirrors the CLI's `resolveOrganization` exactly: the environment
 * variable is the per-shell selector and outranks the profile, which is
 * machine-global. For an ORG-SCOPED key the header is accepted only while it
 * names that key's own organization — which is the ordinary case, since login
 * stores `orgId` from the key itself.
 *
 * ── WHY THIS IS A COPY AND STAYS ONE (NEX-4621) ──────────────────────────────
 *
 * `@agent-nexus/mcp-server` and `@agent-nexus/cli` are two independently
 * published npm packages with no dependency between them, and they read
 * DIFFERENT stores — `~/.nexus-mcp/config.json` here, the CLI's own config
 * there. So the only shareable part is the ORDER of two selectors, and creating
 * a package dependency to share two lines costs more than it saves.
 *
 * The order is therefore pinned as a CONTRACT instead of extracted: the gate
 * named in this file's header reads this function's body off disk beside the
 * CLI's `resolveOrganization` and fails when the two selector sequences stop
 * agreeing. That gate is what makes this copy safe; without it a divergence is
 * silent by construction, because a selection rule that drifts does not fail —
 * it picks a different tenant.
 */
export function resolveOrganizationId(): string | undefined {
  return resolveOrganization().organizationId;
}

/** How the organization the next request acts on was determined. */
export type OrganizationSource =
  | "env" // NEXUS_ORGANIZATION_ID — per-shell, does not touch the config file
  | "profile" // the resolved profile's stored orgId
  | "token"; // no selection: the key's own org decides, server-side

/** The organization a tool call will act on, and what selected it. */
export interface ResolvedOrganization {
  organizationId?: string;
  source: OrganizationSource;
}

/**
 * {@link resolveOrganizationId}, plus WHICH selector answered.
 *
 * The source is derived HERE rather than re-tested by the caller. `whoami`
 * used to print it by asking `process.env.NEXUS_ORGANIZATION_ID` a second time,
 * independently of the resolution it was labelling — a third copy of this
 * precedence, and precisely the shape of NEX-2525 on the CLI side, where the
 * one surface whose whole job is answering "which org am I in" was the one that
 * lied. One read, one answer, one label.
 *
 * Shaped deliberately like the CLI's `ResolvedOrganization` so the two
 * functions stay diffable by eye as well as by the contract gate above.
 */
export function resolveOrganization(): ResolvedOrganization {
  const fromEnv = process.env.NEXUS_ORGANIZATION_ID;
  if (fromEnv) return { organizationId: fromEnv, source: "env" };
  const fromProfile = loadConfig().orgId;
  if (fromProfile) return { organizationId: fromProfile, source: "profile" };
  return { source: "token" };
}
