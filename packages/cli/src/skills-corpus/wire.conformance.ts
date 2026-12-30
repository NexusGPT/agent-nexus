/**
 * THE DRIFT GATE for `wire.ts`.
 *
 * The CLI publishes standalone, so the CLI skills wire shapes are hand-declared
 * there. This module compares each against the contract in `@nexusgpt/types` and
 * exists only to be compiled: every assertion is a `const` typed `true` when the
 * shapes agree and a descriptive tuple when they do not, so `pnpm typecheck`
 * names the field that drifted.
 *
 * Equality in BOTH directions, unlike `admin-wire-types.conformance.ts`, which
 * lets the CLI hold a field more loosely. These shapes decide what reaches a
 * user's disk, so a copy that is looser than the contract is a copy that would
 * accept a response the server can never send.
 *
 * `src/index.ts` cannot reach this module, so the `@nexusgpt/types` import below
 * never enters `dist/`; `wire-types-bundle.test.ts` asserts that for every module
 * the binary can reach.
 */

import type { CliSkillsManifest, CliSkillsReadableCorpus } from "@nexusgpt/types";

import type { CliSkillsCorpusWire, CliSkillsManifestWire } from "./wire";

type Same<Label extends string, Cli, Contract> = [Cli] extends [Contract]
  ? [Contract] extends [Cli]
    ? true
    : [Label, "declares a field the contract lacks, or types one more narrowly"]
  : [Label, "lacks a field of the contract, or types one more loosely"];

export const MANIFEST_AGREES: Same<
  "CliSkillsManifestWire",
  CliSkillsManifestWire,
  CliSkillsManifest
> = true;

/**
 * Compared against the READABLE corpus schema, not the one the platform writes.
 *
 * `CliSkillsCorpus` pins `schemaVersion` to the single version the publish route emits;
 * this CLI accepts every version it can interpret, which is a strictly wider set. Those
 * are two different contracts on purpose — writer strict, reader tolerant — and
 * `CliSkillsReadableCorpusSchema` is the one that describes a reader. Pointing this at
 * the write schema would force the CLI to refuse every corpus already in storage.
 */
export const CORPUS_AGREES: Same<
  "CliSkillsCorpusWire",
  CliSkillsCorpusWire,
  CliSkillsReadableCorpus
> = true;
