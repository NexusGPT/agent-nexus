/**
 * The WIRE SHAPES `nexus apps domains …` reads off the Vibe custom-domain routes.
 *
 * Mirrors NexusGPT/nexus `packages/types/src/api/domains/vibe/schemas/app-domains.schemas.ts`,
 * re-declared for the reason `vibe-wire-types.ts` gives: the CLI ships
 * standalone and `@nexusgpt/types` is not a runtime dependency. Its own module
 * because custom domains are their own surface, and
 * `vibe-domain-wire-types.conformance.ts` is the gate that fails `pnpm
 * typecheck` when one of these stops matching the contract.
 *
 * The contract reads these leniently, so a value a newer backend added arrives
 * as the server's word: an enum field is `Listed | VibeUnlistedValue`, and the
 * DNS instructions carry a `VibeUnlistedVariant<"status">` arm the printer asks
 * about before it switches.
 */

import type { VibeUnlistedValue } from "./vibe-deploy-state-vocabulary";
import type { ListedDiscriminants, VibeUnlistedVariant } from "./vibe-unlisted-variant";

/** Where a custom domain is in its life. Mirrors the Prisma enum `VibeAppDomainStatus`. */
export const VIBE_APP_DOMAIN_STATUSES = [
  "PENDING_DNS",
  "ISSUING_CERT",
  "ACTIVE",
  "FAILED"
] as const;
export type VibeAppDomainStatus = (typeof VIBE_APP_DOMAIN_STATUSES)[number];

/**
 * How many days an unproven claim on a host is held before the server releases
 * it. Mirrors `VIBE_APP_DOMAIN_PENDING_CLAIM_TTL_DAYS`.
 *
 * `add` prints this figure to the owner, so the number has to be right: a stale
 * one promises a deadline the server does not keep, and the reader plans a DNS
 * change around it. Hand-written because the binary cannot reach
 * `@nexusgpt/types` — `wire-types-bundle.test.ts` forbids that import outside a
 * `*.conformance.ts` — and PINNED by `SameLiteral` in
 * `vibe-domain-claim-ttl.conformance.ts`, so `pnpm typecheck` fails the day the
 * contract's figure moves.
 */
export const VIBE_APP_DOMAIN_WIRE_PENDING_CLAIM_TTL_DAYS = 7;

/**
 * Whether the host is a zone apex or a name under one. Decides the record type:
 * an apex cannot carry a CNAME, so it is pointed with A records.
 */
export const VIBE_APP_DOMAIN_KINDS = ["APEX", "SUBDOMAIN"] as const;
export type VibeAppDomainKind = (typeof VIBE_APP_DOMAIN_KINDS)[number];

/**
 * One DNS record the owner creates at their DNS provider. `name` is the FULL
 * host, never a zone-relative label — providers disagree on how to spell the
 * apex, and the full name is the one no provider misreads.
 */
export interface VibeAppDomainDnsRecordDto {
  type: "CNAME" | "A" | VibeUnlistedValue;
  name: string;
  value: string;
}

/**
 * What to create, or why nothing can be said yet.
 *
 * `unavailable` is an APEX domain before the edge's static addresses are
 * configured. The CLI prints the server's `reason` and NO record — an address it
 * made up would point the customer's apex at a machine that is not ours.
 */
export type VibeAppDomainDnsInstructionsDto =
  | { status: "ready"; records: VibeAppDomainDnsRecordDto[] }
  | { status: "unavailable"; reason: string };

/** The instructions as read: a listed status, or the server's word for a newer one. */
export type VibeAppDomainDnsInstructionsRead =
  VibeAppDomainDnsInstructionsDto | VibeUnlistedVariant<"status">;

export const VIBE_APP_DOMAIN_DNS_INSTRUCTION_STATUSES: ListedDiscriminants<
  VibeAppDomainDnsInstructionsDto,
  "status"
> = { ready: true, unavailable: true };

export interface VibeAppDomainDto {
  id: string;
  appId: string;
  host: string;
  kind: VibeAppDomainKind | VibeUnlistedValue;
  status: VibeAppDomainStatus | VibeUnlistedValue;
  /** Why the domain is in its status — what the last DNS check found. `null` when nothing to say. */
  statusReason: string | null;
  verifiedAt: string | null;
  activatedAt: string | null;
  lastCheckedAt: string | null;
  createdAt: string;
  isPrimary: boolean;
  dns: VibeAppDomainDnsInstructionsRead;
}

export interface ListVibeAppDomainsResponse {
  domains: VibeAppDomainDto[];
}

export interface AddVibeAppDomainResponse {
  domain: VibeAppDomainDto;
}

export interface VerifyVibeAppDomainResponse {
  domain: VibeAppDomainDto;
}

export interface DeleteVibeAppDomainResponse {
  deletedHost: string;
}

export interface SetVibeAppPrimaryDomainResponse {
  primaryDomainId: string | null;
}
