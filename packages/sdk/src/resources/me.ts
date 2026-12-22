import type { HttpClient } from "../http-client";
import type {
  MeResponse,
  NotificationPreferences,
  UpdateNotificationPreferencesBody,
  UserOrganization
} from "../types/me";
import { V1Me } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * Me resource. Accessed via `client.me`.
 *
 * Returns information about the authenticated organization
 * associated with the current API key.
 */
export class MeResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1Me(this.http);

  constructor(http: HttpClient) {
    super(http);
  }

  /**
   * Get the identity of the current API key.
   *
   * @returns The selected organization and the key's owning user, with the
   *   caller's role in that organization.
   */
  async get(): Promise<MeResponse> {
    return this.v1.meGet();
  }

  /**
   * List every organization the calling token can act on, with the user's role
   * in each. Use with a personal (cross-org) token to discover orgs, then pass a
   * chosen `organizationId` to the client (or per-request `organization-id`
   * header) to act on it. See NEX-2474.
   *
   * @returns The caller's organization memberships.
   */
  async organizations(): Promise<UserOrganization[]> {
    return this.v1.meListOrganizations();
  }

  /**
   * The calling user's notification preferences in the selected organization. Needs a key
   * that carries a user (`ACTOR_REQUIRED` otherwise) and the `notification_preferences:read`
   * scope.
   *
   * @returns Every toggle, the email target, and `id: null` when nothing was saved yet.
   */
  async notificationPreferences(): Promise<NotificationPreferences> {
    return this.v1.meNotificationPreferencesGet();
  }

  /**
   * Replace the calling user's notification preferences in the selected organization.
   * Needs the `notification_preferences:write` scope.
   *
   * @returns The preferences after the update.
   */
  async updateNotificationPreferences(
    body: UpdateNotificationPreferencesBody
  ): Promise<NotificationPreferences> {
    return this.v1.meNotificationPreferencesUpdate(body);
  }
}
