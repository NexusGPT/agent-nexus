/**
 * Part 2 of 4 of the contract-help rollout list, `ticket` through `agent-skill` — DATA ONLY.
 *
 * `contract-help.ledger.ts` concatenates the parts in order into
 * `GENERATED_NAMESPACE_LEDGER`; its header owns the rules. This file imports
 * NOTHING, for the reason that header gives, and `contract-help.ledger.test.ts`
 * fails on any import here.
 */
export const CONTRACT_HELP_LEDGER_PART_2 = [
  {
    namespace: "ticket",
    descriptors: ["TicketCreate", "TicketList", "TicketUpdate"]
  },
  {
    namespace: "tool",
    descriptors: ["ToolDiscoverySearch", "ToolDiscoverySkills"]
  },
  {
    namespace: "tracing",
    descriptors: [
      "TracingAnalyticsCostBreakdown",
      "TracingAnalyticsExport",
      "TracingAnalyticsTimeline",
      "TracingExportBulk",
      "TracingExportTrace",
      "TracingListGenerations",
      "TracingListTraces"
    ]
  },
  {
    namespace: "version",
    descriptors: ["VersionList"]
  },
  {
    namespace: "role",
    descriptors: [
      "RoleAccessRequestsCreate",
      "RoleAccessRequestsReview",
      "RoleCreationRequestsList",
      "RoleCreationRequestsReview",
      "RoleDeletionRequestsList",
      "RoleDeletionRequestsReview",
      "RoleJobTypesCreate",
      "RoleJobTypesUpdate",
      "RolesAttachResource",
      "RolesDetachResource",
      "RolesCreateBoard",
      "RolesCreatePermissionSet",
      "RolesDeleteBoard",
      "RolesListAccessRequests",
      "RolesListBoards",
      "RolesMoveBoardCard",
      "RolesReorderBoards",
      "RolesTransitionSystemLifecycle",
      "RolesUpdateBoard",
      "RolesUpdatePermissionSet",
      "RolesUpsertMember"
    ]
  },
  {
    namespace: "agent-tool",
    descriptors: [
      "ToolAttachCollection",
      "ToolCreate",
      "ToolDelete",
      "ToolGet",
      "ToolList",
      "ToolUpdate"
    ]
  },
  {
    namespace: "collection",
    descriptors: [
      "SkillsAttachCollectionDocuments",
      "SkillsCreateCollection",
      "SkillsDeleteCollection",
      "SkillsGetCollection",
      "SkillsGetCollectionStatistics",
      "SkillsListCollectionDocuments",
      "SkillsListCollections",
      "SkillsQueryCollection",
      "SkillsRemoveCollectionDocument",
      "SkillsSearchCollection",
      "SkillsSearchMultipleCollections",
      "SkillsUpdateCollection"
    ]
  },
  {
    namespace: "folder",
    descriptors: [
      "FolderAssignAgent",
      "FolderCreate",
      "FolderDelete",
      "FolderList",
      "FolderRemoveIcon",
      "FolderUpdate",
      "FolderUpdateIcon"
    ]
  },
  {
    namespace: "skill-folder",
    descriptors: [
      "SkillFolderAssign",
      "SkillFolderCreate",
      "SkillFolderDelete",
      "SkillFolderList",
      "SkillFolderRemoveIcon",
      "SkillFolderUpdate",
      "SkillFolderUpdateIcon"
    ]
  },
  {
    namespace: "template",
    descriptors: ["SkillsCreateDocumentTemplate", "SkillsListDocumentTemplates"]
  },
  {
    namespace: "user-group",
    descriptors: [
      "UserGroupsAddMember",
      "UserGroupsCreate",
      "UserGroupsDelete",
      "UserGroupsList",
      "UserGroupsRemoveMember",
      "UserGroupsUpdate"
    ]
  },
  {
    namespace: "workspace",
    descriptors: [
      "WorkspaceCreate",
      "WorkspaceDelete",
      "WorkspaceFileHistory",
      "WorkspaceFolderArchive",
      "WorkspaceList",
      "WorkspaceListFolder",
      "WorkspaceMintMountCredentials",
      "WorkspaceRename",
      "WorkspaceRestore",
      "WorkspaceRevert",
      "WorkspaceSearch",
      "WorkspaceUploadBatch"
    ]
  },
  {
    namespace: "agent-skill",
    descriptors: ["AgentSkillCreate", "AgentSkillList"]
  }
] as const;
