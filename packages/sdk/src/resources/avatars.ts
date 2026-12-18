import type { ListRunwayAvatarsResponse } from "../types/avatars";
import { V1Avatars } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * VIDEO AVATARS — the faces an organization can show a voice call with.
 * Accessed via `client.avatars`.
 *
 * ## One read, and it is the provider's own list
 *
 * `listRunway()` returns the avatars in the Runway project behind the
 * organization's own Runway key, read live on every call and never stored. The
 * method names the provider because the list is the provider's: an entry's `id`
 * is what a deployment's `avatarSettings.avatar` takes as
 * `{ type: "custom", avatarId }`.
 *
 * Starting and ending a call is NOT here. A call belongs to a deployment, so
 * those are `client.deployments.createAvatarSession()` and
 * `.endAvatarSession()`. The keys the avatar runs on are stored through
 * `client.vault`.
 */
export class AvatarsResource extends BaseResource {
  private readonly v1 = new V1Avatars(this.http);

  /**
   * List the Runway avatars the organization can show a call with.
   *
   * Requires the `deployments:read` scope.
   *
   * ⚠️ NOT PAGINATED: it is the organization's own Runway project, read whole.
   * Only an avatar whose `status` is `READY` can render a call. `imageUrl` is a
   * short-lived signed link for a picker; never store it.
   *
   * @returns The organization's Runway avatars.
   * @throws {NexusApiError} 424 `AVATAR_PROVIDER_NOT_CONFIGURED` while the vault
   *   has no usable Runway or LiveKit key. `error.details` is an
   *   `AvatarProviderNotConfiguredDetails` naming which are missing; both are
   *   asked for before anything is listed, because a call needs both. Store one
   *   with `client.vault.setSecret()`.
   * @throws {NexusApiError} 502 `HTTP_502` when Runway did not return the list.
   */
  async listRunway(): Promise<ListRunwayAvatarsResponse> {
    return this.v1.avatarRunwayList();
  }
}
