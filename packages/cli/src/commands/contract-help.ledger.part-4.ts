/**
 * Part 4 of 5 of the contract-help rollout list, `external-tool` through `execution` — DATA ONLY.
 *
 * `contract-help.ledger.ts` concatenates the parts in order into
 * `GENERATED_NAMESPACE_LEDGER`; its header owns the rules. This file imports
 * NOTHING, for the reason that header gives, and `contract-help.ledger.test.ts`
 * fails on any import here.
 */
export const CONTRACT_HELP_LEDGER_PART_4 = [
  {
    namespace: "external-tool",
    descriptors: [
      "SkillsCreateExternalTool",
      "SkillsDeleteExternalTool",
      "SkillsExternalToolUsage",
      "SkillsGetExternalTool",
      "SkillsListExternalTools",
      "SkillsTestExternalTool",
      "SkillsUpdateExternalTool",
      "SkillsUploadExternalToolIcon"
    ]
  },
  {
    namespace: "agent-collection",
    descriptors: ["AgentCollectionList"]
  },
  {
    namespace: "asset",
    descriptors: ["AssetDelete", "AssetGet", "AssetList", "AssetUpload"]
  },
  {
    namespace: "cloud-import",
    descriptors: [
      "CloudImportBrowse",
      "CloudImportItems",
      "CloudImportListProviders",
      "CloudImportSearch"
    ]
  },
  {
    namespace: "cue",
    descriptors: [
      "CueTranscriptsListConversations",
      "CueTranscriptsGetTranscript",
      "CueTranscriptsExport"
    ]
  },
  {
    // The headless chat surface. Two descriptors, one per HOP: the mint spends
    // the org API key, the stream spends the token it returns. `chat send`
    // performs both, so it binds the STREAM descriptor — the one whose body a
    // caller composes — and `chat session` binds the mint.
    //
    // `ChatSendMessageStream` and `ChatResumeStream` are `rawResponse` routes.
    // The binding is about the REQUEST slots (route, required fields,
    // `--print-contract`), which a stream has exactly like any other route;
    // nothing here describes the response.
    //
    // The control half — stop, status, resume, history — takes the stream's own token, so its
    // descriptors sit here, not in a namespace of their own: one conversation, one credential.
    namespace: "chat",
    descriptors: [
      "ChatSendMessageStream",
      "ChatResumeStream",
      "ChatHistoryList",
      "ChatUploadAttachments",
      "ChatStopTurn",
      "ChatTurnStatus",
      "DeploymentChatSessionCreate"
    ]
  },
  {
    namespace: "docs",
    descriptors: ["DocsSearch"]
  },
  {
    namespace: "emulator",
    descriptors: [
      "EmulatorCreateSession",
      "EmulatorDeleteScenario",
      "EmulatorDeleteSession",
      "EmulatorGetScenario",
      "EmulatorListScenarios",
      "EmulatorListSessions",
      "EmulatorSaveScenario"
    ]
  },
  {
    namespace: "html-template",
    descriptors: ["HtmlMessageTemplateCreate", "HtmlMessageTemplateGet", "HtmlMessageTemplateList"]
  },
  {
    namespace: "task-eval",
    descriptors: [
      "EvaluationCreate",
      "EvaluationDatasetUpload",
      "EvaluationFormats",
      "EvaluationJudges",
      "EvaluationList"
    ]
  },
  {
    // `customer list` is NOT here: its three enums are query parameters with no
    // flag and the leaf carries no `--body`, so it stays in BLOCKED_DESCRIPTORS.
    // Every other leaf in this namespace declares no enum at all and gains route,
    // required fields and `--print-contract` from the binding.
    namespace: "customer",
    descriptors: [
      "CustomerAddNote",
      "CustomerCreate",
      "CustomerDelete",
      "CustomerGet",
      "CustomerGetByExternalId",
      "CustomerList",
      "CustomerUpdate"
    ]
  },
  {
    // `WorkflowExecutionPollByToken` is not here, and that is the
    // one-leaf-two-descriptors decision taken at the call site: `execution poll`
    // switches route on `--token`, `bindCommand` takes one shape, and the two
    // descriptors differ only in which id they take. The default branch binds.
    //
    // `execution list` IS here now. `--sort-by` and `--order` were added rather
    // than deferred: unbound, the leaf's `--status` hand-typed its five values
    // in a description and refused nothing, and one absent flag was holding
    // back three ready enums.
    //
    // `WorkflowExecutionListForWorkflow` is the same leaf's OTHER route —
    // `--workflow-id` switches it — so it takes the `channel setup` treatment
    // rather than a second ledger entry: one leaf, one shape, the twin recorded
    // in BLOCKED_DESCRIPTORS. Both routes carry the same three enums, so the
    // bound branch offers exactly what the twin would.
    namespace: "execution",
    descriptors: [
      "WorkflowExecutionCancel",
      "WorkflowExecutionDiagnose",
      "WorkflowExecutionExport",
      "WorkflowExecutionGet",
      "WorkflowExecutionGetNodeResult",
      "WorkflowExecutionGetOutput",
      "WorkflowExecutionList",
      "WorkflowExecutionPoll",
      "WorkflowExecutionRetryNode"
    ]
  }
] as const;
