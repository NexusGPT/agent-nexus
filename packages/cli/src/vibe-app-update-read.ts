/**
 * The app update's answer as the CLI READS it: the listed union from
 * `vibe-app-update-wire-types.ts`, or a status a backend newer than this binary
 * added. The listed statuses are a `Record` over the union, so a status added to
 * it does not compile here until it is listed.
 *
 * Its own module because these are runtime VALUES the update flow needs, where
 * the wire-types module declares types alone.
 */

import type { UpdateVibeAppResponse } from "./vibe-app-update-wire-types";
import type { ListedDiscriminants, VibeUnlistedVariant } from "./vibe-unlisted-variant";

/** An app update's answer: a listed status, or the server's word for a newer one. */
export type UpdateVibeAppReadResponse = UpdateVibeAppResponse | VibeUnlistedVariant<"status">;

export const UPDATE_APP_STATUSES: ListedDiscriminants<UpdateVibeAppResponse, "status"> = {
  updated: true,
  price_confirmation_required: true
};
