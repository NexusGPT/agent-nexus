/**
 * Part 1 of 4 of the contract-help rollout list, `analytics` through `phone-number` — DATA ONLY.
 *
 * `contract-help.ledger.ts` concatenates the parts in order into
 * `GENERATED_NAMESPACE_LEDGER`; its header owns the rules. This file imports
 * NOTHING, for the reason that header gives, and `contract-help.ledger.test.ts`
 * fails on any import here.
 */
export const CONTRACT_HELP_LEDGER_PART_1 = [
  {
    namespace: "analytics",
    descriptors: [
      "AnalyticsOverview",
      "AnalyticsFeedback",
      "AnalyticsExport",
      "AnalyticsQuery",
      "AnalyticsQueryStructured",
      "AnalyticsReportCreate",
      "AnalyticsReportUpdate",
      "AnalyticsReportList",
      "AnalyticsReportGet",
      "AnalyticsReportListRuns",
      "AnalyticsReportListSlackChannels"
    ]
  },
  {
    namespace: "custom-model",
    descriptors: [
      "CustomModelList",
      "CustomModelCreate",
      "CustomModelGet",
      "CustomModelUpdate",
      "CustomModelDelete"
    ]
  },
  {
    namespace: "deployment",
    descriptors: [
      "DeploymentList",
      "DeploymentCreate",
      "DeploymentUpdate",
      "DeploymentUpdateEmbedConfig",
      "DeploymentWhatsappTemplateAttach",
      // The live video avatar pair. Both project only path parameters: the mint
      // takes no body, and neither takes a query.
      "DeploymentAvatarSessionCreate",
      "DeploymentAvatarSessionEnd",
      // The deployment-folder icon pair, bound so each leaf's method is provable:
      // both write, so the id-graph files them as `bound-but-mutates`.
      "DeploymentFolderRemoveIcon",
      "DeploymentFolderUpdateIcon"
    ]
  },
  {
    namespace: "credential",
    descriptors: ["CredentialList"]
  },
  {
    namespace: "prompt-assistant",
    descriptors: ["PromptAssistantChat"]
  },
  {
    namespace: "task",
    descriptors: [
      "SkillsCreateTask",
      "SkillsUpdateTask",
      "SkillsDuplicateTask",
      "SkillsExecuteTask"
    ]
  },
  {
    namespace: "workflow",
    descriptors: [
      "WorkflowList",
      "WorkflowNodeReplaceTrigger",
      "WorkflowBatchExecute",
      "WorkflowEdgeCreate",
      "WorkflowGetWebhookSecret",
      "WorkflowOverviewValidateNodeVariables"
    ]
  },
  {
    namespace: "access-card",
    descriptors: ["AccessCardCreate", "AccessCardUpdate"]
  },
  {
    namespace: "agent",
    descriptors: [
      "AgentCreate",
      "AgentList",
      "AgentUpdate",
      "AgentWorkspaceAttach",
      "AgentWorkspaceList"
    ]
  },
  {
    namespace: "channel",
    descriptors: [
      "ApiKeyConnectionCreate",
      "ChannelConnectionCreate",
      "ChannelConnectionGet",
      "ChannelConnectionList",
      "ChannelSetupAutoProvision",
      "ChannelWhatsappTemplateApprovalSubmit",
      "ChannelWhatsappTemplateCreate"
    ]
  },
  {
    namespace: "conversation",
    descriptors: [
      "ConversationGet",
      "ConversationList",
      "ConversationUpdateStatuses",
      "CallLiveList",
      "CallRecordingGet",
      "CallHangUp"
    ]
  },
  {
    namespace: "document",
    descriptors: [
      "DocumentAddWebsite",
      "DocumentDownload",
      "DocumentGet",
      "DocumentList",
      "DocumentListChildren",
      "DocumentPreview"
    ]
  },
  {
    namespace: "permissions",
    descriptors: [
      "PermissionsGrant",
      "PermissionsListResourceAccess",
      "PermissionsRevoke",
      "PermissionsUpdateResourceTypeVisibility",
      "PermissionsCheck",
      "PermissionsRevokeImpact",
      "PermissionsUpdateRelation",
      "PermissionsUpdateOrgSettings",
      "PermissionsListAccessible"
    ]
  },
  {
    namespace: "phone-number",
    descriptors: ["PhoneNumberSearchAvailable"]
  }
] as const;
