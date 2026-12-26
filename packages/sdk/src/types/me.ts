// ============================================================================
// Me / Organization info (whoami endpoint)
// ============================================================================

/**
 * The calling key's identity, returned by `client.me.get()`. Every identity
 * field is always present and may be `null`.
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
  /**
   * The writes this server remembers an `Idempotency-Key` for, as
   * `"POST /agents/:agentId/duplicate"`. Absent on a server that remembers none.
   */
  idempotentWrites?: string[] | undefined;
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

/** Where notification emails go: the user's own address, the organization's, or `customEmail`. */
export type NotificationEmailTarget = "USER_EMAIL" | "ORGANIZATION_EMAIL" | "CUSTOM_EMAIL";

/**
 * The calling user's notification preferences in the selected organization, from
 * `client.me.notificationPreferences()`. Each boolean turns one notification on or off.
 */
export interface NotificationPreferences {
  billingAlerts: boolean;
  inboxNewConversation: boolean;
  inboxConversationStatus: boolean;
  inboxAssignedToMe: boolean;
  orgMemberJoined: boolean;
  orgMemberLeft: boolean;
  agentCreationComplete: boolean;
  agentCreationFailed: boolean;
  deploymentConnectionError: boolean;
  documentProcessingComplete: boolean;
  workflowExecutionFailed: boolean;
  orgMemberRoleChanged: boolean;
  vibeSoftLimitWarning: boolean;
  monthlyReport: boolean;
  weeklyReport: boolean;
  weeklyAgentPerformanceReport: boolean;
  vibeAppFailing: boolean;
  apiKeyOwnerDeparted: boolean;
  vibeSpendCeilingAlert: boolean;
  /** `null` until the user first saves preferences — the values are then the defaults. */
  id: string | null;
  userId: string;
  organizationId: string;
  emailTarget: NotificationEmailTarget;
  /** The address used when `emailTarget` is `CUSTOM_EMAIL`, otherwise `null`. */
  customEmail: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Body of `client.me.updateNotificationPreferences()`. Every toggle is required except the
 * three added later, which keep their stored value when omitted. `customEmail` is required
 * when `emailTarget` is `CUSTOM_EMAIL`.
 */
export interface UpdateNotificationPreferencesBody {
  billingAlerts: boolean;
  inboxNewConversation: boolean;
  inboxConversationStatus: boolean;
  inboxAssignedToMe: boolean;
  orgMemberJoined: boolean;
  orgMemberLeft: boolean;
  agentCreationComplete: boolean;
  agentCreationFailed: boolean;
  deploymentConnectionError: boolean;
  documentProcessingComplete: boolean;
  workflowExecutionFailed: boolean;
  orgMemberRoleChanged: boolean;
  vibeSoftLimitWarning: boolean;
  monthlyReport: boolean;
  weeklyReport: boolean;
  weeklyAgentPerformanceReport: boolean;
  vibeAppFailing?: boolean;
  apiKeyOwnerDeparted?: boolean;
  vibeSpendCeilingAlert?: boolean;
  emailTarget: NotificationEmailTarget;
  /** `null` and absent both mean none — so a body built from a read saves as is. */
  customEmail?: string | null;
}
