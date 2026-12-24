/**
 * Part 2 of 5 of the contract-help rollout list, `issue`, `model` through `ticket`, then
 * `execution-guard` and `template` — DATA ONLY.
 *
 * `contract-help.ledger.ts` concatenates the parts in order into
 * `GENERATED_NAMESPACE_LEDGER`; its header owns the rules. This file imports
 * NOTHING, for the reason that header gives, and `contract-help.ledger.test.ts`
 * fails on any import here.
 */
export const CONTRACT_HELP_LEDGER_PART_2 = [
  {
    namespace: "issue",
    descriptors: ["IssueList"]
  },
  {
    // `model list` projects nothing and stays a BLOCKED_DESCRIPTORS record; the catalog
    // leaf carries the namespace's one contract enum, `--modality`.
    namespace: "model",
    descriptors: ["CatalogModelList"]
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
  },
  {
    namespace: "ticket",
    descriptors: ["TicketCreate", "TicketList", "TicketSubmitBugReport", "TicketUpdate"]
  },
  {
    namespace: "execution-guard",
    descriptors: ["ExecutionGuardUpdate"]
  },
  {
    // The template-folder icon pair, bound so each leaf's method is provable: both
    // write, so the id-graph files them as `bound-but-mutates`.
    namespace: "template",
    descriptors: [
      "DocumentTemplateFolderRemoveIcon",
      "DocumentTemplateFolderUpdateIcon",
      "SkillsCreateDocumentTemplate",
      "SkillsListDocumentTemplates"
    ]
  },
  {
    namespace: "task",
    descriptors: [
      "SkillsCreateTask",
      "SkillsUpdateTask",
      "SkillsBulkUpdateTaskModelConfig",
      "SkillsDuplicateTask",
      "SkillsExecuteTask",
      "SkillsTaskUsage",
      "SkillsListTaskCollections",
      "SkillsAttachTaskCollections",
      "SkillsDetachTaskCollections"
    ]
  }
] as const;
