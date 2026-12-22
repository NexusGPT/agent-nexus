import type { NotificationPreferences } from "@agent-nexus/sdk";

/** Every notification toggle, in the order the console's settings page lists them. */
const TOGGLES = [
  "billingAlerts",
  "inboxNewConversation",
  "inboxConversationStatus",
  "inboxAssignedToMe",
  "orgMemberJoined",
  "orgMemberLeft",
  "orgMemberRoleChanged",
  "agentCreationComplete",
  "agentCreationFailed",
  "deploymentConnectionError",
  "documentProcessingComplete",
  "workflowExecutionFailed",
  "vibeSoftLimitWarning",
  "vibeAppFailing",
  "vibeSpendCeilingAlert",
  "apiKeyOwnerDeparted",
  "monthlyReport",
  "weeklyReport",
  "weeklyAgentPerformanceReport"
] as const satisfies readonly (keyof NotificationPreferences)[];

/** One printed row per toggle, labelled by its field name — the name `--data` takes. */
export const NOTIFICATION_TOGGLE_ROWS = TOGGLES.map((key) => ({ key, label: key }));
