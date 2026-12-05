/**
 * The build-job row view, shared by all four transition verbs.
 *
 * It prints `status` through `colorizeStatus`, the exhaustive `Record` over both
 * the deployment and build-job vocabularies, as every other reader of this
 * vocabulary does.
 */

import { type AdminVibeBuildJobResponse } from "../../../admin-wire-types";
import { printRecord } from "../../../output";
import { colorizeStatus } from "../../apps/_shared/colorize-status";

export function printBuildJobRecord(data: AdminVibeBuildJobResponse): void {
  printRecord(data, [
    { key: "id", label: "Build job" },
    { key: "vibeDeploymentId", label: "Deployment" },
    { key: "organizationId", label: "Organization" },
    { key: "status", label: "Status", format: (v) => colorizeStatus(String(v)) },
    { key: "builder", label: "Builder" },
    { key: "logsRef", label: "Logs ref", format: (v) => (v === "" ? "—" : String(v)) },
    { key: "durationMs", label: "Duration (ms)", format: (v) => (v == null ? "—" : String(v)) },
    { key: "errorReason", label: "Error reason", format: (v) => (v == null ? "—" : String(v)) },
    { key: "createdAt", label: "Created" },
    { key: "updatedAt", label: "Updated" }
  ]);
}
