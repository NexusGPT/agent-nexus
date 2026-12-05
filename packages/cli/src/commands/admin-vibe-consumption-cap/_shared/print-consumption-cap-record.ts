/**
 * The consumption-cap view, shared by `get` and `set`.
 *
 * Every column is printed TWICE — the raw override beside the resolved
 * effective value — and that pairing is the whole point of the view: it is what
 * lets an operator tell "an explicit cap that happens to equal the default"
 * apart from "no override at all".
 *
 * 🔴 THIS VIEW AND `set`'s FLAGS ARE ONE SURFACE. A pair printed here with no
 * flag on `set` is an override an operator can READ and cannot WRITE, so a
 * column added below takes a flag in `../set.command.ts` in the same change.
 * Four pairs here, four flags there.
 *
 * 🚨 THAT IS A MECHANICAL FACT, NOT A NOTE. Reading the two files side by side
 * is not how it is enforced, which matters because that is a check nobody runs:
 * `record-view-and-set-flags-correspond.test.ts` derives this field list and
 * `set`'s registered options and requires every override column to have a flag.
 * A fifth pair added below with no flag is a red row, not a paragraph nobody
 * writes.
 *
 * THE PAIRING IS THE CONTRACT THE GATE READS. An override column is one whose
 * `effective<Column>` sibling is printed beside it, so the gate needs no second
 * list of "which keys are caps" — adding a pair here puts it in the population
 * by construction.
 */

import type { VibeOrgConsumptionCapResponse } from "../../../admin-vibe-cost-safety-wire-types";
import { printRecord, type RecordField } from "../../../output";

/**
 * The fields the view prints, in order — exported so the gate reads the SAME
 * array `printRecord` is handed rather than a parse of this file's source.
 */
export const CONSUMPTION_CAP_RECORD_FIELDS: readonly RecordField<VibeOrgConsumptionCapResponse>[] =
  [
    { key: "organizationId", label: "Organization" },
    {
      key: "present",
      label: "Row present",
      format: (v) => (v ? "yes" : "no (using platform defaults)")
    },
    {
      key: "computeMinCap",
      label: "Compute override",
      format: (v) => (v == null ? "— (default)" : String(v))
    },
    { key: "effectiveComputeMinCap", label: "Compute effective", format: (v) => String(v) },
    {
      key: "buildMinCap",
      label: "Build override",
      format: (v) => (v == null ? "— (default)" : String(v))
    },
    { key: "effectiveBuildMinCap", label: "Build effective", format: (v) => String(v) },
    {
      key: "egressMbCap",
      label: "Egress override",
      format: (v) => (v == null ? "— (default)" : String(v))
    },
    { key: "effectiveEgressMbCap", label: "Egress effective", format: (v) => String(v) },
    {
      key: "backupMinCap",
      label: "Backup override",
      format: (v) => (v == null ? "— (default)" : String(v))
    },
    { key: "effectiveBackupMinCap", label: "Backup effective", format: (v) => String(v) },
    { key: "createdAt", label: "Created", format: (v) => (v == null ? "—" : String(v)) },
    { key: "updatedAt", label: "Updated", format: (v) => (v == null ? "—" : String(v)) }
  ];

export function printConsumptionCapRecord(data: VibeOrgConsumptionCapResponse): void {
  printRecord(data, CONSUMPTION_CAP_RECORD_FIELDS);
}
