import { color, type RecordField } from "../../../output";
import { type VibeAppDetailExtras } from "../../../vibe-wire-types";
import { formatDeployability } from "./format-deployability";
import type { VibeAppRow } from "./vibe-app-fields";

/**
 * The joins, and ONLY when the envelope actually carried them. CREATE and
 * UPDATE answer with a bare `{ app }`, and printing "Source: —" there would
 * assert the app has no git project when the read simply never asked.
 */
export function envelopeFields(extras: VibeAppDetailExtras | undefined): RecordField<VibeAppRow>[] {
  if (extras === undefined) return [];
  return [
    {
      key: "gitProject",
      label: "Source",
      format: () =>
        extras.gitProject === null
          ? color.dim("none")
          : `${extras.gitProject.name} (${extras.gitProject.status})`
    },
    {
      key: "deployability",
      label: "Deployability",
      format: () => formatDeployability(extras.deployability, extras.gitProject)
    },
    // Only when a count was reported: an older server omits it, and an app nothing
    // runs for has none. Neither is "0 copies".
    ...(extras.runningCopies == null
      ? []
      : [
          {
            key: "runningCopies",
            label: "Copies now",
            format: () => String(extras.runningCopies)
          } satisfies RecordField<VibeAppRow>
        ])
  ];
}
