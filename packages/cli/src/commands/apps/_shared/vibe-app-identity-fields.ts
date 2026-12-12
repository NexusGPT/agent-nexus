import { type RecordField } from "../../../output";
import { type VibeAppDto } from "../../../vibe-wire-types";
import { formatDisplayName } from "./format-display-name";
import { type VibeAppRow } from "./vibe-app-fields";

/**
 * Which app this is, and where it deploys from — the first section
 * `printVibeApp` prints. The other sections are in `vibe-app-fields.ts`.
 *
 * The app has two names and both get a row: `Name` is the slug every URL, repo
 * and command resolves, and `Display name` is the label its owner may set,
 * which nothing resolves.
 */
export function identityFields(app: VibeAppDto): RecordField<VibeAppRow>[] {
  return [
    { key: "id", label: "Id" },
    { key: "name", label: "Name" },
    // Read off `app`, like the ship gate: the printer's own `v` is untyped, and
    // `undefined` (an older server) has to stay distinct from `null` (none set).
    {
      key: "displayName",
      label: "Display name",
      format: () => formatDisplayName(app.displayName)
    },
    { key: "deployBranch", label: "Deploy branch" }
  ];
}
