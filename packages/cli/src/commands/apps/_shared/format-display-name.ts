import { color } from "../../../output";

/**
 * Render an app's display name — the label its owner set, which nothing
 * resolves: every `apps` verb still takes the id, and the slug stays the
 * subdomain and the repo name.
 *
 * Three states, three spellings, because two of them are easy to merge:
 * - a string is the label, printed as stored;
 * - `null` means the owner set none, so a person is shown the slug — printed as
 *   `none` rather than as the slug again, because the slug already has its own
 *   `Name` column or row right beside this one;
 * - `undefined` means the server predates the field and never said. That is
 *   not "none": printing `none` would assert a fact the read never established.
 */
export function formatDisplayName(displayName: string | null | undefined): string {
  if (displayName === undefined) return color.dim("not reported by this server");
  if (displayName === null) return color.dim("none");
  return displayName;
}
