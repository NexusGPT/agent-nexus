/**
 * The consumption-cap view, shared by `get` and `set`.
 *
 * Every column is printed TWICE — the raw override beside the resolved
 * effective value — and that pairing is the whole point of the view: it is what
 * lets an operator tell "an explicit cap that happens to equal the default"
 * apart from "no override at all".
 *
 * 🔴 THIS VIEW AND `set`'s FLAGS ARE ONE SURFACE, AND NOTHING CHECKS THAT THEY
 * AGREE. A pair printed here with no flag on `set` is an override an operator
 * can READ and cannot WRITE, and the only way to notice is reading the two
 * files side by side — `backupMinCap` was exactly that for the life of the
 * backup meter. So a column added here takes a flag in `../set.command.ts` in
 * the same change: four pairs here, four flags there.
 */

import type { VibeOrgConsumptionCapResponse } from "../../../admin-vibe-cost-safety-wire-types";
import { printRecord } from "../../../output";

export function printConsumptionCapRecord(data: VibeOrgConsumptionCapResponse): void {
  printRecord(data, [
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
  ]);
}
