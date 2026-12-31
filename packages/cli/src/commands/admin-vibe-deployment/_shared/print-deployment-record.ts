/**
 * The deployment-row view, shared by all six transition verbs.
 *
 * Every verb answers with the whole row rather than an acknowledgement, so no
 * verb needs a read-back and all six print through here.
 *
 * It prints `status` through `colorizeStatus`, the exhaustive `Record` over both
 * the deployment and build-job vocabularies. `vibe-deployment-wire-types.conformance.ts`
 * holds `WatchDeploymentStatus` to the same members as this response's own
 * `VibeDeploymentStatusReadSchema`, so a status added upstream fails the typecheck
 * until it has been given a tone rather than printing uncoloured. The tones, and
 * why a terminal-but-not-failed status is dim rather than red, are stated where
 * that `Record` lives.
 */

import type { AdminVibeDeploymentResponse } from "../../../admin-wire-types";
import { printRecord } from "../../../output";
import { colorizeStatus } from "../../apps/_shared/colorize-status";
import { readDeploymentImage } from "../../apps/_shared/deployment-image";

export function printDeploymentRecord(data: AdminVibeDeploymentResponse): void {
  printRecord(data, [
    { key: "id", label: "Deployment" },
    { key: "vibeAppId", label: "App" },
    { key: "organizationId", label: "Organization" },
    { key: "status", label: "Status", format: (v) => colorizeStatus(String(v)) },
    // `versionNumber` beside `color`, because that pairing IS the reason the
    // contract carries both: the version is what a human names a deployment by,
    // the colour is the internal blue/green slot it happens to occupy.
    { key: "versionNumber", label: "Version", format: (v) => `v${String(v)}` },
    { key: "color", label: "Color" },
    { key: "triggerSha", label: "Trigger sha" },
    { key: "image", label: "Image", format: () => readDeploymentImage(data).display },
    { key: "errorReason", label: "Error reason", format: (v) => (v == null ? "—" : String(v)) },
    {
      key: "createdByUserId",
      label: "Created by",
      format: (v) => (v == null ? "system" : String(v))
    },
    { key: "createdAt", label: "Created" },
    { key: "updatedAt", label: "Updated" }
  ]);
}
