// ============================================================================
// Me / Organization info (whoami endpoint)
// ============================================================================

/**
 * The calling key's identity, returned by `client.me.get()`. Every field is
 * always present and may be `null`.
 */
export interface MeResponse {
  /**
   * Organization unique ID. `null` when a personal (cross-org) token calls
   * `/me` without selecting an organization (no `organization-id` header).
   */
  orgId: string | null;
  /** Human-readable organization name. `null` when no org is selected. */
  orgName: string | null;
  /** The key's owning user, or `null` for a key with no owning user. */
  userId: string | null;
  /** That user's email, or `null` when there is no owning user. */
  userEmail: string | null;
  /** That user's first and last name, or `null` when they have neither. */
  userName: string | null;
  /** The caller's role in the selected organization (e.g. `"org:admin"`), or `null`. */
  role: string | null;
}

/** One organization the calling token can act on, from `client.me.organizations()`. */
export interface UserOrganization {
  /** Organization unique ID — pass as the `organization-id` header / `organizationId` option. */
  organizationId: string;
  /** Human-readable organization name. */
  name: string | null;
  /** The calling user's role in this organization (e.g. `"org:admin"`). */
  role: string;
}
