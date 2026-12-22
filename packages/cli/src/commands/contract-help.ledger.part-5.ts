/**
 * Part 5 of 5 of the contract-help rollout list, `apps` through `mcp-server` — DATA ONLY.
 *
 * `contract-help.ledger.ts` concatenates the parts in order into
 * `GENERATED_NAMESPACE_LEDGER`; its header owns the rules. This file imports
 * NOTHING, for the reason that header gives, and `contract-help.ledger.test.ts`
 * fails on any import here.
 */
export const CONTRACT_HELP_LEDGER_PART_5 = [
  {
    // ONE LEAF OF THIS NAMESPACE IS ON THE v1 CONTRACT AND THE REST ARE NOT, and
    // the split is a property of the SERVER, not of this rollout. `apps
    // register-as-tool` posts to `/api/public/v1/vibe/apps/:appId/register-as-tool`;
    // every other verb here posts to the `/api/vibe/...` tenant surface, which
    // `ZPublicApiV1` does not declare and this generator therefore cannot see.
    // Binding the one leaf is the whole of what is derivable.
    namespace: "apps",
    descriptors: ["VibeRegisterAppAsTool"]
  },
  {
    // SEVEN SCOPE RESOURCES UNDER ONE NAMESPACE, and every descriptor is bound.
    // Two enums reach a flag — `--state` on `agent list` and `agent close`,
    // `--kind` on `diary list` and `diary append` — so nothing here needed a
    // `BLOCKED_DESCRIPTORS` record or a `bodyOnly` declaration.
    //
    // This namespace was in `UNCONTRACTED_NAMESPACES` until now, and the row
    // said why in its own words: the CLI registered `tracks task claim` ahead of
    // the contract ON PURPOSE, because the collision banner every task read
    // carries is GENERATED from that command node and the node had to exist for
    // the banner to name anything. The row's last line was "Remove this row when
    // the descriptor lands." It has.
    namespace: "tracks",
    descriptors: [
      "TrackCreate",
      "TrackUpdateCurrentStep",
      "TrackArchive",
      "TrackSetStatus",
      "TrackSetNextOwner",
      "TrackList",
      "TrackRead",
      "TrackReadRollup",
      "TrackListReady",
      "TrackListReadyTasks",
      "TrackListTasks",
      "TrackCreateDependencyEdge",
      "TrackListDependencyEdges",
      "TrackCreateSection",
      "TrackRenameSection",
      "TrackListSections",
      "TrackReadTask",
      "TrackClaimTask",
      "TrackToggleTask",
      "TrackCreateTaskEdge",
      "TrackListTaskEdges",
      "TrackImportPlan",
      "TrackListAgents",
      "TrackOpenAgent",
      "TrackBeatAgent",
      "TrackCloseAgent",
      "TrackListDiaryEntries",
      "TrackAppendDiaryEntry",
      "TrackListMemoryEntries",
      "TrackPutMemoryEntry",
      "TrackDeleteMemoryEntry",
      "TrackListOrganizationEvents",
      "TrackListEvents",
      "TrackAppendEvent"
    ]
  },
  {
    // A ONE-LEAF NAMESPACE, AND IT WAS IN NO LIST AT ALL until the namespace
    // partition became a gate — not this ledger, not UNCONTRACTED_NAMESPACES,
    // and not BLOCKED_DESCRIPTORS. `KnownIssuesForRoute` declares no enum, so
    // the blocked audit's population never reached it either: that audit
    // polices enums and is total over DESCRIPTORS, never over namespaces.
    namespace: "known-issues",
    descriptors: ["KnownIssuesForRoute"]
  },
  {
    namespace: "score",
    descriptors: ["ScoreList", "ScoreRecord"]
  },
  {
    namespace: "prompt",
    descriptors: [
      "PromptVariantList",
      "PromptVariantCreate",
      "PromptVariantRename",
      "PromptVariantArchive",
      "PromptVariantPromote",
      "PromptVariantSaveVersion",
      "PromptVariantVersionList",
      "PromptGraph",
      "PromptCompare"
    ]
  },
  {
    namespace: "eval",
    descriptors: [
      "GoldenConversationCreate",
      "GoldenConversationList",
      "GoldenConversationGet",
      "GoldenConversationDelete",
      "GoldenConversationAddUserTurn",
      "GoldenConversationGenerate",
      "GoldenConversationAccept",
      "GoldenConversationSetTurnContent",
      "GoldenConversationSetCheckpoint",
      "GoldenConversationReady",
      "PromptEvalRunCreate",
      "PromptEvalRunPreview",
      "PromptEvalRunList",
      "PromptEvalRunGet",
      "PromptEvalRunAbort",
      "PromptEvalRunResults"
    ]
  },
  {
    // OUTBOUND MCP, and NOT the `mcp` namespace, which is in
    // `UNCONTRACTED_NAMESPACES` because `McpRpc` is a JSON-RPC transport whose
    // `params` is `z.unknown()`. The rest are ordinary descriptors with real
    // PathVars, so they project.
    //
    // `McpServerList` projects ZERO fields — no path parameter, no query, no body
    // — and that is fine here rather than a `no-projected-fields` block: the
    // generator refuses a namespace only when EVERY descriptor projects nothing,
    // and the others project. Its const exists with an empty field list, which
    // renders no help block and still records the binding the id-graph reads.
    //
    // `McpServerSync` projects one field, `PathVars.serverId`, exactly as
    // `McpServerGet` does. It declares NO `Body` — a sync takes nothing but the id —
    // so its rendered block is the Path section alone.
    namespace: "mcp-server",
    descriptors: ["McpServerList", "McpServerGet", "McpServerToolCall", "McpServerSync"]
  },
  {
    // The organization's own provider keys. The two reads project ZERO fields
    // and the two writes project `PathVars.provider` (and the put its body), so
    // the namespace is not a `no-projected-fields` block: see the `mcp-server`
    // entry above for why one projecting descriptor is enough.
    //
    // `avatar` is NOT here, and that is the block this comment distinguishes it
    // from: its only descriptor, `AvatarRunwayList`, projects nothing, so it is
    // recorded in `contract-help/blocked-descriptors.ts` beside `ModelList`.
    namespace: "vault",
    descriptors: ["VaultProviderList", "VaultSecretList", "VaultSecretPut", "VaultSecretDelete"]
  }
] as const;
