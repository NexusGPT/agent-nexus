// GENERATED FILE — DO NOT EDIT.
// Regenerate with: pnpm --filter @agent-nexus/sdk run gen:v1
//
// The request and response types of every Public API v1 route, rendered from the
// Zod contract in `@nexusgpt/types` as plain TypeScript with no import.
// `scripts/v1-sdk-types-equal-the-contract.generated.ts` proves each alias equals
// the schema's own inference; `scripts/v1-sdk.codegen.test.ts` refuses a stale copy.
//
// 1328 aliases; 23 hold a part whose inferred type is not derivable from
// the schema's runtime shape, each named in its own doc comment.

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveInput1 = {
  id?: string | undefined;
  type: "string" | "number" | "boolean" | "object" | "array" | "null";
  handler: "manual" | "prompt" | "variable" | "session";
  value?: string | number | boolean | null | unknown[] | { [key: string]: unknown } | undefined;
  prompt?: string | undefined;
  variable?: string | undefined;
  constraints?: {
    description?: string | undefined;
    allowedValues?: (string | number | boolean | null | unknown[] | { [key: string]: unknown })[] | undefined;
    allowedOptions?: {
      label: string;
      value?: string | number | boolean | null | unknown[] | { [key: string]: unknown };
    }[] | undefined;
    remoteOptions?: boolean | undefined;
    validation?: string | undefined;
  } | undefined;
  properties?: { [key: string]: V1RecursiveInput1 } | undefined;
  items?: V1RecursiveInput1[] | undefined;
  itemsSchema?: {
    type: string;
    properties?: { [key: string]: unknown } | undefined;
  } | undefined;
};

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveInput2 = string | number | boolean | null | V1RecursiveInput2[] | { [key: string]: V1RecursiveInput2 };

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveInput3 = string | number | boolean | null | V1RecursiveInput3[] | { [key: string]: V1RecursiveInput3 };

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveInput4 = {
  id?: string | undefined;
  handler: "manual" | "prompt" | "variable";
  type: "string" | "number" | "boolean" | "object" | "array" | "null";
  prompt?: string | undefined;
  properties?: { [key: string]: V1RecursiveInput4 } | undefined;
  items?: V1RecursiveInput4[] | undefined;
  [key: string]: unknown;
};

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveOutput1 = {
  id?: string | undefined;
  type: "string" | "number" | "boolean" | "object" | "array" | "null";
  handler: "manual" | "prompt" | "variable" | "session";
  value?: string | number | boolean | null | unknown[] | { [key: string]: unknown } | undefined;
  prompt?: string | undefined;
  variable?: string | undefined;
  constraints?: {
    description?: string | undefined;
    allowedValues?: (string | number | boolean | null | unknown[] | { [key: string]: unknown })[] | undefined;
    allowedOptions?: {
      label: string;
      value: string | number | boolean | null | unknown[] | { [key: string]: unknown };
    }[] | undefined;
    remoteOptions?: boolean | undefined;
    validation?: string | undefined;
  } | undefined;
  properties?: { [key: string]: V1RecursiveOutput1 } | undefined;
  items?: V1RecursiveOutput1[] | undefined;
  itemsSchema?: {
    type: string;
    properties?: { [key: string]: unknown } | undefined;
  } | undefined;
};

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveOutput2 = string | number | boolean | null | V1RecursiveOutput2[] | { [key: string]: V1RecursiveOutput2 };

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveOutput3 = {
  id?: string | undefined;
  handler: "manual" | "prompt" | "variable";
  type: "string" | "number" | "boolean" | "object" | "array" | "null";
  prompt?: string | undefined;
  properties?: { [key: string]: V1RecursiveOutput3 } | undefined;
  items?: V1RecursiveOutput3[] | undefined;
  [key: string]: unknown;
};

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveOutput4 = string | number | boolean | null | V1RecursiveOutput4[] | { [key: string]: V1RecursiveOutput4 };

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveOutput5 = {
  nodeId: string;
  label: string | null;
  nodeType: string | null;
  status: "PENDING" | "READY" | "RUNNING" | "COMPLETED" | "SKIPPED" | "WAITING" | "ERROR";
  duration: number | null;
  error: string | null;
  outputSummary: string | null;
  input?: unknown;
  output?: unknown;
  loopIterations: {
    iteration: number;
    status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED" | "UNKNOWN";
    nodes: V1RecursiveOutput5[];
  }[] | null;
};

/** A recursive contract schema, named so it can refer to itself. */
export type V1RecursiveOutput6 = {
  path: string;
  reference: string;
  type: unknown;
  label: string;
  source: string;
  children: V1RecursiveOutput6[];
};

/** `AccessCardListByCredential` — path parameters. */
export type AccessCardListByCredentialPathVars = {
  credentialId: string;
};

/** `AccessCardListByCredential` — response `data`. */
export type AccessCardListByCredentialResponse = {
  accessCards: {
    id: string;
    credentialId: string;
    name: string;
    description: string | null;
    isMaster: boolean;
    policies: { [key: string]: {
      parameters?: { [key: string]: {
        enabled: boolean;
        value?: string | undefined;
        constraint?: {
          pattern?: string | undefined;
          enum?: string[] | undefined;
          maxLength?: number | undefined;
          format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
        } | undefined;
      } } | undefined;
    } };
    variables: {
      name: string;
      title: string;
      type: "string" | "number" | "boolean" | "object" | "array";
      description?: string | undefined;
      required?: boolean | undefined;
      constraint?: {
        pattern?: string | undefined;
        enum?: string[] | undefined;
        maxLength?: number | undefined;
        format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
      } | undefined;
    }[];
    color: string;
    createdBy: {
      id: string;
      firstName: string | null;
      lastName: string | null;
    } | null;
    createdAt: string;
    updatedAt: string;
  }[];
};

/** `AccessCardCreate` — path parameters. */
export type AccessCardCreatePathVars = AccessCardListByCredentialPathVars;

/** `AccessCardCreate` — request body. */
export type AccessCardCreateBody = {
  name: string;
  description?: string | null | undefined;
  policies: { [key: string]: {
    parameters?: { [key: string]: {
      enabled: boolean;
      value?: string | undefined;
      constraint?: {
        pattern?: string | undefined;
        enum?: string[] | undefined;
        maxLength?: number | undefined;
        format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
      } | undefined;
    } } | undefined;
  } };
  variables?: {
    name: string;
    title: string;
    type?: "string" | "number" | "boolean" | "object" | "array" | undefined;
    description?: string | undefined;
    required?: boolean | undefined;
    constraint?: {
      pattern?: string | undefined;
      enum?: string[] | undefined;
      maxLength?: number | undefined;
      format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
    } | undefined;
  }[] | undefined;
  color?: string | undefined;
};

/** `AccessCardCreate` — response `data`. */
export type AccessCardCreateResponse = {
  id: string;
  credentialId: string;
  name: string;
  description: string | null;
  isMaster: boolean;
  policies: { [key: string]: {
    parameters?: { [key: string]: {
      enabled: boolean;
      value?: string | undefined;
      constraint?: {
        pattern?: string | undefined;
        enum?: string[] | undefined;
        maxLength?: number | undefined;
        format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
      } | undefined;
    } } | undefined;
  } };
  variables: {
    name: string;
    title: string;
    type: "string" | "number" | "boolean" | "object" | "array";
    description?: string | undefined;
    required?: boolean | undefined;
    constraint?: {
      pattern?: string | undefined;
      enum?: string[] | undefined;
      maxLength?: number | undefined;
      format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
    } | undefined;
  }[];
  color: string;
  createdBy: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
};

/** `AccessCardList` — query parameters.
 *
 * Narrower than the contract's inference at `$.toolId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type AccessCardListParams = {
  toolId?: string | undefined;
};

/** `AccessCardList` — response `data`. */
export type AccessCardListResponse = {
  accessCards: {
    id: string;
    credentialId: string;
    name: string;
    description: string | null;
    isMaster: boolean;
    policies: { [key: string]: {
      parameters?: { [key: string]: {
        enabled: boolean;
        value?: string | undefined;
        constraint?: {
          pattern?: string | undefined;
          enum?: string[] | undefined;
          maxLength?: number | undefined;
          format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
        } | undefined;
      } } | undefined;
    } };
    variables: {
      name: string;
      title: string;
      type: "string" | "number" | "boolean" | "object" | "array";
      description?: string | undefined;
      required?: boolean | undefined;
      constraint?: {
        pattern?: string | undefined;
        enum?: string[] | undefined;
        maxLength?: number | undefined;
        format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
      } | undefined;
    }[];
    color: string;
    createdBy: {
      id: string;
      firstName: string | null;
      lastName: string | null;
    } | null;
    createdAt: string;
    updatedAt: string;
    toolCredentialsId: string | null;
    credential: {
      service: string;
      serviceName: string;
      serviceImageUrl: string | null;
      source: string;
      accountIdentifier: string | null;
    };
  }[];
};

/** `AccessCardGet` — path parameters. */
export type AccessCardGetPathVars = {
  accessCardId: string;
};

/** `AccessCardGet` — response `data`. */
export type AccessCardGetResponse = AccessCardCreateResponse;

/** `AccessCardUpdate` — path parameters. */
export type AccessCardUpdatePathVars = AccessCardGetPathVars;

/** `AccessCardUpdate` — request body. */
export type AccessCardUpdateBody = {
  name?: string | undefined;
  description?: string | null | undefined;
  policies?: { [key: string]: {
    parameters?: { [key: string]: {
      enabled: boolean;
      value?: string | undefined;
      constraint?: {
        pattern?: string | undefined;
        enum?: string[] | undefined;
        maxLength?: number | undefined;
        format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
      } | undefined;
    } } | undefined;
  } } | undefined;
  variables?: {
    name: string;
    title: string;
    type?: "string" | "number" | "boolean" | "object" | "array" | undefined;
    description?: string | undefined;
    required?: boolean | undefined;
    constraint?: {
      pattern?: string | undefined;
      enum?: string[] | undefined;
      maxLength?: number | undefined;
      format?: "email" | "uri" | "uuid" | "date-time" | "e164" | undefined;
    } | undefined;
  }[] | undefined;
  color?: string | undefined;
};

/** `AccessCardUpdate` — response `data`. */
export type AccessCardUpdateResponse = AccessCardCreateResponse;

/** `AccessCardDuplicate` — path parameters. */
export type AccessCardDuplicatePathVars = AccessCardGetPathVars;

/** `AccessCardDuplicate` — request body. */
export type AccessCardDuplicateBody = {
  name?: string | undefined;
};

/** `AccessCardDuplicate` — response `data`. */
export type AccessCardDuplicateResponse = AccessCardCreateResponse;

/** `AccessCardDelete` — path parameters. */
export type AccessCardDeletePathVars = AccessCardGetPathVars;

/** `AccessCardDelete` — response `data`. */
export type AccessCardDeleteResponse = {
  deleted: true;
};

/** `AccessCardAvailableActions` — query parameters. */
export type AccessCardAvailableActionsParams = {
  credentialId: string;
};

/** `AccessCardAvailableActions` — response `data`. */
export type AccessCardAvailableActionsResponse = {
  actions: {
    actionId: string;
    name: string;
    description: string;
    componentType?: "action" | "source" | undefined;
    docsUrl?: string | undefined;
    effect?: "reads" | "changes" | "destroys" | undefined;
    scopeGroups?: {
      readonly scopeGroup: string;
      readonly whenGiven: readonly string[] | null;
    }[] | undefined;
    parameters: {
      name: string;
      type: "string" | "text" | "email" | "phone" | "number" | "boolean" | "url" | "object" | "array";
      required: boolean;
      description: string;
    }[];
  }[];
};

/** `AccessCardRequestList` — path parameters. */
export type AccessCardRequestListPathVars = {
  accessCardId: string;
};

/** `AccessCardRequestList` — query parameters.
 *
 * Narrower than the contract's inference at `$.status` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type AccessCardRequestListParams = {
  status?: "PENDING" | "APPROVED" | "DECLINED" | "WITHDRAWN" | undefined;
};

/** `AccessCardRequestList` — response `data`. */
export type AccessCardRequestListResponse = {
  requests: {
    id: string;
    accessCardId: string;
    requestedByUserId: string;
    status: "PENDING" | "APPROVED" | "DECLINED" | "WITHDRAWN";
    note: string | null;
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    createdAt: string;
  }[];
};

/** `AccessCardRequestApprove` — path parameters. */
export type AccessCardRequestApprovePathVars = {
  accessCardId: string;
  requestId: string;
};

/** `AccessCardRequestApprove` — response `data`. */
export type AccessCardRequestApproveResponse = {
  id: string;
  accessCardId: string;
  requestedByUserId: string;
  status: "PENDING" | "APPROVED" | "DECLINED" | "WITHDRAWN";
  note: string | null;
  reviewedByUserId: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

/** `AccessCardRequestDecline` — path parameters. */
export type AccessCardRequestDeclinePathVars = AccessCardRequestApprovePathVars;

/** `AccessCardRequestDecline` — response `data`. */
export type AccessCardRequestDeclineResponse = AccessCardRequestApproveResponse;

/** `AgentCollectionList` — path parameters. */
export type AgentCollectionListPathVars = {
  agentId: string;
};

/** `AgentCollectionList` — response `data`. */
export type AgentCollectionListResponse = {
  id: string;
  name: string;
  displayName: string | null;
  description: string | null;
  documentCount: number;
  isActive: boolean;
}[];

/** `AgentCollectionAttach` — path parameters. */
export type AgentCollectionAttachPathVars = AgentCollectionListPathVars;

/** `AgentCollectionAttach` — request body. */
export type AgentCollectionAttachBody = {
  collectionIds: string[];
};

/** `AgentCollectionAttach` — response `data`. */
export type AgentCollectionAttachResponse = {
  count: number;
  collectionIds: string[];
};

/** `AgentCollectionDetach` — path parameters. */
export type AgentCollectionDetachPathVars = AgentCollectionListPathVars;

/** `AgentCollectionDetach` — request body. */
export type AgentCollectionDetachBody = {
  collectionIds: string[];
};

/** `AgentCollectionDetach` — response `data`. */
export type AgentCollectionDetachResponse = AgentCollectionAttachResponse;

/** `FolderList` — response `data`. */
export type FolderListResponse = {
  folders: {
    id: string;
    name: string;
    iconUrl: string | null;
    parentId: string | null;
    createdAt: string;
    updatedAt: string | null;
  }[];
  assignments: {
    agentId: string;
    folderId: string;
  }[];
};

/** `FolderCreate` — request body. */
export type FolderCreateBody = {
  name: string;
  parentId?: string | undefined;
};

/** `FolderCreate` — response `data`. */
export type FolderCreateResponse = {
  id: string;
  name: string;
  iconUrl: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string | null;
};

/** `FolderUpdate` — path parameters. */
export type FolderUpdatePathVars = {
  folderId: string;
};

/** `FolderUpdate` — request body. */
export type FolderUpdateBody = {
  name?: string | undefined;
  parentId?: string | null | undefined;
};

/** `FolderUpdate` — response `data`. */
export type FolderUpdateResponse = FolderCreateResponse;

/** `FolderDelete` — path parameters. */
export type FolderDeletePathVars = FolderUpdatePathVars;

/** `FolderDelete` — response `data`. */
export type FolderDeleteResponse = {
  id: string;
  deleted: true;
};

/** `FolderAssignAgent` — request body. */
export type FolderAssignAgentBody = {
  agentId: string;
  folderId: string | null;
};

/** `FolderAssignAgent` — response `data`. */
export type FolderAssignAgentResponse = {
  agentId: string;
  folderId: string | null;
  assigned: boolean;
};

/** `FolderUpdateIcon` — path parameters. */
export type FolderUpdateIconPathVars = FolderUpdatePathVars;

/** `FolderUpdateIcon` — response `data`. */
export type FolderUpdateIconResponse = {
  iconUrl: string;
};

/** `FolderRemoveIcon` — path parameters. */
export type FolderRemoveIconPathVars = FolderUpdatePathVars;

/** `FolderRemoveIcon` — response `data`. */
export type FolderRemoveIconResponse = {
  iconUrl: null;
};

/** `AgentMemoryRead` — path parameters. */
export type AgentMemoryReadPathVars = {
  scope: "chat" | "customer" | "agent";
  subjectId: string;
};

/** `AgentMemoryRead` — response `data`. */
export type AgentMemoryReadResponse = {
  state: "unavailable";
  block: {
    text: string;
    bytes: number;
    renderedEntries: number;
    omittedEntries: number;
  };
} | {
  state: "empty";
  entries: {
    key: string;
    value: string;
    updatedAt: string;
  }[];
  block: {
    text: string;
    bytes: number;
    renderedEntries: number;
    omittedEntries: number;
  };
  storedMemoryBytes: number | null;
  integrity: {
    status: "not-applicable";
  } | {
    status: "holding";
    chargeBytes: number;
  } | {
    status: "drifted";
    counterBytes: number;
    chargeBytes: number;
    deltaBytes: number;
  };
} | {
  state: "present";
  entries: {
    key: string;
    value: string;
    updatedAt: string;
  }[];
  block: {
    text: string;
    bytes: number;
    renderedEntries: number;
    omittedEntries: number;
  };
  storedMemoryBytes: number | null;
  integrity: {
    status: "not-applicable";
  } | {
    status: "holding";
    chargeBytes: number;
  } | {
    status: "drifted";
    counterBytes: number;
    chargeBytes: number;
    deltaBytes: number;
  };
};

/** `AgentMemorySchemaList` — query parameters. */
export type AgentMemorySchemaListParams = {
  scope: string;
};

/** `AgentMemorySchemaList` — response `data`. */
export type AgentMemorySchemaListResponse = {
  scope: string;
  pads: {
    name: string;
    active: {
      id: string;
      scope: string;
      name: string;
      cardinality: string;
      version: number;
      keys: {
        key: string;
        label: string;
        type: "text" | "number" | "boolean" | "date" | "choice";
        description: string;
        scope: string;
        requiredForCompletion: boolean;
      }[];
      activatedAt: string | null;
      createdAt: string;
    } | null;
    versions: {
      id: string;
      scope: string;
      name: string;
      cardinality: string;
      version: number;
      keys: {
        key: string;
        label: string;
        type: "text" | "number" | "boolean" | "date" | "choice";
        description: string;
        scope: string;
        requiredForCompletion: boolean;
      }[];
      activatedAt: string | null;
      createdAt: string;
    }[];
    totalVersions: number;
  }[];
  totalPads: number;
};

/** `AgentMemorySchemaDeclare` — request body. */
export type AgentMemorySchemaDeclareBody = {
  scope: string;
  name: string;
  cardinality?: "single" | "multiple" | undefined;
  keys: {
    key: string;
    label: string;
    type: "text" | "number" | "boolean" | "date" | "choice";
    description: string;
    scope: string;
    requiredForCompletion?: boolean | undefined;
  }[];
};

/** `AgentMemorySchemaDeclare` — response `data`. */
export type AgentMemorySchemaDeclareResponse = {
  id: string;
  scope: string;
  name: string;
  cardinality: string;
  version: number;
  keys: {
    key: string;
    label: string;
    type: "text" | "number" | "boolean" | "date" | "choice";
    description: string;
    scope: string;
    requiredForCompletion: boolean;
  }[];
  activatedAt: string | null;
  createdAt: string;
};

/** `AgentMemorySchemaActivate` — path parameters. */
export type AgentMemorySchemaActivatePathVars = {
  memorySchemaId: string;
};

/** `AgentMemorySchemaActivate` — response `data`. */
export type AgentMemorySchemaActivateResponse = AgentMemorySchemaDeclareResponse;

/** `AgentMemorySchemaDeactivate` — path parameters. */
export type AgentMemorySchemaDeactivatePathVars = AgentMemorySchemaActivatePathVars;

/** `AgentMemorySchemaDeactivate` — response `data`. */
export type AgentMemorySchemaDeactivateResponse = AgentMemorySchemaDeclareResponse;

/** `AgentSkillList` — path parameters. */
export type AgentSkillListPathVars = AgentCollectionListPathVars;

/** `AgentSkillList` — response `data`. */
export type AgentSkillListResponse = {
  skills: {
    id: string;
    name: string;
    description?: string | null | undefined;
    fileCount: number;
    sizeBytes: number;
    createdAt: string;
    updatedAt: string;
  }[];
  totalCount: number;
  totalSizeBytes: number;
};

/** `AgentSkillCreate` — path parameters. */
export type AgentSkillCreatePathVars = AgentCollectionListPathVars;

/** `AgentSkillCreate` — request body. */
export type AgentSkillCreateBody = {
  name: string;
  description?: string | undefined;
};

/** `AgentSkillCreate` — response `data`. */
export type AgentSkillCreateResponse = {
  id: string;
  name: string;
  description?: string | null | undefined;
  fileCount: number;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
};

/** `AgentSkillGet` — path parameters. */
export type AgentSkillGetPathVars = {
  agentId: string;
  skillId: string;
};

/** `AgentSkillGet` — response `data`. */
export type AgentSkillGetResponse = AgentSkillCreateResponse;

/** `AgentSkillUpdate` — path parameters. */
export type AgentSkillUpdatePathVars = AgentSkillGetPathVars;

/** `AgentSkillUpdate` — request body. */
export type AgentSkillUpdateBody = {
  name?: string | undefined;
  description?: string | undefined;
};

/** `AgentSkillUpdate` — response `data`. */
export type AgentSkillUpdateResponse = AgentSkillCreateResponse;

/** `AgentSkillDelete` — path parameters. */
export type AgentSkillDeletePathVars = AgentSkillGetPathVars;

/** `AgentSkillDelete` — response `data`. */
export type AgentSkillDeleteResponse = {
  success: boolean;
  message: string;
};

/** `AgentFirstPartySkillList` — path parameters. */
export type AgentFirstPartySkillListPathVars = AgentCollectionListPathVars;

/** `AgentFirstPartySkillList` — response `data`. */
export type AgentFirstPartySkillListResponse = {
  skills: {
    slug: string;
    title: string;
    description: string;
    createGrantLabel: string;
    enabled: boolean;
    canCreateGitProjects: boolean;
    available: boolean;
    unavailableReason: "feature_disabled" | "requires_code_interpreter" | null;
    apiKeyHint: string | null;
    vibeAppIds: string[];
  }[];
};

/** `AgentSkillUpload` — path parameters. */
export type AgentSkillUploadPathVars = AgentSkillGetPathVars;

/** `AgentSkillUpload` — response `data`. */
export type AgentSkillUploadResponse = {
  id: string;
  fileCount: number;
  sizeBytes: number;
  updatedAt: string;
};

/** `AgentSkillDownloadUrl` — path parameters. */
export type AgentSkillDownloadUrlPathVars = AgentSkillGetPathVars;

/** `AgentSkillDownloadUrl` — response `data`. */
export type AgentSkillDownloadUrlResponse = {
  url: string;
};

/** `ToolList` — path parameters. */
export type ToolListPathVars = AgentCollectionListPathVars;

/** `ToolList` — response `data`.
 *
 * Not asserted equal to the contract at `$[].config.parameters{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$[].config.parameters{value}.properties{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$[].config.parameters{value}.items[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type ToolListResponse = {
  id: string;
  label: string;
  description: string | null;
  iconUrl: string | null;
  iconType: string | null;
  type: "WORKFLOW" | "PLUGIN" | "TASK" | "COLLECTION" | "DOCUMENT_TEMPLATE" | "MEMORY" | "MCP" | "INTEGRATION_ACTION";
  agentInputSchema: { [key: string]: unknown } | null;
  config: {
    toolId?: string | undefined;
    workflowId?: string | undefined;
    collectionId?: string | undefined;
    action?: string | undefined;
    toolCredentialId?: string | undefined;
    instructions?: string | undefined;
    parameters?: { [key: string]: V1RecursiveOutput1 } | undefined;
  } | null;
  isActive: boolean;
  fireAndForget: boolean;
  createdAt: string;
  updatedAt: string | null;
}[];

/** `ToolGet` — path parameters. */
export type ToolGetPathVars = {
  agentId: string;
  toolId: string;
};

/** `ToolGet` — response `data`.
 *
 * Not asserted equal to the contract at `$.config.parameters{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type ToolGetResponse = {
  id: string;
  label: string;
  description: string | null;
  iconUrl: string | null;
  iconType: string | null;
  type: "WORKFLOW" | "PLUGIN" | "TASK" | "COLLECTION" | "DOCUMENT_TEMPLATE" | "MEMORY" | "MCP" | "INTEGRATION_ACTION";
  agentInputSchema: { [key: string]: unknown } | null;
  config: {
    toolId?: string | undefined;
    workflowId?: string | undefined;
    collectionId?: string | undefined;
    action?: string | undefined;
    toolCredentialId?: string | undefined;
    instructions?: string | undefined;
    parameters?: { [key: string]: V1RecursiveOutput1 } | undefined;
  } | null;
  isActive: boolean;
  fireAndForget: boolean;
  createdAt: string;
  updatedAt: string | null;
};

/** `ToolCreate` — path parameters. */
export type ToolCreatePathVars = AgentCollectionListPathVars;

/** `ToolCreate` — request body.
 *
 * Not asserted equal to the contract at `$.config.parameters{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.config.parameters{value}.properties{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.config.parameters{value}.items[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type ToolCreateBody = {
  label: string;
  description?: string | undefined;
  iconUrl?: string | undefined;
  iconType?: string | undefined;
  type: "WORKFLOW" | "PLUGIN" | "TASK" | "COLLECTION" | "DOCUMENT_TEMPLATE";
  agentInputSchema: { [key: string]: unknown };
  config: {
    toolId?: string | undefined;
    workflowId?: string | undefined;
    collectionId?: string | undefined;
    action?: string | undefined;
    toolCredentialId?: string | undefined;
    instructions?: string | undefined;
    parameters?: { [key: string]: V1RecursiveInput1 } | undefined;
  };
  isActive?: boolean | undefined;
  fireAndForget?: boolean | undefined;
};

/** `ToolCreate` — response `data`.
 *
 * Not asserted equal to the contract at `$.config.parameters{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type ToolCreateResponse = ToolGetResponse;

/** `ToolUpdate` — path parameters. */
export type ToolUpdatePathVars = ToolGetPathVars;

/** `ToolUpdate` — request body.
 *
 * Not asserted equal to the contract at `$.config.parameters{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type ToolUpdateBody = {
  label?: string | undefined;
  description?: string | undefined;
  iconUrl?: string | undefined;
  iconType?: string | undefined;
  type?: "WORKFLOW" | "PLUGIN" | "TASK" | "COLLECTION" | "DOCUMENT_TEMPLATE" | undefined;
  agentInputSchema?: { [key: string]: unknown } | null | undefined;
  config?: {
    toolId?: string | undefined;
    workflowId?: string | undefined;
    collectionId?: string | undefined;
    action?: string | undefined;
    toolCredentialId?: string | undefined;
    instructions?: string | undefined;
    parameters?: { [key: string]: V1RecursiveInput1 } | undefined;
  } | undefined;
  isActive?: boolean | undefined;
  fireAndForget?: boolean | undefined;
};

/** `ToolUpdate` — response `data`.
 *
 * Not asserted equal to the contract at `$.config.parameters{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type ToolUpdateResponse = ToolGetResponse;

/** `ToolDelete` — path parameters. */
export type ToolDeletePathVars = ToolGetPathVars;

/** `ToolDelete` — response `data`. */
export type ToolDeleteResponse = {
  id: string;
  deleted: true;
};

/** `ToolDeleteAll` — path parameters. */
export type ToolDeleteAllPathVars = AgentCollectionListPathVars;

/** `ToolDeleteAll` — response `data`. */
export type ToolDeleteAllResponse = {
  deleted: number;
};

/** `ToolAttachCollection` — path parameters. */
export type ToolAttachCollectionPathVars = AgentCollectionListPathVars;

/** `ToolAttachCollection` — request body. */
export type ToolAttachCollectionBody = {
  collectionId: string;
  label?: string | undefined;
  description?: string | undefined;
  instructions?: string | undefined;
};

/** `ToolAttachCollection` — response `data`.
 *
 * Not asserted equal to the contract at `$.config.parameters{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type ToolAttachCollectionResponse = ToolGetResponse;

/** `VersionList` — path parameters. */
export type VersionListPathVars = AgentCollectionListPathVars;

/** `VersionList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type VersionListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  type?: "AUTO" | "CHECKPOINT" | undefined;
};

/** `VersionList` — response `data`. */
export type VersionListResponse = {
  id: string;
  type: "AUTO" | "CHECKPOINT";
  name: string | null;
  description: string | null;
  isProduction: boolean;
  createdAt: string;
  createdBy: string | null;
  creator: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
}[];

/** `VersionList` — one element of the page. */
export type VersionListItem = {
  id: string;
  type: "AUTO" | "CHECKPOINT";
  name: string | null;
  description: string | null;
  isProduction: boolean;
  createdAt: string;
  createdBy: string | null;
  creator: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
};

/** `VersionGet` — path parameters. */
export type VersionGetPathVars = {
  agentId: string;
  versionId: string;
};

/** `VersionGet` — response `data`. */
export type VersionGetResponse = {
  id: string;
  type: "AUTO" | "CHECKPOINT";
  name: string | null;
  description: string | null;
  isProduction: boolean;
  createdAt: string;
  createdBy: string | null;
  creator: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
  prompt: string | null;
  inboundCallPrompt: string | null;
  outboundCallPrompt: string | null;
};

/** `VersionCreateCheckpoint` — path parameters. */
export type VersionCreateCheckpointPathVars = AgentCollectionListPathVars;

/** `VersionCreateCheckpoint` — request body. */
export type VersionCreateCheckpointBody = {
  name?: string | undefined;
  description?: string | undefined;
  prompt?: string | undefined;
  inboundCallPrompt?: string | null | undefined;
  outboundCallPrompt?: string | null | undefined;
  autoPublish?: boolean | undefined;
};

/** `VersionCreateCheckpoint` — response `data`. */
export type VersionCreateCheckpointResponse = VersionGetResponse;

/** `VersionUpdate` — path parameters. */
export type VersionUpdatePathVars = VersionGetPathVars;

/** `VersionUpdate` — request body. */
export type VersionUpdateBody = {
  name?: string | undefined;
  description?: string | undefined;
};

/** `VersionUpdate` — response `data`. */
export type VersionUpdateResponse = VersionGetResponse;

/** `VersionDelete` — path parameters. */
export type VersionDeletePathVars = VersionGetPathVars;

/** `VersionDelete` — response `data`. */
export type VersionDeleteResponse = {
  id: string;
  deleted: true;
};

/** `VersionRestore` — path parameters. */
export type VersionRestorePathVars = VersionGetPathVars;

/** `VersionRestore` — response `data`. */
export type VersionRestoreResponse = {
  prompt: string | null;
  inboundCallPrompt: string | null;
  outboundCallPrompt: string | null;
  message: string;
};

/** `VersionPublish` — path parameters. */
export type VersionPublishPathVars = VersionGetPathVars;

/** `VersionPublish` — response `data`. */
export type VersionPublishResponse = VersionGetResponse;

/** `AgentWorkspaceList` — path parameters. */
export type AgentWorkspaceListPathVars = AgentCollectionListPathVars;

/** `AgentWorkspaceList` — response `data`. */
export type AgentWorkspaceListResponse = {
  workspaces: {
    workspaceId: string;
    slug: string;
    mode: "READ" | "READ_WRITE";
    isShared: boolean;
  }[];
};

/** `AgentWorkspaceAttach` — path parameters. */
export type AgentWorkspaceAttachPathVars = AgentCollectionListPathVars;

/** `AgentWorkspaceAttach` — request body. */
export type AgentWorkspaceAttachBody = {
  workspaces: {
    workspaceId: string;
    mode?: "READ" | "READ_WRITE" | undefined;
  }[];
};

/** `AgentWorkspaceAttach` — response `data`. */
export type AgentWorkspaceAttachResponse = AgentWorkspaceListResponse;

/** `AgentWorkspaceDetach` — path parameters. */
export type AgentWorkspaceDetachPathVars = AgentCollectionListPathVars;

/** `AgentWorkspaceDetach` — request body. */
export type AgentWorkspaceDetachBody = {
  workspaceIds: string[];
};

/** `AgentWorkspaceDetach` — response `data`. */
export type AgentWorkspaceDetachResponse = AgentWorkspaceListResponse;

/** `AgentList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type AgentListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  status?: "ACTIVE" | "DRAFT" | "PAUSED" | undefined;
  search?: string | undefined;
};

/** `AgentList` — response `data`. */
export type AgentListResponse = {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  shortBio: string;
  profilePicture: string;
  status: "ACTIVE" | "DRAFT" | "PAUSED";
  isFavorite: boolean;
  model: "DEFAULT" | "GPT_4_TURBO" | "GPT_4" | "GPT_4_5" | "GPT_4_1" | "GPT_4_1_MINI" | "GPT_4_1_NANO" | "GPT_3_5_TURBO" | "GPT_3_5_TURBO_16K" | "MISTRAL_LARGE" | "OPENAI_O1" | "OPENAI_O1_MINI" | "OPENAI_O3_MINI" | "OPENAI_O3" | "OPENAI_O3_PRO" | "OPENAI_O4_MINI" | null;
  createdAt: string;
  updatedAt: string | null;
}[];

/** `AgentList` — one element of the page. */
export type AgentListItem = {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  shortBio: string;
  profilePicture: string;
  status: "ACTIVE" | "DRAFT" | "PAUSED";
  isFavorite: boolean;
  model: "DEFAULT" | "GPT_4_TURBO" | "GPT_4" | "GPT_4_5" | "GPT_4_1" | "GPT_4_1_MINI" | "GPT_4_1_NANO" | "GPT_3_5_TURBO" | "GPT_3_5_TURBO_16K" | "MISTRAL_LARGE" | "OPENAI_O1" | "OPENAI_O1_MINI" | "OPENAI_O3_MINI" | "OPENAI_O3" | "OPENAI_O3_PRO" | "OPENAI_O4_MINI" | null;
  createdAt: string;
  updatedAt: string | null;
};

/** `AgentGet` — path parameters. */
export type AgentGetPathVars = AgentCollectionListPathVars;

/** `AgentGet` — response `data`. */
export type AgentGetResponse = {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  shortBio: string;
  profilePicture: string;
  status: "ACTIVE" | "DRAFT" | "PAUSED";
  isFavorite: boolean;
  model: "DEFAULT" | "GPT_4_TURBO" | "GPT_4" | "GPT_4_5" | "GPT_4_1" | "GPT_4_1_MINI" | "GPT_4_1_NANO" | "GPT_3_5_TURBO" | "GPT_3_5_TURBO_16K" | "MISTRAL_LARGE" | "OPENAI_O1" | "OPENAI_O1_MINI" | "OPENAI_O3_MINI" | "OPENAI_O3" | "OPENAI_O3_PRO" | "OPENAI_O4_MINI" | null;
  createdAt: string;
  updatedAt: string | null;
  bio: string | null;
  tags: string | null;
  gender: string | null;
  modelConfig: {
    modelName: string;
    modelProvider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
    reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
    thinkingDisplay?: "summarized" | "omitted" | undefined;
    temperature?: number | undefined;
    customModelId?: string | undefined;
  } | null;
  modelName: string | null;
  modelProvider: string | null;
  playgroundFirstMessage: string | null;
  prompt: string | null;
  inboundCallPrompt: string | null;
  outboundCallPrompt: string | null;
};

/** `AgentCreate` — request body. */
export type AgentCreateBody = {
  firstName: string;
  lastName: string;
  role: string;
  shortBio?: string | undefined;
  bio?: string | undefined;
  tags?: string | undefined;
  gender?: string | undefined;
  model?: "DEFAULT" | "GPT_4_TURBO" | "GPT_4" | "GPT_4_5" | "GPT_4_1" | "GPT_4_1_MINI" | "GPT_4_1_NANO" | "GPT_3_5_TURBO" | "GPT_3_5_TURBO_16K" | "MISTRAL_LARGE" | "OPENAI_O1" | "OPENAI_O1_MINI" | "OPENAI_O3_MINI" | "OPENAI_O3" | "OPENAI_O3_PRO" | "OPENAI_O4_MINI" | undefined;
  modelConfig?: {
    modelName?: string | undefined;
    modelProvider?: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | undefined;
    reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
    thinkingDisplay?: "summarized" | "omitted" | undefined;
    temperature?: number | undefined;
    customModelId?: string | undefined;
    thinkingLevel?: undefined;
    reasoningEffort?: undefined;
    geminiThinkingLevel?: undefined;
    kimiReasoningEffort?: undefined;
  } | undefined;
  modelName?: string | undefined;
  modelProvider?: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | undefined;
  playgroundFirstMessage?: string | null | undefined;
  prompt?: string | undefined;
  inboundCallPrompt?: string | null | undefined;
  outboundCallPrompt?: string | null | undefined;
};

/** `AgentCreate` — response `data`. */
export type AgentCreateResponse = AgentGetResponse;

/** `AgentUpdate` — path parameters. */
export type AgentUpdatePathVars = AgentCollectionListPathVars;

/** `AgentUpdate` — request body. */
export type AgentUpdateBody = {
  firstName?: string | undefined;
  lastName?: string | undefined;
  role?: string | undefined;
  shortBio?: string | undefined;
  bio?: string | undefined;
  tags?: string | undefined;
  gender?: string | undefined;
  model?: "DEFAULT" | "GPT_4_TURBO" | "GPT_4" | "GPT_4_5" | "GPT_4_1" | "GPT_4_1_MINI" | "GPT_4_1_NANO" | "GPT_3_5_TURBO" | "GPT_3_5_TURBO_16K" | "MISTRAL_LARGE" | "OPENAI_O1" | "OPENAI_O1_MINI" | "OPENAI_O3_MINI" | "OPENAI_O3" | "OPENAI_O3_PRO" | "OPENAI_O4_MINI" | undefined;
  modelConfig?: {
    modelName: string;
    modelProvider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV";
    reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
    thinkingDisplay?: "summarized" | "omitted" | undefined;
    temperature?: number | undefined;
    customModelId?: string | undefined;
    thinkingLevel?: undefined;
    reasoningEffort?: undefined;
    geminiThinkingLevel?: undefined;
    kimiReasoningEffort?: undefined;
  } | undefined;
  modelName?: string | undefined;
  modelProvider?: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | undefined;
  playgroundFirstMessage?: string | null | undefined;
  prompt?: string | undefined;
  inboundCallPrompt?: string | null | undefined;
  outboundCallPrompt?: string | null | undefined;
  autoPublish?: boolean | undefined;
};

/** `AgentUpdate` — response `data`. */
export type AgentUpdateResponse = AgentGetResponse;

/** `AgentDelete` — path parameters. */
export type AgentDeletePathVars = AgentCollectionListPathVars;

/** `AgentDelete` — response `data`. */
export type AgentDeleteResponse = {
  id: string;
  deleted: true;
};

/** `AgentDuplicate` — path parameters. */
export type AgentDuplicatePathVars = AgentCollectionListPathVars;

/** `AgentDuplicate` — response `data`. */
export type AgentDuplicateResponse = AgentGetResponse;

/** `AgentPause` — path parameters. */
export type AgentPausePathVars = AgentCollectionListPathVars;

/** `AgentPause` — response `data`. */
export type AgentPauseResponse = AgentGetResponse;

/** `AgentResume` — path parameters. */
export type AgentResumePathVars = AgentCollectionListPathVars;

/** `AgentResume` — response `data`. */
export type AgentResumeResponse = AgentGetResponse;

/** `AgentFavorite` — path parameters. */
export type AgentFavoritePathVars = AgentCollectionListPathVars;

/** `AgentFavorite` — response `data`. */
export type AgentFavoriteResponse = AgentGetResponse;

/** `AgentUnfavorite` — path parameters. */
export type AgentUnfavoritePathVars = AgentCollectionListPathVars;

/** `AgentUnfavorite` — response `data`. */
export type AgentUnfavoriteResponse = AgentGetResponse;

/** `AgentUploadProfilePicture` — path parameters. */
export type AgentUploadProfilePicturePathVars = AgentCollectionListPathVars;

/** `AgentUploadProfilePicture` — response `data`. */
export type AgentUploadProfilePictureResponse = {
  profilePicture: string;
};

/** `AgentGenerateProfilePicture` — path parameters. */
export type AgentGenerateProfilePicturePathVars = AgentCollectionListPathVars;

/** `AgentGenerateProfilePicture` — request body. */
export type AgentGenerateProfilePictureBody = {
  customPrompt?: string | undefined;
};

/** `AgentGenerateProfilePicture` — response `data`. */
export type AgentGenerateProfilePictureResponse = {
  profilePicture: string;
  sizes: { [key: string]: string };
};

/** `AnalyticsReportCreate` — request body. */
export type AnalyticsReportCreateBody = {
  name: string;
  query: {
    view: "generations" | "traces" | "conversations" | "messages" | "executions" | "node_runs" | "scores" | "score_events";
    metrics: string[];
    groupBy?: string[] | undefined;
    filters?: {
      field: string;
      op: "eq" | "neq" | "in" | "gt" | "gte" | "lt" | "lte";
      value: string | number | boolean | (string | number)[];
    }[] | undefined;
    granularity?: "hour" | "day" | "week" | "month" | undefined;
    period?: "last_24_hours" | "last_7_days" | "last_30_days" | "last_90_days" | "last_12_months" | "all_time" | undefined;
    limit?: number | undefined;
    orderBy?: string | undefined;
    order?: "asc" | "desc" | undefined;
  };
  cronExpression: string;
  timezone?: string | undefined;
  recipients?: string[] | undefined;
  slack?: {
    deploymentId: string;
    channelId: string;
  } | undefined;
  webhook?: {
    url: string;
    secret?: string | undefined;
  } | undefined;
  format?: "CSV" | "JSON" | "XLSX" | "PDF" | undefined;
};

/** `AnalyticsReportCreate` — response `data`. */
export type AnalyticsReportCreateResponse = {
  id: string;
  organizationId: string;
  name: string;
  query: { [key: string]: unknown };
  cronExpression: string;
  timezone: string;
  recipients: string[];
  slack: {
    deploymentId: string;
    channelId: string;
  } | null;
  webhook: {
    url: string;
    hasSecret: boolean;
  } | null;
  format: "CSV" | "JSON" | "XLSX" | "PDF";
  status: "ACTIVE" | "PAUSED";
  lastRunAt: string | null;
  lastRunStatus: "SUCCESS" | "FAILED" | null;
  lastError: string | null;
  nextRunAt: string | null;
  createdAt: string;
  updatedAt: string | null;
};

/** `AnalyticsReportList` — response `data`. */
export type AnalyticsReportListResponse = {
  reports: {
    id: string;
    organizationId: string;
    name: string;
    query: { [key: string]: unknown };
    cronExpression: string;
    timezone: string;
    recipients: string[];
    slack: {
      deploymentId: string;
      channelId: string;
    } | null;
    webhook: {
      url: string;
      hasSecret: boolean;
    } | null;
    format: "CSV" | "JSON" | "XLSX" | "PDF";
    status: "ACTIVE" | "PAUSED";
    lastRunAt: string | null;
    lastRunStatus: "SUCCESS" | "FAILED" | null;
    lastError: string | null;
    nextRunAt: string | null;
    createdAt: string;
    updatedAt: string | null;
  }[];
};

/** `AnalyticsReportListSlackChannels` — path parameters. */
export type AnalyticsReportListSlackChannelsPathVars = {
  deploymentId: string;
};

/** `AnalyticsReportListSlackChannels` — response `data`. */
export type AnalyticsReportListSlackChannelsResponse = {
  channels: {
    id: string;
    name: string;
    isPrivate: boolean;
  }[];
};

/** `AnalyticsReportGet` — path parameters. */
export type AnalyticsReportGetPathVars = {
  id: string;
};

/** `AnalyticsReportGet` — response `data`. */
export type AnalyticsReportGetResponse = AnalyticsReportCreateResponse;

/** `AnalyticsReportListRuns` — path parameters. */
export type AnalyticsReportListRunsPathVars = AnalyticsReportGetPathVars;

/** `AnalyticsReportListRuns` — response `data`. */
export type AnalyticsReportListRunsResponse = {
  runs: {
    id: string;
    scheduleId: string;
    status: "SUCCESS" | "FAILED";
    rowCount: number | null;
    format: "CSV" | "JSON" | "XLSX" | "PDF";
    error: string | null;
    runAt: string;
  }[];
};

/** `AnalyticsReportRunNow` — path parameters. */
export type AnalyticsReportRunNowPathVars = AnalyticsReportGetPathVars;

/** `AnalyticsReportRunNow` — response `data`. */
export type AnalyticsReportRunNowResponse = {
  scheduleId: string;
  enqueued: true;
};

/** `AnalyticsReportUpdate` — path parameters. */
export type AnalyticsReportUpdatePathVars = AnalyticsReportGetPathVars;

/** `AnalyticsReportUpdate` — request body. */
export type AnalyticsReportUpdateBody = {
  name?: string | undefined;
  query?: {
    view: "generations" | "traces" | "conversations" | "messages" | "executions" | "node_runs" | "scores" | "score_events";
    metrics: string[];
    groupBy?: string[] | undefined;
    filters?: {
      field: string;
      op: "eq" | "neq" | "in" | "gt" | "gte" | "lt" | "lte";
      value: string | number | boolean | (string | number)[];
    }[] | undefined;
    granularity?: "hour" | "day" | "week" | "month" | undefined;
    period?: "last_24_hours" | "last_7_days" | "last_30_days" | "last_90_days" | "last_12_months" | "all_time" | undefined;
    limit?: number | undefined;
    orderBy?: string | undefined;
    order?: "asc" | "desc" | undefined;
  } | undefined;
  cronExpression?: string | undefined;
  timezone?: string | undefined;
  recipients?: string[] | undefined;
  slack?: {
    deploymentId: string;
    channelId: string;
  } | null | undefined;
  webhook?: {
    url: string;
    secret?: string | undefined;
  } | null | undefined;
  format?: "CSV" | "JSON" | "XLSX" | "PDF" | undefined;
  status?: "ACTIVE" | "PAUSED" | undefined;
};

/** `AnalyticsReportUpdate` — response `data`. */
export type AnalyticsReportUpdateResponse = AnalyticsReportCreateResponse;

/** `AnalyticsReportDelete` — path parameters. */
export type AnalyticsReportDeletePathVars = AnalyticsReportGetPathVars;

/** `AnalyticsReportDelete` — response `data`. */
export type AnalyticsReportDeleteResponse = {
  id: string;
  deleted: true;
};

/** `AnalyticsOverview` — query parameters.
 *
 * Narrower than the contract's inference at `$.deploymentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type AnalyticsOverviewParams = {
  timePeriod?: "last_7_days" | "last_30_days" | "last_90_days" | "last_12_months" | undefined;
  deploymentId?: string | undefined;
};

/** `AnalyticsOverview` — response `data`. */
export type AnalyticsOverviewResponse = {
  totalConversations: number;
  totalConversationsChange: number;
  totalMessages: number;
  totalMessagesChange: number;
  totalUniqueUsers: number;
  totalUniqueUsersChange: number;
  totalCostUsd: number;
  totalCostChange: number;
  tokenUsage: {
    inputTokens: number;
    outputTokens: number;
  };
  timeSeries: {
    conversationsPerDay: {
      date: string;
      value: number;
    }[];
    messagesPerDay: {
      date: string;
      value: number;
    }[];
    usersPerDay: {
      date: string;
      value: number;
    }[];
    costPerDay: {
      date: string;
      value: number;
    }[];
  };
  byChannel: {
    entityId: string;
    label: string | null;
    value: number;
  }[];
  byDeployment: {
    entityId: string;
    label: string | null;
    value: number;
  }[];
  byModel: {
    entityId: string;
    label: string | null;
    value: number;
  }[];
};

/** `AnalyticsExport` — query parameters.
 *
 * Narrower than the contract's inference at `$.deploymentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type AnalyticsExportParams = {
  timePeriod?: "last_7_days" | "last_30_days" | "last_90_days" | "last_12_months" | undefined;
  deploymentId?: string | undefined;
};

/** `AnalyticsFeedback` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.deploymentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.score` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.search` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type AnalyticsFeedbackParams = {
  page?: number | undefined;
  limit?: number | undefined;
  timePeriod?: "last_7_days" | "last_30_days" | "last_90_days" | "last_12_months" | undefined;
  deploymentId?: string | undefined;
  score?: number | undefined;
  search?: string | undefined;
};

/** `AnalyticsFeedback` — response `data`. */
export type AnalyticsFeedbackResponse = {
  id: string;
  score: number;
  comment: string | null;
  messageContent: string;
  messageId: string;
  agentName: string | null;
  deploymentName: string | null;
  chatId: string | null;
  createdAt: string;
}[];

/** `AnalyticsFeedback` — one element of the page. */
export type AnalyticsFeedbackItem = {
  id: string;
  score: number;
  comment: string | null;
  messageContent: string;
  messageId: string;
  agentName: string | null;
  deploymentName: string | null;
  chatId: string | null;
  createdAt: string;
};

/** `AnalyticsQuery` — request body. */
export type AnalyticsQueryBody = {
  query: string;
};

/** `AnalyticsQuery` — response `data`. */
export type AnalyticsQueryResponse = {
  rows: { [key: string]: unknown }[];
  rowCount: number;
  fields: {
    name: string;
  }[];
  executionTimeMs: number;
  truncated: boolean;
  error?: string | undefined;
};

/** `AnalyticsQueryStructured` — request body. */
export type AnalyticsQueryStructuredBody = {
  view: "generations" | "traces" | "conversations" | "messages" | "executions" | "node_runs" | "scores" | "score_events";
  metrics: string[];
  groupBy?: string[] | undefined;
  filters?: {
    field: string;
    op: "eq" | "neq" | "in" | "gt" | "gte" | "lt" | "lte";
    value: string | number | boolean | (string | number)[];
  }[] | undefined;
  granularity?: "hour" | "day" | "week" | "month" | undefined;
  period?: "last_24_hours" | "last_7_days" | "last_30_days" | "last_90_days" | "last_12_months" | "all_time" | undefined;
  limit?: number | undefined;
  orderBy?: string | undefined;
  order?: "asc" | "desc" | undefined;
};

/** `AnalyticsQueryStructured` — response `data`. */
export type AnalyticsQueryStructuredResponse = {
  rows: { [key: string]: unknown }[];
  rowCount: number;
  fields: {
    name: string;
  }[];
  executionTimeMs: number;
  truncated: boolean;
  error?: string | undefined;
  generatedSql: string;
};

/** `ApiKeyConnectionCreate` — request body. */
export type ApiKeyConnectionCreateBody = {
  service: "TELEGRAM" | "TWILIO" | "SLACK_BOT" | "SLACK_WORKSPACE" | "TEAMS_BOT" | "OFFICE_ADDIN" | "FB_MESSENGER_PAGE" | "META_WHATSAPP" | "META_INSTAGRAM";
  credentials: { [key: string]: string };
  name?: string | undefined;
  description?: string | undefined;
  settings?: { [key: string]: unknown } | undefined;
  apiKeyConnectionId?: string | undefined;
};

/** `ApiKeyConnectionCreate` — response `data`. */
export type ApiKeyConnectionCreateResponse = {
  id: string;
  service: "TELEGRAM" | "TWILIO" | "SLACK_BOT" | "SLACK_WORKSPACE" | "TEAMS_BOT" | "OFFICE_ADDIN" | "FB_MESSENGER_PAGE" | "META_WHATSAPP" | "META_INSTAGRAM";
  name: string | null;
  description: string | null;
  status: "CONNECTED" | "EXPIRING_SOON" | "NEEDS_REAUTH" | "DISCONNECTED";
  apiKeyConnectionId: string | null;
  oauthConnectionId: string | null;
  createdAt: string;
  updatedAt?: string | null | undefined;
};

/** `AssetList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.search` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type AssetListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  search?: string | undefined;
};

/** `AssetList` — response `data`. */
export type AssetListResponse = {
  id: string;
  name: string;
  url: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string | null;
}[];

/** `AssetList` — one element of the page. */
export type AssetListItem = {
  id: string;
  name: string;
  url: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string | null;
};

/** `AssetUpload` — response `data`. */
export type AssetUploadResponse = AssetListItem;

/** `AssetGet` — path parameters. */
export type AssetGetPathVars = {
  assetId: string;
};

/** `AssetGet` — response `data`. */
export type AssetGetResponse = AssetListItem;

/** `AssetDelete` — path parameters. */
export type AssetDeletePathVars = AssetGetPathVars;

/** `AssetDelete` — response `data`. */
export type AssetDeleteResponse = {
  id: string;
  deleted: true;
  objectRemoved: boolean;
  url: string;
};

/** `AvatarRunwayList` — response `data`. */
export type AvatarRunwayListResponse = {
  avatars: {
    type: "custom";
    id: string;
    name: string;
    imageUrl: string | null;
    status: string;
  }[];
};

/** `CallCreate` — request body. */
export type CallCreateBody = {
  deploymentId: string;
  toPhoneNumber: string;
  overrides?: {
    prompt?: {
      mode: "replace" | "append";
      text: string;
    } | undefined;
    firstMessage?: string | undefined;
    language?: string | undefined;
    voice?: {
      provider: "openai";
      model?: string | undefined;
      voiceId: string;
    } | {
      provider: "gemini";
      model?: string | undefined;
      voiceId: string;
    } | {
      provider: "gpt-live";
      model?: string | undefined;
      voiceId: string;
    } | undefined;
    tools?: {
      agentToolConfigIds: string[];
    } | undefined;
    voicemail?: {
      action: "agent" | "hang_up" | "leave_message";
      messages?: { [key: string]: string } | undefined;
    } | undefined;
  } | undefined;
  notes?: string | undefined;
};

/** `CallCreate` — response `data`. */
export type CallCreateResponse = {
  callSid: string;
  sessionId: string;
};

/** `CallGet` — path parameters. */
export type CallGetPathVars = {
  callSid: string;
};

/** `CallGet` — response `data`. */
export type CallGetResponse = {
  callSid: string;
  sessionId: string;
  deploymentId: string | null;
  conversationId: string | null;
  direction: "inbound" | "outbound";
  from: string | null;
  to: string | null;
  startedAt: string;
  state: "in_progress" | "ended" | "missed";
  endReason: string | null;
  endedAt: string | null;
  durationSeconds: number | null;
  priceUsd: number | null;
  answeredBy: "human" | "machine_start" | "machine_end_beep" | "machine_end_silence" | "machine_end_other" | "fax" | "unknown" | null;
  voicemailOutcome: "hung_up" | "message_left" | "message_unavailable" | null;
  served: {
    provider: string | null;
    model: string | null;
    voiceId: string | null;
    language: string | null;
    promptVersionId: string | null;
    tools: string[];
  } | null;
  overrides: {
    prompt?: {
      mode: "replace" | "append";
      text: string;
    } | undefined;
    firstMessage?: string | undefined;
    language?: string | undefined;
    voice?: {
      provider: "openai";
      model?: string | undefined;
      voiceId: string;
    } | {
      provider: "gemini";
      model?: string | undefined;
      voiceId: string;
    } | {
      provider: "gpt-live";
      model?: string | undefined;
      voiceId: string;
    } | undefined;
    tools?: {
      agentToolConfigIds: string[];
    } | undefined;
    voicemail?: {
      action: "agent" | "hang_up" | "leave_message";
      messages?: { [key: string]: string } | undefined;
    } | undefined;
  } | null;
  transcript: string | null;
  messageCount: number;
};

/** `CallRecordingGet` — path parameters. */
export type CallRecordingGetPathVars = CallGetPathVars;

/** `CallRecordingGet` — response `data`. */
export type CallRecordingGetResponse = {
  url: string;
  expiresAt: string;
};

/** `CallHangUp` — path parameters. */
export type CallHangUpPathVars = CallGetPathVars;

/** `CallHangUp` — response `data`. */
export type CallHangUpResponse = {
  callSid: string;
  channel: "phone" | "web";
  relay: "acknowledged" | "not_acknowledged";
  phoneLeg: "completed" | "already_ended" | "failed" | "not_applicable";
};

/** `CallListenCreate` — path parameters. */
export type CallListenCreatePathVars = CallGetPathVars;

/** `CallListenCreate` — response `data`. */
export type CallListenCreateResponse = {
  token: string;
  listenId: string;
  websocketPath: string;
  expiresInSeconds: number;
  expiresAt: string;
};

/** `CallLiveList` — response `data`. */
export type CallLiveListResponse = {
  callSid: string;
  conversationId: string | null;
  deploymentId: string;
  channel: "phone" | "web";
  startedAt: string;
}[];

/** `ChannelSetupGet` — query parameters. */
export type ChannelSetupGetParams = {
  type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
};

/** `ChannelSetupGet` — response `data`. */
export type ChannelSetupGetResponse = {
  type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  ready: boolean;
  steps: {
    step: number;
    name: string;
    label: string;
    status: "completed" | "action_needed" | "pending" | "error";
    description: string;
    resource?: {
      id: string;
      name: string;
    } | undefined;
    action?: {
      method: string;
      endpoint: string;
      hint?: string | undefined;
    } | undefined;
    error?: string | undefined;
  }[];
};

/** `ChannelSetupAutoProvision` — request body. */
export type ChannelSetupAutoProvisionBody = {
  type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  region?: "us1" | "ie1" | undefined;
};

/** `ChannelSetupAutoProvision` — response `data`. */
export type ChannelSetupAutoProvisionResponse = {
  type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  ready: boolean;
  steps: {
    step: number;
    name: string;
    label: string;
    status: "completed" | "action_needed" | "pending" | "error";
    description: string;
    resource?: {
      id: string;
      name: string;
    } | undefined;
    action?: {
      method: string;
      endpoint: string;
      hint?: string | undefined;
    } | undefined;
    error?: string | undefined;
  }[];
  connectionId: string | null;
};

/** `ChannelConnectionList` — response `data`. */
export type ChannelConnectionListResponse = {
  id: string;
  name: string;
  description: string | null;
  accountSid: string;
  region: "us1" | "ie1" | null;
  status: "CONNECTED" | "EXPIRING_SOON" | "NEEDS_REAUTH" | "DISCONNECTED";
  createdAt: string;
  updatedAt: string;
}[];

/** `ChannelConnectionCreate` — request body. */
export type ChannelConnectionCreateBody = {
  region?: "us1" | "ie1" | undefined;
};

/** `ChannelConnectionCreate` — response `data`. */
export type ChannelConnectionCreateResponse = {
  id: string;
  name: string;
  description: string | null;
  accountSid: string;
  region: "us1" | "ie1" | null;
  status: "CONNECTED" | "EXPIRING_SOON" | "NEEDS_REAUTH" | "DISCONNECTED";
  createdAt: string;
  updatedAt: string;
};

/** `ChannelConnectionGet` — path parameters. */
export type ChannelConnectionGetPathVars = {
  connectionId: string;
};

/** `ChannelConnectionGet` — response `data`. */
export type ChannelConnectionGetResponse = ChannelConnectionCreateResponse;

/** `ChannelPhoneNumberSearchAvailable` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.sms` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.mms` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.voice` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type ChannelPhoneNumberSearchAvailableParams = {
  country: string;
  areaCode?: string | undefined;
  type?: "mobile" | "local" | undefined;
  limit?: number | undefined;
  sms?: boolean | undefined;
  mms?: boolean | undefined;
  voice?: boolean | undefined;
};

/** `ChannelPhoneNumberSearchAvailable` — response `data`. */
export type ChannelPhoneNumberSearchAvailableResponse = {
  phoneNumber: string;
  friendlyName: string;
  price: string | null;
  currency: string | null;
}[];

/** `ChannelPhoneNumberBuy` — request body. */
export type ChannelPhoneNumberBuyBody = {
  phoneNumber: string;
  country: string;
  price?: string | undefined;
  connectionId?: string | undefined;
};

/** `ChannelPhoneNumberBuy` — response `data`. */
export type ChannelPhoneNumberBuyResponse = {
  id: string;
  number: string;
  friendlyName: string | null;
  countryCode: string;
  price: string | null;
  sid: string;
  region: string;
  createdAt: string;
};

/** `ChannelPhoneNumberList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type ChannelPhoneNumberListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  search?: string | undefined;
};

/** `ChannelPhoneNumberList` — response `data`. */
export type ChannelPhoneNumberListResponse = {
  id: string;
  number: string;
  friendlyName: string | null;
  countryCode: string;
  price: string | null;
  sid: string;
  region: string;
  createdAt: string;
}[];

/** `ChannelPhoneNumberList` — one element of the page. */
export type ChannelPhoneNumberListItem = ChannelPhoneNumberBuyResponse;

/** `ChannelPhoneNumberGet` — path parameters. */
export type ChannelPhoneNumberGetPathVars = {
  phoneNumberId: string;
};

/** `ChannelPhoneNumberGet` — response `data`. */
export type ChannelPhoneNumberGetResponse = ChannelPhoneNumberBuyResponse;

/** `ChannelWhatsappSenderList` — response `data`. */
export type ChannelWhatsappSenderListResponse = {
  id: string;
  senderId: string;
  name: string;
  wabaId: string;
  phoneNumberId: string;
  apiKeyConnectionId: string;
  phoneNumber?: {
    id: string;
    number: string;
    friendlyName: string | null;
    current_price: string | null;
    startingPeriod: string;
    countryCode: string;
    sid: string;
    createdAt: string;
    updatedAt: string;
    apiKeyConnectionId: string | null;
    currentOrganizationId: string | null;
    region: string;
    status: "ACTIVE" | "PENDING_RELEASE" | "RELEASING" | "RELEASED" | "DELETED";
    releasedAt: string | null;
    releasedBy: string | null;
  } | undefined;
  status?: "OFFLINE" | "ONLINE" | undefined;
  offline_reasons?: {
    code: string;
    message: string;
    more_info: string;
  }[] | undefined;
  webhookState?: "set" | "missing" | "elsewhere" | undefined;
}[];

/** `ChannelWhatsappSenderCreate` — request body. */
export type ChannelWhatsappSenderCreateBody = {
  connectionId: string;
  phoneNumberId: string;
  senderName: string;
  wabaId?: string | undefined;
};

/** `ChannelWhatsappSenderCreate` — response `data`. */
export type ChannelWhatsappSenderCreateResponse = {
  id: string;
  senderId: string;
  name: string;
  wabaId: string;
  phoneNumberId: string;
  phoneNumber?: {
    id: string;
    number: string;
    friendlyName: string | null;
    countryCode: string;
  } | undefined;
  webhook?: {
    status: "refused" | "not_sent" | "unconfirmed";
    message: string;
  } | undefined;
};

/** `ChannelWhatsappSenderGet` — path parameters. */
export type ChannelWhatsappSenderGetPathVars = {
  senderId: string;
};

/** `ChannelWhatsappSenderGet` — response `data`. */
export type ChannelWhatsappSenderGetResponse = {
  id: string;
  senderId: string;
  name: string;
  wabaId: string;
  phoneNumberId: string;
  apiKeyConnectionId: string;
  phoneNumber?: {
    id: string;
    number: string;
    friendlyName: string | null;
    current_price: string | null;
    startingPeriod: string;
    countryCode: string;
    sid: string;
    createdAt: string;
    updatedAt: string;
    apiKeyConnectionId: string | null;
    currentOrganizationId: string | null;
    region: string;
    status: "ACTIVE" | "PENDING_RELEASE" | "RELEASING" | "RELEASED" | "DELETED";
    releasedAt: string | null;
    releasedBy: string | null;
  } | undefined;
  status?: "OFFLINE" | "ONLINE" | undefined;
  offline_reasons?: {
    code: string;
    message: string;
    more_info: string;
  }[] | undefined;
  webhookState?: "set" | "missing" | "elsewhere" | undefined;
};

/** `ChannelWhatsappTemplateList` — query parameters.
 *
 * Narrower than the contract's inference at `$.connectionId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type ChannelWhatsappTemplateListParams = {
  connectionId?: string | undefined;
};

/** `ChannelWhatsappTemplateList` — response `data`. */
export type ChannelWhatsappTemplateListResponse = {
  id: string;
  friendly_name: string | null;
  language: string;
  types: { [key: string]: unknown };
  created_at?: string | undefined;
  updated_at?: string | undefined;
}[];

/** `ChannelWhatsappTemplateCreate` — request body. */
export type ChannelWhatsappTemplateCreateBody = {
  connectionId: string;
  friendlyName: string;
  language: string;
  types: {
    "twilio/text"?: {
      body: string;
    } | undefined;
    "twilio/media"?: {
      body: string;
      media: string[];
    } | undefined;
    "twilio/quick-reply"?: {
      body: string;
      actions: {
        title: string;
        id?: string | undefined;
        type?: "QUICK_REPLY" | undefined;
      }[];
    } | undefined;
    "twilio/call-to-action"?: {
      body: string;
      actions: {
        title: string;
        type: "URL" | "PHONE_NUMBER";
        url?: string | undefined;
        phone?: string | undefined;
      }[];
    } | undefined;
    "twilio/card"?: {
      title: string;
      subtitle?: string | undefined;
      media?: string[] | undefined;
      actions?: ({
        title: string;
        id?: string | undefined;
        type?: "QUICK_REPLY" | undefined;
      } | {
        title: string;
        type: "URL" | "PHONE_NUMBER";
        url?: string | undefined;
        phone?: string | undefined;
      })[] | undefined;
    } | undefined;
    "twilio/carousel"?: {
      body: string;
      cards: {
        title?: string | undefined;
        body: string;
        media: string;
        actions: {
          title: string;
          type: "QUICK_REPLY" | "URL" | "PHONE_NUMBER";
          id?: string | undefined;
          url?: string | undefined;
          phone?: string | undefined;
        }[];
      }[];
    } | undefined;
  };
  variables?: { [key: string]: string } | undefined;
};

/** `ChannelWhatsappTemplateCreate` — response `data`. */
export type ChannelWhatsappTemplateCreateResponse = {
  id: string;
  friendly_name: string;
  language: string;
  types: { [key: string]: unknown };
  created_at?: string | undefined;
  updated_at?: string | undefined;
};

/** `ChannelWhatsappTemplateApprovalList` — query parameters.
 *
 * Narrower than the contract's inference at `$.connectionId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type ChannelWhatsappTemplateApprovalListParams = {
  connectionId?: string | undefined;
};

/** `ChannelWhatsappTemplateApprovalList` — response `data`. */
export type ChannelWhatsappTemplateApprovalListResponse = {
  sid: string;
  approvalRequests: { [key: string]: unknown };
}[];

/** `ChannelWhatsappTemplateApprovalSubmit` — request body. */
export type ChannelWhatsappTemplateApprovalSubmitBody = {
  connectionId: string;
  templateId: string;
  name: string;
  category: "UTILITY" | "MARKETING" | "AUTHENTICATION";
};

/** `ChannelWhatsappTemplateApprovalSubmit` — response `data`. */
export type ChannelWhatsappTemplateApprovalSubmitResponse = {
  sid: string;
  status: string;
  alreadySubmitted: boolean;
};

/** `ChannelWhatsappTemplateTestSend` — path parameters. */
export type ChannelWhatsappTemplateTestSendPathVars = {
  templateId: string;
};

/** `ChannelWhatsappTemplateTestSend` — request body. */
export type ChannelWhatsappTemplateTestSendBody = {
  connectionId: string;
  to: string;
  variables?: { [key: string]: string } | undefined;
};

/** `ChannelWhatsappTemplateTestSend` — response `data`. */
export type ChannelWhatsappTemplateTestSendResponse = {
  messageSid: string;
  status: string;
  to: string;
  from: string;
  sentAt: string;
};

/** `ChannelWhatsappTemplateTestSendStatus` — path parameters. */
export type ChannelWhatsappTemplateTestSendStatusPathVars = {
  messageSid: string;
};

/** `ChannelWhatsappTemplateTestSendStatus` — query parameters. */
export type ChannelWhatsappTemplateTestSendStatusParams = {
  connectionId: string;
};

/** `ChannelWhatsappTemplateTestSendStatus` — response `data`. */
export type ChannelWhatsappTemplateTestSendStatusResponse = {
  messageSid: string;
  status: string;
  errorCode?: number | undefined;
  errorMessage?: string | undefined;
};

/** `ChannelWhatsappTemplateGet` — path parameters. */
export type ChannelWhatsappTemplateGetPathVars = ChannelWhatsappTemplateTestSendPathVars;

/** `ChannelWhatsappTemplateGet` — response `data`. */
export type ChannelWhatsappTemplateGetResponse = {
  id: string;
  friendly_name: string | null;
  language: string;
  types: { [key: string]: unknown };
  created_at?: string | undefined;
  updated_at?: string | undefined;
  variables?: { [key: string]: string } | undefined;
};

/** `ChannelWhatsappTemplateDelete` — path parameters. */
export type ChannelWhatsappTemplateDeletePathVars = ChannelWhatsappTemplateTestSendPathVars;

/** `ChannelWhatsappTemplateDelete` — response `data`. */
export type ChannelWhatsappTemplateDeleteResponse = {
  deleted: true;
};

/** `ChatSendMessageStream` — path parameters. */
export type ChatSendMessageStreamPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `ChatSendMessageStream` — request body. */
export type ChatSendMessageStreamBody = {
  content?: string | undefined;
  messages?: {
    id?: string | undefined;
    role: string;
    parts?: {
      type: string;
      text?: string | undefined;
    }[] | undefined;
  }[] | undefined;
  id?: string | undefined;
  trigger?: string | undefined;
  messageId?: string | undefined;
  knowledgeIds?: string[] | undefined;
  images?: string[] | undefined;
  metadata?: { [key: string]: string } | undefined;
  visitor?: {
    customerId?: string | undefined;
    customerName?: string | undefined;
    customerEmail?: string | undefined;
  } | undefined;
};

/** `ChatResumeStream` — path parameters. */
export type ChatResumeStreamPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `ChatStopTurn` — path parameters. */
export type ChatStopTurnPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `ChatStopTurn` — request body. */
export type ChatStopTurnBody = {
  turnId?: string | undefined;
};

/** `ChatStopTurn` — response `data`. */
export type ChatStopTurnResponse = {
  accepted: boolean;
  turnId: string | null;
};

/** `ChatTurnStatus` — path parameters. */
export type ChatTurnStatusPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `ChatTurnStatus` — response `data`. */
export type ChatTurnStatusResponse = {
  turnId: string | null;
  running: boolean;
  outcome: "completed" | "failed" | "stopped" | null;
  lastEventId: string | null;
  frameCount: number;
};

/** `ChatHistoryList` — path parameters. */
export type ChatHistoryListPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `ChatHistoryList` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type ChatHistoryListParams = {
  before?: string | undefined;
  limit?: number | undefined;
};

/** `ChatHistoryList` — response `data`. */
export type ChatHistoryListResponse = {
  messages: {
    id: string;
    role: "user" | "assistant";
    text: string;
    parts: ({
      type: "text";
      text: string;
    } | {
      type: "file";
      url: string;
      mediaType: string;
      filename?: string | undefined;
      providerMetadata?: { [key: string]: { [key: string]: unknown } } | undefined;
    } | {
      type: "data-nexus-html-template";
      id: string;
      data: {
        messageId: string;
        html: string;
        text: string;
      };
    } | {
      type: "data-nexus-code-block";
      id: string;
      data: {
        messageId: string;
        blocks: unknown[];
      };
    } | {
      type: "data-nexus-error";
      data: {
        code: string;
        message: string;
        category?: string | undefined;
        action?: string | undefined;
        retryAfterMs?: number | undefined;
        correlationId?: string | undefined;
        docUrl?: string | undefined;
      };
    })[];
    createdAt: string;
  }[];
  hasMore: boolean;
};

/** `ChatUploadAttachments` — path parameters. */
export type ChatUploadAttachmentsPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `ChatUploadAttachments` — response `data`. */
export type ChatUploadAttachmentsResponse = {
  attachments: ({
    id: string;
    name: string;
    status: "DONE";
  } | {
    name: string;
    status: "ERROR";
    error: {
      message: string;
      code: string;
    };
  })[];
  summary: {
    total: number;
    succeeded: number;
    failed: number;
  };
};

/** `ClaudeCodeSkillExists` — response `data`. */
export type ClaudeCodeSkillExistsResponse = {
  hasSkills: boolean;
};

/** `CloudImportListProviders` — response `data`. */
export type CloudImportListProvidersResponse = {
  providers: {
    provider: "GOOGLE_DRIVE" | "SHAREPOINT" | "NOTION";
    slug: "google-drive" | "sharepoint" | "notion";
    supportsFolders: boolean;
    supportsSearch: boolean;
    supportsSync: boolean;
    supportsRefreshToken: boolean;
  }[];
};

/** `CloudImportBrowse` — path parameters. */
export type CloudImportBrowsePathVars = {
  provider: string;
};

/** `CloudImportBrowse` — query parameters. */
export type CloudImportBrowseParams = {
  connectionId: string;
  folderId: string;
  siteId?: string | undefined;
  pageToken?: string | undefined;
};

/** `CloudImportBrowse` — response `data`. */
export type CloudImportBrowseResponse = {
  items: {
    id: string;
    name: string;
    mimeType?: string | undefined;
    isFolder: boolean;
    size?: number | undefined;
    modifiedTime?: string | undefined;
    createdTime?: string | undefined;
    parentId?: string | undefined;
    webUrl?: string | undefined;
    providerMetadata?: { [key: string]: unknown } | undefined;
  }[];
  nextPageToken?: string | undefined;
  incompleteSearch?: boolean | undefined;
};

/** `CloudImportSearch` — path parameters. */
export type CloudImportSearchPathVars = CloudImportBrowsePathVars;

/** `CloudImportSearch` — query parameters. */
export type CloudImportSearchParams = {
  connectionId: string;
  query: string;
  folderId?: string | undefined;
  siteId?: string | undefined;
  pageToken?: string | undefined;
};

/** `CloudImportSearch` — response `data`. */
export type CloudImportSearchResponse = CloudImportBrowseResponse;

/** `CloudImportItems` — path parameters. */
export type CloudImportItemsPathVars = CloudImportBrowsePathVars;

/** `CloudImportItems` — request body. */
export type CloudImportItemsBody = {
  connectionId: string;
  itemIds: string[];
  parentId?: string | undefined;
  siteId?: string | undefined;
};

/** `CloudImportItems` — response `data`. */
export type CloudImportItemsResponse = {
  importedCount: number;
  documents: {
    id: string;
    name: string;
    status: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING";
  }[];
};

/** `ConversationList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.ticketStatusIn` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.lastMessageBefore` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.lastMessageAfter` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.lastMessageTypeIn` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type ConversationListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  status?: "OPEN" | "RUNNING" | "ARCHIVED" | undefined;
  ticketStatus?: "SUBMITTED" | "IN_PROGRESS" | "WAITING_ON_CUSTOMER" | "RESOLVED" | undefined;
  ticketStatusIn?: ("SUBMITTED" | "IN_PROGRESS" | "WAITING_ON_CUSTOMER" | "RESOLVED")[] | undefined;
  ticketStatusNot?: "SUBMITTED" | "IN_PROGRESS" | "WAITING_ON_CUSTOMER" | "RESOLVED" | undefined;
  responseHandling?: "AUTO" | "ON_APPROVAL" | "MANUAL" | undefined;
  deploymentId?: string | undefined;
  assignedTo?: "me" | "none" | undefined;
  search?: string | undefined;
  lastMessageBefore?: string | undefined;
  lastMessageAfter?: string | undefined;
  lastMessageTypeIn?: ("USER" | "AGENT" | "SYSTEM")[] | undefined;
  commentContains?: string | undefined;
  commentNotContains?: string | undefined;
};

/** `ConversationList` — response `data`. */
export type ConversationListResponse = {
  id: string;
  nanoId: string | null;
  topic: string | null;
  status: "OPEN" | "RUNNING" | "ARCHIVED" | "DELETED";
  ticketStatus: "SUBMITTED" | "IN_PROGRESS" | "WAITING_ON_CUSTOMER" | "RESOLVED";
  responseHandling: "AUTO" | "ON_APPROVAL" | "MANUAL";
  deploymentId: string | null;
  assignedUserIds: string[];
  unread: boolean;
  lastMessageId: string | null;
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
  lastMessageUpdatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}[];

/** `ConversationList` — one element of the page. */
export type ConversationListItem = {
  id: string;
  nanoId: string | null;
  topic: string | null;
  status: "OPEN" | "RUNNING" | "ARCHIVED" | "DELETED";
  ticketStatus: "SUBMITTED" | "IN_PROGRESS" | "WAITING_ON_CUSTOMER" | "RESOLVED";
  responseHandling: "AUTO" | "ON_APPROVAL" | "MANUAL";
  deploymentId: string | null;
  assignedUserIds: string[];
  unread: boolean;
  lastMessageId: string | null;
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
  lastMessageUpdatedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** `ConversationSearch` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type ConversationSearchParams = {
  query: string;
  deploymentId?: string | undefined;
  limit?: number | undefined;
};

/** `ConversationSearch` — response `data`. */
export type ConversationSearchResponse = ConversationListResponse;

/** `ConversationGet` — path parameters. */
export type ConversationGetPathVars = {
  conversationId: string;
};

/** `ConversationGet` — query parameters. */
export type ConversationGetParams = {
  satisfaction?: "latest" | "all" | "summary" | undefined;
};

/** `ConversationGet` — response `data`. */
export type ConversationGetResponse = {
  id: string;
  nanoId: string | null;
  topic: string | null;
  status: "OPEN" | "RUNNING" | "ARCHIVED" | "DELETED";
  ticketStatus: "SUBMITTED" | "IN_PROGRESS" | "WAITING_ON_CUSTOMER" | "RESOLVED";
  responseHandling: "AUTO" | "ON_APPROVAL" | "MANUAL";
  deploymentId: string | null;
  assignedUserIds: string[];
  unread: boolean;
  lastMessageId: string | null;
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
  lastMessageUpdatedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deploymentName: string | null;
  channelType: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API" | null;
  memberCount: number;
  contact?: {
    identifier: string;
    service: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API" | null;
    displayName: string | null;
    primaryPhone: string | null;
    primaryEmail: string | null;
    externalUserId: string | null;
  } | null | undefined;
  metadata: { [key: string]: unknown } | null;
  satisfaction?: {
    latest: {
      id: string;
      framework: "LEGACY_5_STAR" | "THUMBS" | "NPS" | "CSAT" | "AI_PASSIVE" | "CUSTOM";
      source: "CUSTOMER_PROMPTED" | "AI_PASSIVE" | "LEGACY";
      rawScore: number;
      score: number;
      reasoning: string | null;
      comment: string | null;
      createdAt: string;
    } | null;
    all?: {
      id: string;
      framework: "LEGACY_5_STAR" | "THUMBS" | "NPS" | "CSAT" | "AI_PASSIVE" | "CUSTOM";
      source: "CUSTOMER_PROMPTED" | "AI_PASSIVE" | "LEGACY";
      rawScore: number;
      score: number;
      reasoning: string | null;
      comment: string | null;
      createdAt: string;
    }[] | undefined;
    totalCount?: number | undefined;
    truncated?: boolean | undefined;
  } | undefined;
};

/** `ConversationListMessages` — path parameters. */
export type ConversationListMessagesPathVars = ConversationGetPathVars;

/** `ConversationListMessages` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.visibleOnly` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type ConversationListMessagesParams = {
  limit?: number | undefined;
  before?: string | undefined;
  visibleOnly?: boolean | "0" | "1" | "true" | "false" | undefined;
};

/** `ConversationListMessages` — response `data`. */
export type ConversationListMessagesResponse = {
  messages: {
    id: string;
    role: "USER" | "AGENT" | "SYSTEM";
    senderType: "CUSTOMER" | "AI_AGENT" | "HUMAN_AGENT" | "SYSTEM";
    type: "USER_MESSAGE" | "REPLY" | "TOOL_CALL" | "TOOL_RESULT" | "SYSTEM" | "INTERNAL";
    customerVisible: boolean;
    author: {
      userId: string | null;
      agentId: string | null;
      name: string | null;
    };
    sender: {
      identifier: string | null;
      displayName: string | null;
    } | null;
    tool: {
      callId: string | null;
      name: string | null;
      toolType: "TASK" | "INTERNAL_TOOL" | "COLLECTION" | "EXTERNAL_TOOL" | "FLOW" | "WORKFLOW" | "IMAGE_GENERATION" | "WHATSAPP" | "PIPEDREAM" | "PLUGIN" | "END_CONVERSATION" | "DOCUMENT_TEMPLATE" | "MEMORY" | null;
      calls: {
        id: string | null;
        name: string | null;
      }[] | null;
    } | null;
    content: string | null;
    status: "PROCESSED" | "IN_PROGRESS" | "RUNNING_TOOL" | "RUNNING_TASK" | "CANCELLED" | "WAITING_VALIDATION" | "INVALIDATED" | "FAILED" | null;
    createdAt: string;
    files: {
      id: string;
      name: string | null;
      url: string | null;
      contentType: string | null;
    }[];
    images?: string[] | undefined;
    toolCalls?: {
      id: string | null;
      name: string | null;
      arguments: string | null;
    }[] | undefined;
  }[];
  hasMore: boolean;
  nextBefore: string | null;
};

/** `ConversationListComments` — path parameters. */
export type ConversationListCommentsPathVars = ConversationGetPathVars;

/** `ConversationListComments` — response `data`. */
export type ConversationListCommentsResponse = {
  comments: {
    id: string;
    content: string;
    authorId: string | null;
    authorName: string | null;
    createdAt: string;
  }[];
};

/** `ConversationGetAssignedUsers` — path parameters. */
export type ConversationGetAssignedUsersPathVars = ConversationGetPathVars;

/** `ConversationGetAssignedUsers` — response `data`. */
export type ConversationGetAssignedUsersResponse = {
  userIds: string[];
  responseHandling: "AUTO" | "ON_APPROVAL" | "MANUAL";
};

/** `ConversationUpdateStatuses` — path parameters. */
export type ConversationUpdateStatusesPathVars = ConversationGetPathVars;

/** `ConversationUpdateStatuses` — request body. */
export type ConversationUpdateStatusesBody = {
  status?: "OPEN" | "RUNNING" | "ARCHIVED" | undefined;
  ticketStatus?: "SUBMITTED" | "IN_PROGRESS" | "WAITING_ON_CUSTOMER" | "RESOLVED" | undefined;
  responseHandling?: "AUTO" | "ON_APPROVAL" | "MANUAL" | undefined;
};

/** `ConversationUpdateStatuses` — response `data`. */
export type ConversationUpdateStatusesResponse = ConversationGetResponse;

/** `ConversationUpdateTopic` — path parameters. */
export type ConversationUpdateTopicPathVars = ConversationGetPathVars;

/** `ConversationUpdateTopic` — request body. */
export type ConversationUpdateTopicBody = {
  topic: string;
};

/** `ConversationUpdateTopic` — response `data`. */
export type ConversationUpdateTopicResponse = ConversationGetResponse;

/** `ConversationGetMetadata` — path parameters. */
export type ConversationGetMetadataPathVars = ConversationGetPathVars;

/** `ConversationGetMetadata` — response `data`. */
export type ConversationGetMetadataResponse = {
  metadata: { [key: string]: unknown };
};

/** `ConversationUpdateMetadata` — path parameters. */
export type ConversationUpdateMetadataPathVars = ConversationGetPathVars;

/** `ConversationUpdateMetadata` — request body. */
export type ConversationUpdateMetadataBody = {
  metadata: { [key: string]: unknown };
};

/** `ConversationUpdateMetadata` — response `data`. */
export type ConversationUpdateMetadataResponse = ConversationGetResponse;

/** `ConversationSetAssignedUsers` — path parameters. */
export type ConversationSetAssignedUsersPathVars = ConversationGetPathVars;

/** `ConversationSetAssignedUsers` — request body. */
export type ConversationSetAssignedUsersBody = {
  userIds: string[];
};

/** `ConversationSetAssignedUsers` — response `data`. */
export type ConversationSetAssignedUsersResponse = ConversationGetResponse;

/** `ConversationAddComment` — path parameters. */
export type ConversationAddCommentPathVars = ConversationGetPathVars;

/** `ConversationAddComment` — request body. */
export type ConversationAddCommentBody = {
  content: string;
};

/** `ConversationAddComment` — response `data`. */
export type ConversationAddCommentResponse = {
  id: string;
  content: string;
  authorId: string | null;
  authorName: string | null;
  createdAt: string;
};

/** `ConversationSendAgentMessage` — path parameters. */
export type ConversationSendAgentMessagePathVars = ConversationGetPathVars;

/** `ConversationSendAgentMessage` — request body. */
export type ConversationSendAgentMessageBody = {
  content: string;
};

/** `ConversationSendAgentMessage` — response `data`. */
export type ConversationSendAgentMessageResponse = {
  success: true;
  messageId: string;
};

/** `ConversationSendWhatsappTemplate` — path parameters. */
export type ConversationSendWhatsappTemplatePathVars = ConversationGetPathVars;

/** `ConversationSendWhatsappTemplate` — request body. */
export type ConversationSendWhatsappTemplateBody = {
  template: {
    id: string;
    language: string;
    types: { [key: string]: unknown };
  };
  templateData?: { [key: string]: string } | undefined;
};

/** `ConversationSendWhatsappTemplate` — response `data`. */
export type ConversationSendWhatsappTemplateResponse = {
  success: boolean;
  messageId: string;
  status?: string | undefined;
};

/** `ConversationMarkAsRead` — path parameters. */
export type ConversationMarkAsReadPathVars = ConversationGetPathVars;

/** `ConversationMarkAsRead` — response `data`. */
export type ConversationMarkAsReadResponse = {
  success: boolean;
};

/** `ConversationClose` — path parameters. */
export type ConversationClosePathVars = ConversationGetPathVars;

/** `ConversationClose` — response `data`. */
export type ConversationCloseResponse = {
  id: string;
  deleted: boolean;
};

/** `CredentialList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.toolId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type CredentialListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  source?: "oauth_connection" | "api_key_connection" | "tool_credential" | undefined;
  service?: string | undefined;
  status?: "CONNECTED" | "EXPIRING_SOON" | "NEEDS_REAUTH" | "DISCONNECTED" | undefined;
  search?: string | undefined;
  toolId?: string | undefined;
  sortBy?: "name" | "service" | "status" | "createdAt" | undefined;
  sortOrder?: "asc" | "desc" | undefined;
};

/** `CredentialList` — response `data`. */
export type CredentialListResponse = {
  id: string;
  source: "oauth_connection" | "api_key_connection" | "tool_credential";
  service: string;
  name: string | null;
  description: string | null;
  accountIdentifier: string | null;
  status: "CONNECTED" | "EXPIRING_SOON" | "NEEDS_REAUTH" | "DISCONNECTED";
  failureReason: string | null;
  sharing: "SHARED" | "PERSONAL";
  createdAt: string;
  updatedAt: string | null;
  lastUsedAt: string | null;
  linkedDeployments: {
    id: string;
    name: string;
    type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  }[];
  createdBy: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
  serviceImageUrl?: string | null | undefined;
  toolId?: string | null | undefined;
  oauthConnectionId?: string | null | undefined;
  appSlug?: string | null | undefined;
}[];

/** `CredentialList` — one element of the page. */
export type CredentialListItem = {
  id: string;
  source: "oauth_connection" | "api_key_connection" | "tool_credential";
  service: string;
  name: string | null;
  description: string | null;
  accountIdentifier: string | null;
  status: "CONNECTED" | "EXPIRING_SOON" | "NEEDS_REAUTH" | "DISCONNECTED";
  failureReason: string | null;
  sharing: "SHARED" | "PERSONAL";
  createdAt: string;
  updatedAt: string | null;
  lastUsedAt: string | null;
  linkedDeployments: {
    id: string;
    name: string;
    type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  }[];
  createdBy: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
  serviceImageUrl?: string | null | undefined;
  toolId?: string | null | undefined;
  oauthConnectionId?: string | null | undefined;
  appSlug?: string | null | undefined;
};

/** `CredentialConnect` — request body. */
export type CredentialConnectBody = {
  authType: "oauth";
  service: string;
} | {
  authType: "api_key";
  toolId: string;
  apiKey: string;
  name?: string | undefined;
};

/** `CredentialConnect` — response `data`. */
export type CredentialConnectResponse = {
  authType: "oauth";
  authorizationUrl: string;
  handshakeId: string;
  expiresAt: string;
} | {
  authType: "api_key";
  credentialId: string | null;
  toolCredentialId: string;
  name: string | null;
  type: "oauth" | "user_oauth" | "service_http" | "user_http" | "none" | "pipedream";
  status: "PENDING" | "ACTIVE" | "INACTIVE" | "NEEDS_REAUTH";
  createdAt: string;
};

/** `CredentialConnectStatus` — path parameters. */
export type CredentialConnectStatusPathVars = {
  handshakeId: string;
};

/** `CredentialConnectStatus` — response `data`. */
export type CredentialConnectStatusResponse = {
  status: "PENDING" | "COMPLETED" | "FAILED" | "EXPIRED";
  connectionId: string | null;
  errorMessage: string | null;
  errorCode: "ORG_HAS_NO_MEMBERS" | "PIPEDREAM_TOOL_NOT_IN_MARKETPLACE" | "PIPEDREAM_INVALID_ACCOUNT" | null;
  expiresAt: string | null;
};

/** `CredentialGet` — path parameters. */
export type CredentialGetPathVars = {
  credentialId: string;
};

/** `CredentialGet` — response `data`. */
export type CredentialGetResponse = CredentialListItem;

/** `CredentialUpdate` — path parameters. */
export type CredentialUpdatePathVars = CredentialGetPathVars;

/** `CredentialUpdate` — request body. */
export type CredentialUpdateBody = {
  name?: string | undefined;
  description?: string | null | undefined;
};

/** `CredentialUpdate` — response `data`. */
export type CredentialUpdateResponse = CredentialListItem;

/** `CredentialDelete` — path parameters. */
export type CredentialDeletePathVars = CredentialGetPathVars;

/** `CredentialDelete` — response `data`. */
export type CredentialDeleteResponse = {
  deleted: true;
  providerAccess: {
    status: "revoked";
  } | {
    status: "kept";
    reason: "account-connected-elsewhere" | "account-unidentified" | "provider-offers-no-revocation" | "no-usable-token" | "provider-not-offered";
    message: string;
    manageAccessUrl: string;
  } | null;
};

/** `CueTranscriptsListConversations` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.startDate` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.endDate` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type CueTranscriptsListConversationsParams = {
  page?: number | undefined;
  limit?: number | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
};

/** `CueTranscriptsListConversations` — response `data`. */
export type CueTranscriptsListConversationsResponse = {
  id: string;
  organizationId: string;
  title: string | null;
  modelId: string | null;
  agentSessionId: string | null;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}[];

/** `CueTranscriptsListConversations` — one element of the page. */
export type CueTranscriptsListConversationsItem = {
  id: string;
  organizationId: string;
  title: string | null;
  modelId: string | null;
  agentSessionId: string | null;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
};

/** `CueTranscriptsGetTranscript` — path parameters. */
export type CueTranscriptsGetTranscriptPathVars = {
  conversationId: string;
};

/** `CueTranscriptsGetTranscript` — response `data`. */
export type CueTranscriptsGetTranscriptResponse = {
  schemaVersion: "cue.transcript/v1";
  exportedAt: string;
  conversation: {
    id: string;
    organizationId: string;
    title: string | null;
    modelId: string | null;
    agentSessionId: string | null;
    createdAt: string;
    updatedAt: string;
  };
  tokenUsage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    totalCost: number;
  };
  counts: {
    mainThreadMessages: number;
    agentThreads: number;
    agentThreadMessages: number;
  };
  mainThread: {
    id: string;
    type: "SYSTEM" | "HUMAN" | "AI" | "FUNCTION" | "TOOL";
    content: unknown;
    toolCalls: unknown[];
    toolCallId: string | null;
    reasoning: string | null;
    reasoningDurationMs: number | null;
    reasoningLevel: string | null;
    model: string | null;
    provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ" | null;
    agentName: string | null;
    parentToolUseId: string | null;
    logEntryId: string | null;
    logEntryMs: number | null;
    logEntrySeq: number | null;
    createdAt: string;
    inputFileIds: string[];
  }[];
  agentThreads: {
    parentToolUseId: string;
    agentNames: string[];
    messages: {
      id: string;
      type: "SYSTEM" | "HUMAN" | "AI" | "FUNCTION" | "TOOL";
      content: unknown;
      toolCalls: unknown[];
      toolCallId: string | null;
      reasoning: string | null;
      reasoningDurationMs: number | null;
      reasoningLevel: string | null;
      model: string | null;
      provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ" | null;
      agentName: string | null;
      parentToolUseId: string | null;
      logEntryId: string | null;
      logEntryMs: number | null;
      logEntrySeq: number | null;
      createdAt: string;
      inputFileIds: string[];
    }[];
  }[];
};

/** `CueTranscriptsExport` — query parameters.
 *
 * Narrower than the contract's inference at `$.startDate` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.endDate` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type CueTranscriptsExportParams = {
  startDate?: string | undefined;
  endDate?: string | undefined;
  format?: "ndjson" | "json" | undefined;
  limit?: number | undefined;
};

/** `CustomModelList` — response `data`. */
export type CustomModelListResponse = {
  id: string;
  displayName: string;
  modelName: string;
  baseUrl: string;
  protocol: "openai" | "anthropic" | "google";
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}[];

/** `CustomModelCreate` — request body. */
export type CustomModelCreateBody = {
  displayName: string;
  modelName: string;
  baseUrl: string;
  protocol?: "openai" | undefined;
  apiKey: string;
  enabled?: boolean | undefined;
};

/** `CustomModelCreate` — response `data`. */
export type CustomModelCreateResponse = {
  id: string;
  displayName: string;
  modelName: string;
  baseUrl: string;
  protocol: "openai" | "anthropic" | "google";
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
};

/** `CustomModelGet` — path parameters. */
export type CustomModelGetPathVars = {
  customModelId: string;
};

/** `CustomModelGet` — response `data`. */
export type CustomModelGetResponse = CustomModelCreateResponse;

/** `CustomModelUpdate` — path parameters. */
export type CustomModelUpdatePathVars = CustomModelGetPathVars;

/** `CustomModelUpdate` — request body. */
export type CustomModelUpdateBody = {
  displayName?: string | undefined;
  modelName?: string | undefined;
  baseUrl?: string | undefined;
  protocol?: "openai" | undefined;
  apiKey?: string | undefined;
  enabled?: boolean | undefined;
};

/** `CustomModelUpdate` — response `data`. */
export type CustomModelUpdateResponse = CustomModelCreateResponse;

/** `CustomModelReferences` — path parameters. */
export type CustomModelReferencesPathVars = CustomModelGetPathVars;

/** `CustomModelReferences` — response `data`. */
export type CustomModelReferencesResponse = {
  agentCount: number;
  aiTaskCount: number;
  agentTaskCount: number;
  total: number;
};

/** `CustomModelReplaceAndDelete` — path parameters. */
export type CustomModelReplaceAndDeletePathVars = CustomModelGetPathVars;

/** `CustomModelReplaceAndDelete` — request body. */
export type CustomModelReplaceAndDeleteBody = {
  replacementModelConfig: {
    modelName: string;
    modelProvider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV";
    reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
    thinkingDisplay?: "summarized" | "omitted" | undefined;
    temperature?: number | undefined;
    customModelId?: string | undefined;
    thinkingLevel?: undefined;
    reasoningEffort?: undefined;
    geminiThinkingLevel?: undefined;
    kimiReasoningEffort?: undefined;
  };
};

/** `CustomModelReplaceAndDelete` — response `data`. */
export type CustomModelReplaceAndDeleteResponse = {
  id: string;
};

/** `CustomModelDelete` — path parameters. */
export type CustomModelDeletePathVars = CustomModelGetPathVars;

/** `CustomModelDelete` — response `data`. */
export type CustomModelDeleteResponse = CustomModelReplaceAndDeleteResponse;

/** `CustomerList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.includeAnonymous` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type CustomerListParams = {
  search?: string | undefined;
  sortBy?: "lastSeenAt" | "totalMessages" | "createdAt" | "displayName" | "totalSessions" | "primaryEmail" | "firstSeenAt" | undefined;
  sortOrder?: "asc" | "desc" | undefined;
  page?: number | undefined;
  limit?: number | undefined;
  channel?: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API" | undefined;
  tag?: string | undefined;
  includeAnonymous?: boolean | undefined;
};

/** `CustomerList` — response `data`. */
export type CustomerListResponse = {
  id: string;
  organizationId: string;
  externalUserId: string | null;
  displayName: string | null;
  primaryEmail: string | null;
  primaryPhone: string | null;
  avatarUrl: string | null;
  tags: string[];
  customFields: { [key: string]: unknown };
  totalSessions: number;
  totalMessages: number;
  firstSeenAt: string;
  lastSeenAt: string;
  createdAt: string;
}[];

/** `CustomerList` — one element of the page. */
export type CustomerListItem = {
  id: string;
  organizationId: string;
  externalUserId: string | null;
  displayName: string | null;
  primaryEmail: string | null;
  primaryPhone: string | null;
  avatarUrl: string | null;
  tags: string[];
  customFields: { [key: string]: unknown };
  totalSessions: number;
  totalMessages: number;
  firstSeenAt: string;
  lastSeenAt: string;
  createdAt: string;
};

/** `CustomerCreate` — request body. */
export type CustomerCreateBody = {
  displayName: string;
  externalUserId?: string | undefined;
  primaryEmail?: string | undefined;
  primaryPhone?: string | undefined;
  tags?: string[] | undefined;
  customFields?: { [key: string]: unknown } | undefined;
};

/** `CustomerCreate` — response `data`. */
export type CustomerCreateResponse = CustomerListItem;

/** `CustomerGet` — path parameters. */
export type CustomerGetPathVars = {
  id: string;
};

/** `CustomerGet` — response `data`. */
export type CustomerGetResponse = {
  id: string;
  organizationId: string;
  externalUserId: string | null;
  displayName: string | null;
  primaryEmail: string | null;
  primaryPhone: string | null;
  avatarUrl: string | null;
  tags: string[];
  customFields: { [key: string]: unknown };
  totalSessions: number;
  totalMessages: number;
  firstSeenAt: string;
  lastSeenAt: string;
  createdAt: string;
  identities: {
    id: string;
    identifier: string;
    service: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
    isPrimary: boolean;
    verifiedAt: string | null;
    createdAt: string;
  }[];
  recentSessions: {
    id: string;
    deploymentId: string | null;
    deploymentName: string | null;
    deploymentType: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API" | null;
    createdAt: string;
    messageCount: number;
    chatNanoId: string | null;
  }[];
};

/** `CustomerUpdate` — path parameters. */
export type CustomerUpdatePathVars = CustomerGetPathVars;

/** `CustomerUpdate` — request body. */
export type CustomerUpdateBody = {
  displayName?: string | undefined;
  externalUserId?: string | null | undefined;
  primaryEmail?: string | null | undefined;
  primaryPhone?: string | null | undefined;
  avatarUrl?: string | null | undefined;
  tags?: string[] | undefined;
  customFields?: { [key: string]: unknown } | undefined;
};

/** `CustomerUpdate` — response `data`. */
export type CustomerUpdateResponse = CustomerListItem;

/** `CustomerAddNote` — path parameters. */
export type CustomerAddNotePathVars = CustomerGetPathVars;

/** `CustomerAddNote` — request body. */
export type CustomerAddNoteBody = {
  content: string;
};

/** `CustomerAddNote` — response `data`. */
export type CustomerAddNoteResponse = {
  id: string;
  content: string;
  userId: string;
  userName: string | null;
  createdAt: string;
};

/** `CustomerDelete` — path parameters. */
export type CustomerDeletePathVars = CustomerGetPathVars;

/** `CustomerDelete` — response `data`. */
export type CustomerDeleteResponse = ChannelWhatsappTemplateDeleteResponse;

/** `CustomerGetByExternalId` — path parameters. */
export type CustomerGetByExternalIdPathVars = {
  externalUserId: string;
};

/** `CustomerGetByExternalId` — response `data`. */
export type CustomerGetByExternalIdResponse = {
  id: string;
  organizationId: string;
  externalUserId: string | null;
  displayName: string | null;
  primaryEmail: string | null;
  primaryPhone: string | null;
  avatarUrl: string | null;
  tags: string[];
  customFields: { [key: string]: unknown };
  totalSessions: number;
  totalMessages: number;
  firstSeenAt: string;
  lastSeenAt: string;
  createdAt: string;
  identities: {
    id: string;
    identifier: string;
    service: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
    isPrimary: boolean;
    verifiedAt: string | null;
    createdAt: string;
  }[];
  recentSessions: {
    id: string;
    deploymentId: string | null;
    deploymentName: string | null;
    deploymentType: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API" | null;
    createdAt: string;
    messageCount: number;
    chatNanoId: string | null;
  }[];
} | null;

/** `DeploymentFolderList` — response `data`. */
export type DeploymentFolderListResponse = {
  folders: {
    id: string;
    name: string;
    iconUrl: string | null;
    parentId: string | null;
    createdAt: string;
    updatedAt: string | null;
  }[];
  assignments: {
    deploymentId: string;
    folderId: string;
  }[];
};

/** `DeploymentFolderCreate` — request body. */
export type DeploymentFolderCreateBody = {
  name: string;
  parentId?: string | undefined;
};

/** `DeploymentFolderCreate` — response `data`. */
export type DeploymentFolderCreateResponse = {
  id: string;
  name: string;
  iconUrl: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string | null;
};

/** `DeploymentFolderUpdate` — path parameters. */
export type DeploymentFolderUpdatePathVars = {
  folderId: string;
};

/** `DeploymentFolderUpdate` — request body. */
export type DeploymentFolderUpdateBody = {
  name?: string | undefined;
  parentId?: string | null | undefined;
};

/** `DeploymentFolderUpdate` — response `data`. */
export type DeploymentFolderUpdateResponse = DeploymentFolderCreateResponse;

/** `DeploymentFolderDelete` — path parameters. */
export type DeploymentFolderDeletePathVars = DeploymentFolderUpdatePathVars;

/** `DeploymentFolderDelete` — response `data`. */
export type DeploymentFolderDeleteResponse = {
  id: string;
  deleted: true;
};

/** `DeploymentFolderAssign` — request body. */
export type DeploymentFolderAssignBody = {
  deploymentId: string;
  folderId: string | null;
};

/** `DeploymentFolderAssign` — response `data`. */
export type DeploymentFolderAssignResponse = {
  deploymentId: string;
  folderId: string | null;
  assigned: boolean;
};

/** `DeploymentFolderUpdateIcon` — path parameters. */
export type DeploymentFolderUpdateIconPathVars = DeploymentFolderUpdatePathVars;

/** `DeploymentFolderUpdateIcon` — response `data`. */
export type DeploymentFolderUpdateIconResponse = FolderUpdateIconResponse;

/** `DeploymentFolderRemoveIcon` — path parameters. */
export type DeploymentFolderRemoveIconPathVars = DeploymentFolderUpdatePathVars;

/** `DeploymentFolderRemoveIcon` — response `data`. */
export type DeploymentFolderRemoveIconResponse = FolderRemoveIconResponse;

/** `DeploymentProfileRead` — response `data`. */
export type DeploymentProfileReadResponse = {
  profile: "eu" | "us";
  slots: {
    slot: string;
    vendor: string;
  }[];
  features: {
    name: string;
    slot: string;
    offered: boolean;
    readiness: "ready" | "degraded" | "unavailable" | null;
  }[];
};

/** `DeploymentList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.isActive` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.agentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type DeploymentListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  search?: string | undefined;
  type?: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API" | undefined;
  isActive?: boolean | undefined;
  agentId?: string | undefined;
};

/** `DeploymentList` — response `data`. */
export type DeploymentListResponse = {
  id: string;
  name: string;
  description: string | null;
  type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  agentId: string | null;
  agentName: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}[];

/** `DeploymentList` — one element of the page. */
export type DeploymentListItem = {
  id: string;
  name: string;
  description: string | null;
  type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  agentId: string | null;
  agentName: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
};

/** `DeploymentCreate` — request body.
 *
 * Not asserted equal to the contract at `$.settings{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.settings{value}[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.settings{value}{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type DeploymentCreateBody = {
  name: string;
  type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  agentId?: string | undefined;
  description?: string | undefined;
  settings?: { [key: string]: V1RecursiveInput2 } | undefined;
  phoneNumberId?: string | undefined;
  oauthConnectionId?: string | undefined;
  apiKeyConnectionId?: string | undefined;
  whatsappSenderId?: string | undefined;
};

/** `DeploymentCreate` — response `data`. */
export type DeploymentCreateResponse = {
  id: string;
  name: string;
  description: string | null;
  type: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  agentId: string | null;
  agentName: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  settings: unknown;
  connectionStatus: "CONNECTED" | "EXPIRING_SOON" | "NEEDS_REAUTH" | "DISCONNECTED" | null;
  inboundWebhook?: {
    status: "ACTIVE" | "EXPIRED" | "NOT_CONFIGURED";
    expiresAt: string | null;
  } | null | undefined;
};

/** `DeploymentGet` — path parameters. */
export type DeploymentGetPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentGet` — response `data`. */
export type DeploymentGetResponse = DeploymentCreateResponse;

/** `DeploymentUpdate` — path parameters. */
export type DeploymentUpdatePathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentUpdate` — request body.
 *
 * Not asserted equal to the contract at `$.settings{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type DeploymentUpdateBody = {
  name?: string | undefined;
  description?: string | null | undefined;
  agentId?: string | null | undefined;
  settings?: { [key: string]: V1RecursiveInput2 } | undefined;
  isActive?: boolean | undefined;
  phoneNumberId?: string | null | undefined;
  oauthConnectionId?: string | null | undefined;
  apiKeyConnectionId?: string | null | undefined;
};

/** `DeploymentUpdate` — response `data`. */
export type DeploymentUpdateResponse = DeploymentCreateResponse;

/** `DeploymentDelete` — path parameters. */
export type DeploymentDeletePathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentDelete` — response `data`. */
export type DeploymentDeleteResponse = CustomModelReplaceAndDeleteResponse;

/** `DeploymentVoiceSessionCreate` — path parameters. */
export type DeploymentVoiceSessionCreatePathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentVoiceSessionCreate` — request body. */
export type DeploymentVoiceSessionCreateBody = {
  overrides?: {
    prompt?: {
      mode: "replace" | "append";
      text: string;
    } | undefined;
    firstMessage?: string | undefined;
    language?: string | undefined;
    voice?: {
      provider: "openai";
      model?: string | undefined;
      voiceId: string;
    } | {
      provider: "gemini";
      model?: string | undefined;
      voiceId: string;
    } | {
      provider: "gpt-live";
      model?: string | undefined;
      voiceId: string;
    } | undefined;
    tools?: {
      agentToolConfigIds: string[];
    } | undefined;
    voicemail?: {
      action: "agent" | "hang_up" | "leave_message";
      messages?: { [key: string]: string } | undefined;
    } | undefined;
  } | undefined;
};

/** `DeploymentVoiceSessionCreate` — response `data`. */
export type DeploymentVoiceSessionCreateResponse = {
  token: string;
  sessionId: string;
  expiresInSeconds: number;
  websocketPath: string;
  websocketUrl: string;
};

/** `DeploymentAvatarSessionCreate` — path parameters. */
export type DeploymentAvatarSessionCreatePathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentAvatarSessionCreate` — response `data`. */
export type DeploymentAvatarSessionCreateResponse = {
  token: string;
  sessionId: string;
  expiresInSeconds: number;
  websocketPath: string;
  websocketUrl: string;
  avatar: {
    provider: "runway";
    serverUrl: string;
    token: string;
    roomName: string;
    avatarIdentity: string;
    audioSampleRate: number;
    maxDurationSeconds: number;
  };
};

/** `DeploymentAvatarSessionEnd` — path parameters. */
export type DeploymentAvatarSessionEndPathVars = {
  deploymentId: string;
  sessionId: string;
};

/** `DeploymentAvatarSessionEnd` — response `data`. */
export type DeploymentAvatarSessionEndResponse = {
  sessionId: string;
  ended: true;
};

/** `DeploymentChatSessionCreate` — path parameters. */
export type DeploymentChatSessionCreatePathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentChatSessionCreate` — request body. */
export type DeploymentChatSessionCreateBody = {
  externalUserId?: string | undefined;
  identityHash?: string | undefined;
  chatId?: string | undefined;
};

/** `DeploymentChatSessionCreate` — response `data`. */
export type DeploymentChatSessionCreateResponse = {
  token: string;
  sessionId: string;
  chatId: string;
  expiresInSeconds: number;
};

/** `DeploymentAnonymousChatSessionCreate` — path parameters. */
export type DeploymentAnonymousChatSessionCreatePathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentAnonymousChatSessionCreate` — request body. */
export type DeploymentAnonymousChatSessionCreateBody = {
  externalUserId?: string | undefined;
  identityHash?: string | undefined;
  hostTicket?: string | undefined;
  serviceThreadId?: string | undefined;
};

/** `DeploymentAnonymousChatSessionCreate` — response `data`. */
export type DeploymentAnonymousChatSessionCreateResponse = {
  token: string;
  sessionId: string;
  chatId: string;
  expiresInSeconds: number;
  resumed?: boolean | undefined;
};

/** `DeploymentChatSessionRefresh` — path parameters. */
export type DeploymentChatSessionRefreshPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentChatSessionRefresh` — response `data`. */
export type DeploymentChatSessionRefreshResponse = DeploymentChatSessionCreateResponse;

/** `DeploymentStatistics` — path parameters. */
export type DeploymentStatisticsPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentStatistics` — response `data`. */
export type DeploymentStatisticsResponse = {
  totalSessions: number;
  totalMessages: number;
  sessions: {
    id: string;
    chatId: string | null;
    messageCount: number;
    updatedAt: string;
    createdAt: string;
  }[];
};

/** `DeploymentGetEmbedConfig` — path parameters. */
export type DeploymentGetEmbedConfigPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentGetEmbedConfig` — response `data`. */
export type DeploymentGetEmbedConfigResponse = {
  displayName: string;
  localizedDisplayName?: { [key: string]: string } | undefined;
  welcomeMessages: string[];
  localizedWelcomeMessages?: { [key: string]: string[] } | undefined;
  defaultLanguage?: string | undefined;
  supportedLanguages?: string[] | undefined;
  suggestedMessages: string[];
  localizedSuggestedMessages?: { [key: string]: string[] } | undefined;
  showTimestamp?: boolean | undefined;
  bubblePosition: "bottom-right" | "bottom-left" | "top-right" | "top-left";
  bubbleBorderRadius: "none" | "sm" | "md" | "lg" | "full";
  bubbleBackgroundColor: string;
  bubbleBorderColor: string;
  bubbleBorderWidth: number;
  bubbleSize: "small" | "medium" | "large";
  uiAppearance: "system" | "light" | "dark";
  uiRadius: "sm" | "md" | "lg";
  uiContainerRadius: "sm" | "md" | "lg" | "none";
  uiBgPattern: string;
  uiPrimaryColor: string;
  uiAgentMessageColor: string;
  uiAgentMessageTextColor: string;
  uiUserMessageColor: string;
  uiUserMessageTextColor: string;
  showHeader: boolean;
  headerMessage: string;
  localizedHeaderMessage?: { [key: string]: string } | undefined;
  showFooter: boolean;
  footerMessage: string;
  localizedFooterMessage?: { [key: string]: string } | undefined;
  footerLinks: {
    id: string;
    label: string;
    url: string;
  }[];
  localizedFooterLinks?: { [key: string]: { [key: string]: {
    label?: string | undefined;
    url?: string | undefined;
  } } } | undefined;
  chatInputPlaceholder: string;
  localizedChatInputPlaceholder?: { [key: string]: string } | undefined;
  landingScreenEnabled: boolean;
  landingScreenWelcomeMessage: string;
  localizedLandingScreenWelcomeMessage?: { [key: string]: string } | undefined;
  landingScreenNewConversationLabel: string;
  localizedLandingScreenNewConversationLabel?: { [key: string]: string } | undefined;
  landingScreenNewConversationDescription: string;
  localizedLandingScreenNewConversationDescription?: { [key: string]: string } | undefined;
  landingScreenShowPastConversations: boolean;
  landingScreenSingleActiveConversation?: boolean | undefined;
  landingScreenInactiveConversationThresholdHours?: number | undefined;
  landingScreenHidePastConversationsEnabled?: boolean | undefined;
  landingScreenHidePastConversationsAfterDays?: number | undefined;
  landingScreenPastConversationsTitle: string;
  localizedLandingScreenPastConversationsTitle?: { [key: string]: string } | undefined;
  landingScreenChannelsTitle: string;
  localizedLandingScreenChannelsTitle?: { [key: string]: string } | undefined;
  landingScreenActionButtons: {
    id: string;
    label: string;
    description: string;
    icon: {
      type: "favicon";
    } | {
      type: "emoji";
      emoji: string;
    } | {
      type: "image";
      url: string;
    } | {
      type: "preset";
      name: "whatsapp" | "email" | "phone" | "link" | "messenger" | "telegram" | "instagram" | "x" | "facebook" | "linkedin" | "custom";
    } | "whatsapp" | "email" | "phone" | "link" | "messenger" | "telegram" | "instagram" | "x" | "facebook" | "linkedin" | "custom";
    url: string;
  }[];
  localizedLandingScreenActionButtons?: { [key: string]: { [key: string]: {
    label?: string | undefined;
    description?: string | undefined;
    url?: string | undefined;
  } } } | undefined;
  landingScreenShowFooter?: boolean | undefined;
  landingScreenFooterMessage?: string | undefined;
  localizedLandingScreenFooterMessage?: { [key: string]: string } | undefined;
  landingScreenFooterLinks?: {
    id: string;
    label: string;
    url: string;
  }[] | undefined;
  localizedLandingScreenFooterLinks?: { [key: string]: { [key: string]: {
    label?: string | undefined;
    url?: string | undefined;
  } } } | undefined;
  identityVerificationEnabled?: boolean | undefined;
};

/** `DeploymentUpdateEmbedConfig` — path parameters. */
export type DeploymentUpdateEmbedConfigPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentUpdateEmbedConfig` — request body. */
export type DeploymentUpdateEmbedConfigBody = {
  displayName?: string | undefined;
  localizedDisplayName?: { [key: string]: string | null } | undefined;
  welcomeMessages?: string[] | undefined;
  localizedWelcomeMessages?: { [key: string]: string[] | null } | undefined;
  defaultLanguage?: string | undefined;
  supportedLanguages?: string[] | undefined;
  suggestedMessages?: string[] | undefined;
  localizedSuggestedMessages?: { [key: string]: string[] | null } | undefined;
  showTimestamp?: boolean | undefined;
  bubblePosition?: "bottom-right" | "bottom-left" | "top-right" | "top-left" | undefined;
  bubbleBorderRadius?: "none" | "sm" | "md" | "lg" | "full" | undefined;
  bubbleBackgroundColor?: string | undefined;
  bubbleBorderColor?: string | undefined;
  bubbleBorderWidth?: number | undefined;
  bubbleSize?: "small" | "medium" | "large" | undefined;
  uiAppearance?: "system" | "light" | "dark" | undefined;
  uiRadius?: "sm" | "md" | "lg" | undefined;
  uiContainerRadius?: "sm" | "md" | "lg" | "none" | undefined;
  uiBgPattern?: string | undefined;
  uiPrimaryColor?: string | undefined;
  uiAgentMessageColor?: string | undefined;
  uiAgentMessageTextColor?: string | undefined;
  uiUserMessageColor?: string | undefined;
  uiUserMessageTextColor?: string | undefined;
  showHeader?: boolean | undefined;
  headerMessage?: string | undefined;
  localizedHeaderMessage?: { [key: string]: string | null } | undefined;
  showFooter?: boolean | undefined;
  footerMessage?: string | undefined;
  localizedFooterMessage?: { [key: string]: string | null } | undefined;
  footerLinks?: {
    id: string;
    label: string;
    url: string;
  }[] | undefined;
  localizedFooterLinks?: { [key: string]: { [key: string]: {
    label?: string | undefined;
    url?: string | undefined;
  } | null } | null } | undefined;
  chatInputPlaceholder?: string | undefined;
  localizedChatInputPlaceholder?: { [key: string]: string | null } | undefined;
  landingScreenEnabled?: boolean | undefined;
  landingScreenWelcomeMessage?: string | undefined;
  localizedLandingScreenWelcomeMessage?: { [key: string]: string | null } | undefined;
  landingScreenNewConversationLabel?: string | undefined;
  localizedLandingScreenNewConversationLabel?: { [key: string]: string | null } | undefined;
  landingScreenNewConversationDescription?: string | undefined;
  localizedLandingScreenNewConversationDescription?: { [key: string]: string | null } | undefined;
  landingScreenShowPastConversations?: boolean | undefined;
  landingScreenSingleActiveConversation?: boolean | undefined;
  landingScreenInactiveConversationThresholdHours?: number | undefined;
  landingScreenHidePastConversationsEnabled?: boolean | undefined;
  landingScreenHidePastConversationsAfterDays?: number | undefined;
  landingScreenPastConversationsTitle?: string | undefined;
  localizedLandingScreenPastConversationsTitle?: { [key: string]: string | null } | undefined;
  landingScreenChannelsTitle?: string | undefined;
  localizedLandingScreenChannelsTitle?: { [key: string]: string | null } | undefined;
  landingScreenActionButtons?: {
    id: string;
    label: string;
    description: string;
    icon: {
      type: "favicon";
    } | {
      type: "emoji";
      emoji: string;
    } | {
      type: "image";
      url: string;
    } | {
      type: "preset";
      name: "whatsapp" | "email" | "phone" | "link" | "messenger" | "telegram" | "instagram" | "x" | "facebook" | "linkedin" | "custom";
    } | "whatsapp" | "email" | "phone" | "link" | "messenger" | "telegram" | "instagram" | "x" | "facebook" | "linkedin" | "custom";
    url: string;
  }[] | undefined;
  localizedLandingScreenActionButtons?: { [key: string]: { [key: string]: {
    label?: string | undefined;
    description?: string | undefined;
    url?: string | undefined;
  } | null } | null } | undefined;
  landingScreenShowFooter?: boolean | undefined;
  landingScreenFooterMessage?: string | undefined;
  localizedLandingScreenFooterMessage?: { [key: string]: string | null } | undefined;
  landingScreenFooterLinks?: {
    id: string;
    label: string;
    url: string;
  }[] | undefined;
  localizedLandingScreenFooterLinks?: { [key: string]: { [key: string]: {
    label?: string | undefined;
    url?: string | undefined;
  } | null } | null } | undefined;
  identityVerificationEnabled?: boolean | undefined;
};

/** `DeploymentUpdateEmbedConfig` — response `data`. */
export type DeploymentUpdateEmbedConfigResponse = DeploymentGetEmbedConfigResponse;

/** `DeploymentWhatsappTemplateList` — path parameters. */
export type DeploymentWhatsappTemplateListPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentWhatsappTemplateList` — response `data`. */
export type DeploymentWhatsappTemplateListResponse = ({
  templateId: string;
  name: string;
  description: string;
  variables: { [key: string]: {
    description: string;
    displayName?: string | undefined;
    isBodyVariable?: boolean | undefined;
    cardIndex?: number | undefined;
  } };
  type?: "template" | undefined;
  enableMultiLanguage?: boolean | undefined;
  templateGroup?: {
    baseName: string;
    availableLanguages: {
      language: string;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
  } | undefined;
} | {
  type: "card";
  name: string;
} | {
  type: "carousel";
  templateId: string;
  name: string;
  description: string;
  variables: { [key: string]: {
    description: string;
    displayName?: string | undefined;
    isBodyVariable?: boolean | undefined;
    cardIndex?: number | undefined;
  } };
  enableMultiLanguage?: boolean | undefined;
  enableDynamicSize?: boolean | undefined;
  templateGroup?: {
    baseName: string;
    availableTemplates: {
      language: string;
      carouselSize: number;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
    minCarouselSize?: number | undefined;
    maxCarouselSize?: number | undefined;
  } | undefined;
  singleItemCardTemplateId?: string | undefined;
  singleItemCardTemplateGroup?: {
    availableTemplates: {
      language: string;
      templateId: string;
    }[];
  } | undefined;
})[];

/** `DeploymentWhatsappTemplateAttach` — path parameters. */
export type DeploymentWhatsappTemplateAttachPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentWhatsappTemplateAttach` — request body. */
export type DeploymentWhatsappTemplateAttachBody = {
  templateId: string;
  name: string;
  description: string;
  variables?: { [key: string]: {
    description: string;
    displayName?: string | undefined;
    isBodyVariable?: boolean | undefined;
    cardIndex?: number | undefined;
  } } | undefined;
  type?: "template" | "card" | "carousel" | undefined;
  enableMultiLanguage?: boolean | undefined;
  templateGroup?: {
    baseName: string;
    availableLanguages: {
      language: string;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
  } | undefined;
  enableDynamicSize?: boolean | undefined;
  carouselTemplateGroup?: {
    baseName: string;
    availableTemplates: {
      language: string;
      carouselSize: number;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
    minCarouselSize?: number | undefined;
    maxCarouselSize?: number | undefined;
  } | undefined;
  singleItemCardTemplateId?: string | undefined;
  singleItemCardTemplateGroup?: {
    availableTemplates: {
      language: string;
      templateId: string;
    }[];
  } | undefined;
};

/** `DeploymentWhatsappTemplateAttach` — response `data`. */
export type DeploymentWhatsappTemplateAttachResponse = {
  templateId: string;
  name: string;
  description: string;
  variables: { [key: string]: {
    description: string;
    displayName?: string | undefined;
    isBodyVariable?: boolean | undefined;
    cardIndex?: number | undefined;
  } };
  type?: "template" | undefined;
  enableMultiLanguage?: boolean | undefined;
  templateGroup?: {
    baseName: string;
    availableLanguages: {
      language: string;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
  } | undefined;
} | {
  type: "card";
  name: string;
  templateId: string;
  description: string;
  variables: { [key: string]: {
    description: string;
    displayName?: string | undefined;
    isBodyVariable?: boolean | undefined;
    cardIndex?: number | undefined;
  } };
  enableMultiLanguage?: boolean | undefined;
  templateGroup?: {
    baseName: string;
    availableLanguages: {
      language: string;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
  } | undefined;
} | {
  type: "carousel";
  templateId: string;
  name: string;
  description: string;
  variables: { [key: string]: {
    description: string;
    displayName?: string | undefined;
    isBodyVariable?: boolean | undefined;
    cardIndex?: number | undefined;
  } };
  enableMultiLanguage?: boolean | undefined;
  enableDynamicSize?: boolean | undefined;
  templateGroup?: {
    baseName: string;
    availableTemplates: {
      language: string;
      carouselSize: number;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
    minCarouselSize?: number | undefined;
    maxCarouselSize?: number | undefined;
  } | undefined;
  singleItemCardTemplateId?: string | undefined;
  singleItemCardTemplateGroup?: {
    availableTemplates: {
      language: string;
      templateId: string;
    }[];
  } | undefined;
};

/** `DeploymentWhatsappTemplateSettingsUpdate` — path parameters. */
export type DeploymentWhatsappTemplateSettingsUpdatePathVars = AnalyticsReportListSlackChannelsPathVars;

/** `DeploymentWhatsappTemplateSettingsUpdate` — request body. */
export type DeploymentWhatsappTemplateSettingsUpdateBody = {
  allowAgentToCreateAndSendTemplates?: boolean | undefined;
};

/** `DeploymentWhatsappTemplateSettingsUpdate` — response `data`. */
export type DeploymentWhatsappTemplateSettingsUpdateResponse = {
  updated: boolean;
};

/** `DeploymentWhatsappTemplateUpdate` — path parameters. */
export type DeploymentWhatsappTemplateUpdatePathVars = {
  deploymentId: string;
  templateId: string;
};

/** `DeploymentWhatsappTemplateUpdate` — request body. */
export type DeploymentWhatsappTemplateUpdateBody = {
  name?: string | undefined;
  description?: string | undefined;
  variables?: { [key: string]: {
    description: string;
    displayName?: string | undefined;
    isBodyVariable?: boolean | undefined;
    cardIndex?: number | undefined;
  } | null } | undefined;
  enableMultiLanguage?: boolean | undefined;
  templateGroup?: {
    baseName: string;
    availableLanguages: {
      language: string;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
  } | undefined;
  enableDynamicSize?: boolean | undefined;
  carouselTemplateGroup?: {
    baseName: string;
    availableTemplates: {
      language: string;
      carouselSize: number;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
    minCarouselSize?: number | undefined;
    maxCarouselSize?: number | undefined;
  } | undefined;
  singleItemCardTemplateId?: string | undefined;
  singleItemCardTemplateGroup?: {
    availableTemplates: {
      language: string;
      templateId: string;
    }[];
  } | undefined;
};

/** `DeploymentWhatsappTemplateUpdate` — response `data`. */
export type DeploymentWhatsappTemplateUpdateResponse = {
  templateId: string;
  name: string;
  description: string;
  variables: { [key: string]: {
    description: string;
    displayName?: string | undefined;
    isBodyVariable?: boolean | undefined;
    cardIndex?: number | undefined;
  } };
  type?: "template" | undefined;
  enableMultiLanguage?: boolean | undefined;
  templateGroup?: {
    baseName: string;
    availableLanguages: {
      language: string;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
  } | undefined;
} | {
  type: "card";
  name: string;
} | {
  type: "carousel";
  templateId: string;
  name: string;
  description: string;
  variables: { [key: string]: {
    description: string;
    displayName?: string | undefined;
    isBodyVariable?: boolean | undefined;
    cardIndex?: number | undefined;
  } };
  enableMultiLanguage?: boolean | undefined;
  enableDynamicSize?: boolean | undefined;
  templateGroup?: {
    baseName: string;
    availableTemplates: {
      language: string;
      carouselSize: number;
      templateId: string;
    }[];
    defaultLanguage?: string | undefined;
    minCarouselSize?: number | undefined;
    maxCarouselSize?: number | undefined;
  } | undefined;
  singleItemCardTemplateId?: string | undefined;
  singleItemCardTemplateGroup?: {
    availableTemplates: {
      language: string;
      templateId: string;
    }[];
  } | undefined;
};

/** `DeploymentWhatsappTemplateDetach` — path parameters. */
export type DeploymentWhatsappTemplateDetachPathVars = DeploymentWhatsappTemplateUpdatePathVars;

/** `DeploymentWhatsappTemplateDetach` — response `data`. */
export type DeploymentWhatsappTemplateDetachResponse = {
  detached: boolean;
};

/** `DocsSearch` — request body.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type DocsSearchBody = {
  query: string;
  limit?: number | undefined;
  section?: string | undefined;
};

/** `DocsSearch` — response `data`. */
export type DocsSearchResponse = {
  results: {
    title: string;
    snippet: string;
    url: string;
    section: string;
    score: number;
  }[];
};

/** `DocumentTemplateFolderList` — response `data`. */
export type DocumentTemplateFolderListResponse = {
  folders: {
    id: string;
    name: string;
    iconUrl: string | null;
    parentId: string | null;
    createdAt: string;
    updatedAt: string | null;
  }[];
  assignments: {
    templateId: string;
    folderId: string;
  }[];
};

/** `DocumentTemplateFolderCreate` — request body. */
export type DocumentTemplateFolderCreateBody = {
  name: string;
  parentId?: string | undefined;
};

/** `DocumentTemplateFolderCreate` — response `data`. */
export type DocumentTemplateFolderCreateResponse = {
  id: string;
  name: string;
  iconUrl: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string | null;
};

/** `DocumentTemplateFolderUpdate` — path parameters. */
export type DocumentTemplateFolderUpdatePathVars = {
  folderId: string;
};

/** `DocumentTemplateFolderUpdate` — request body. */
export type DocumentTemplateFolderUpdateBody = {
  name?: string | undefined;
  parentId?: string | null | undefined;
};

/** `DocumentTemplateFolderUpdate` — response `data`. */
export type DocumentTemplateFolderUpdateResponse = DocumentTemplateFolderCreateResponse;

/** `DocumentTemplateFolderDelete` — path parameters. */
export type DocumentTemplateFolderDeletePathVars = DocumentTemplateFolderUpdatePathVars;

/** `DocumentTemplateFolderDelete` — response `data`. */
export type DocumentTemplateFolderDeleteResponse = {
  id: string;
  deleted: true;
};

/** `DocumentTemplateFolderAssign` — request body. */
export type DocumentTemplateFolderAssignBody = {
  templateId: string;
  folderId: string | null;
};

/** `DocumentTemplateFolderAssign` — response `data`. */
export type DocumentTemplateFolderAssignResponse = {
  templateId: string;
  folderId: string | null;
  assigned: boolean;
};

/** `DocumentTemplateFolderUpdateIcon` — path parameters. */
export type DocumentTemplateFolderUpdateIconPathVars = DocumentTemplateFolderUpdatePathVars;

/** `DocumentTemplateFolderUpdateIcon` — response `data`. */
export type DocumentTemplateFolderUpdateIconResponse = FolderUpdateIconResponse;

/** `DocumentTemplateFolderRemoveIcon` — path parameters. */
export type DocumentTemplateFolderRemoveIconPathVars = DocumentTemplateFolderUpdatePathVars;

/** `DocumentTemplateFolderRemoveIcon` — response `data`. */
export type DocumentTemplateFolderRemoveIconResponse = FolderRemoveIconResponse;

/** `DocumentGet` — path parameters. */
export type DocumentGetPathVars = {
  documentId: string;
};

/** `DocumentGet` — response `data`. */
export type DocumentGetResponse = {
  id: string;
  name: string;
  description: string | null;
  type: "PDF" | "CSV" | "TEXT" | "IMAGE" | "AUDIO" | "WEBSITE_FOLDER" | "WEBSITE_PAGE" | "NOTION_PAGE" | "NOTION_DATABASE" | "GOOGLE_DOC" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "AIRTABLE_BASE" | "AIRTABLE_TABLE" | "FOLDER" | "UNKNOWN";
  sourceType: "FILE" | "WEBSITE" | "DEPLOYMENT" | "TEXT" | "API" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "NOTION" | null;
  mimeType: string | null;
  status: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING";
  isFolder: boolean;
  sourceUrl: string | null;
  size: number | null;
  errorMessage?: string | null | undefined;
  totalChildren: number;
  readyChildren: number;
  processingChildren: number;
  pendingChildren: number;
  errorChildren: number;
  processingProgress: number;
  tags: string[];
  metadata: { [key: string]: unknown } | null;
  createdAt: string;
  updatedAt: string | null;
};

/** `DocumentUploadFile` — request body. */
export type DocumentUploadFileBody = {
  description?: string | undefined;
  metadata?: string | undefined;
};

/** `DocumentUploadFile` — response `data`. */
export type DocumentUploadFileResponse = {
  id: string;
  name: string;
  type: "PDF" | "CSV" | "TEXT" | "IMAGE" | "AUDIO" | "WEBSITE_FOLDER" | "WEBSITE_PAGE" | "NOTION_PAGE" | "NOTION_DATABASE" | "GOOGLE_DOC" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "AIRTABLE_BASE" | "AIRTABLE_TABLE" | "FOLDER" | "UNKNOWN";
  status: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING";
  createdAt: string;
};

/** `DocumentCreateText` — request body. */
export type DocumentCreateTextBody = {
  name: string;
  content: string;
  description?: string | undefined;
  metadata?: { [key: string]: string | number | boolean | (string | number | boolean)[] } | undefined;
};

/** `DocumentCreateText` — response `data`. */
export type DocumentCreateTextResponse = DocumentUploadFileResponse;

/** `DocumentAddWebsite` — request body. */
export type DocumentAddWebsiteBody = {
  url: string;
  mode: "sitemap" | "crawl";
  config?: {
    urls?: string[] | undefined;
    max_depth?: number | undefined;
    max_pages?: number | undefined;
  } | undefined;
  description?: string | undefined;
  metadata?: { [key: string]: string | number | boolean | (string | number | boolean)[] } | undefined;
};

/** `DocumentAddWebsite` — response `data`. */
export type DocumentAddWebsiteResponse = DocumentUploadFileResponse;

/** `DocumentCreateGoogleSheet` — request body. */
export type DocumentCreateGoogleSheetBody = {
  name: string;
  url: string;
  metadata?: {
    hasHeaderRow?: boolean | undefined;
  } | undefined;
};

/** `DocumentCreateGoogleSheet` — response `data`. */
export type DocumentCreateGoogleSheetResponse = {
  folder: {
    id: string;
    name: string;
    type: "PDF" | "CSV" | "TEXT" | "IMAGE" | "AUDIO" | "WEBSITE_FOLDER" | "WEBSITE_PAGE" | "NOTION_PAGE" | "NOTION_DATABASE" | "GOOGLE_DOC" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "AIRTABLE_BASE" | "AIRTABLE_TABLE" | "FOLDER" | "UNKNOWN";
    status: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING";
    createdAt: string;
  };
  sheets: {
    id: string;
    name: string;
    type: "PDF" | "CSV" | "TEXT" | "IMAGE" | "AUDIO" | "WEBSITE_FOLDER" | "WEBSITE_PAGE" | "NOTION_PAGE" | "NOTION_DATABASE" | "GOOGLE_DOC" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "AIRTABLE_BASE" | "AIRTABLE_TABLE" | "FOLDER" | "UNKNOWN";
    status: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING";
    createdAt: string;
  }[];
  message: string;
};

/** `DocumentList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.type` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.status` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.parentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.collectionId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.isFolder` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.isFolder` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type DocumentListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  type?: "PDF" | "CSV" | "TEXT" | "IMAGE" | "AUDIO" | "WEBSITE_FOLDER" | "WEBSITE_PAGE" | "NOTION_PAGE" | "NOTION_DATABASE" | "GOOGLE_DOC" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "AIRTABLE_BASE" | "AIRTABLE_TABLE" | "FOLDER" | "UNKNOWN" | undefined;
  status?: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING" | undefined;
  parentId?: string | undefined;
  collectionId?: string | undefined;
  search?: string | undefined;
  isFolder?: boolean | undefined;
};

/** `DocumentList` — response `data`. */
export type DocumentListResponse = {
  id: string;
  name: string;
  displayName: string | null;
  type: "PDF" | "CSV" | "TEXT" | "IMAGE" | "AUDIO" | "WEBSITE_FOLDER" | "WEBSITE_PAGE" | "NOTION_PAGE" | "NOTION_DATABASE" | "GOOGLE_DOC" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "AIRTABLE_BASE" | "AIRTABLE_TABLE" | "FOLDER" | "UNKNOWN";
  sourceType: "FILE" | "WEBSITE" | "DEPLOYMENT" | "TEXT" | "API" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "NOTION";
  status: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING";
  isFolder: boolean;
  parentId: string | null;
  createdAt: string;
  updatedAt: string | null;
}[];

/** `DocumentList` — one element of the page. */
export type DocumentListItem = {
  id: string;
  name: string;
  displayName: string | null;
  type: "PDF" | "CSV" | "TEXT" | "IMAGE" | "AUDIO" | "WEBSITE_FOLDER" | "WEBSITE_PAGE" | "NOTION_PAGE" | "NOTION_DATABASE" | "GOOGLE_DOC" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "AIRTABLE_BASE" | "AIRTABLE_TABLE" | "FOLDER" | "UNKNOWN";
  sourceType: "FILE" | "WEBSITE" | "DEPLOYMENT" | "TEXT" | "API" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "NOTION";
  status: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING";
  isFolder: boolean;
  parentId: string | null;
  createdAt: string;
  updatedAt: string | null;
};

/** `DocumentCreateFolder` — request body. */
export type DocumentCreateFolderBody = {
  name: string;
  parentId?: string | undefined;
};

/** `DocumentCreateFolder` — response `data`. */
export type DocumentCreateFolderResponse = DocumentUploadFileResponse;

/** `DocumentDownload` — path parameters. */
export type DocumentDownloadPathVars = DocumentGetPathVars;

/** `DocumentDownload` — response `data`. */
export type DocumentDownloadResponse = {
  url: string;
  fileName: string;
  mimeType: string | null;
  expiresIn: number;
};

/** `DocumentPreview` — path parameters. */
export type DocumentPreviewPathVars = DocumentGetPathVars;

/** `DocumentPreview` — response `data`. */
export type DocumentPreviewResponse = {
  url: string;
  fileName: string;
  mimeType: string | null;
  expiresIn: number;
};

/** `DocumentListChildren` — path parameters. */
export type DocumentListChildrenPathVars = DocumentGetPathVars;

/** `DocumentListChildren` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type DocumentListChildrenParams = {
  page?: number | undefined;
  limit?: number | undefined;
};

/** `DocumentListChildren` — response `data`. */
export type DocumentListChildrenResponse = DocumentListResponse;

/** `DocumentListChildren` — one element of the page. */
export type DocumentListChildrenItem = DocumentListItem;

/** `DocumentUpdate` — path parameters. */
export type DocumentUpdatePathVars = DocumentGetPathVars;

/** `DocumentUpdate` — request body. */
export type DocumentUpdateBody = {
  name?: string | undefined;
  description?: string | undefined;
  tags?: string[] | undefined;
  metadata?: { [key: string]: string | number | boolean | (string | number | boolean)[] } | undefined;
};

/** `DocumentUpdate` — response `data`. */
export type DocumentUpdateResponse = DocumentGetResponse;

/** `DocumentDelete` — path parameters. */
export type DocumentDeletePathVars = DocumentGetPathVars;

/** `DocumentDelete` — response `data`. */
export type DocumentDeleteResponse = {
  id: string;
  deleted: true;
};

/** `DocumentReprocess` — path parameters. */
export type DocumentReprocessPathVars = DocumentGetPathVars;

/** `DocumentReprocess` — response `data`. */
export type DocumentReprocessResponse = {
  status: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING";
  message: string;
};

/** `EmulatorCreateSession` — path parameters. */
export type EmulatorCreateSessionPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `EmulatorCreateSession` — request body. */
export type EmulatorCreateSessionBody = {
  participants?: {
    identifier?: string | undefined;
    displayName?: string | undefined;
  }[] | undefined;
};

/** `EmulatorCreateSession` — response `data`. */
export type EmulatorCreateSessionResponse = {
  id: string;
  deploymentId: string | null;
  chatId: string | null;
  participants: {
    id: string;
    identifier: string;
    displayName?: string | undefined;
  }[];
  emulatedChannelType: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  createdAt: string;
};

/** `EmulatorListSessions` — path parameters. */
export type EmulatorListSessionsPathVars = AnalyticsReportListSlackChannelsPathVars;

/** `EmulatorListSessions` — response `data`. */
export type EmulatorListSessionsResponse = {
  id: string;
  deploymentId: string | null;
  chatId: string | null;
  participants: {
    id: string;
    identifier: string;
    displayName?: string | undefined;
  }[];
  emulatedChannelType: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  createdAt: string;
}[];

/** `EmulatorGetSession` — path parameters. */
export type EmulatorGetSessionPathVars = {
  deploymentId: string;
  sessionId: string;
};

/** `EmulatorGetSession` — response `data`. */
export type EmulatorGetSessionResponse = {
  id: string;
  deploymentId: string | null;
  chatId: string | null;
  participants: {
    id: string;
    identifier: string;
    displayName?: string | undefined;
  }[];
  emulatedChannelType: "GMAIL" | "OUTLOOK" | "IMAP" | "SMTP" | "SLACK" | "TEAMS" | "TELEGRAM" | "FB_MESSENGER" | "INSTAGRAM" | "WHATSAPP" | "TWILIO_SMS" | "TWILIO_VOICE" | "GOOGLE_SHEETS" | "EXCEL_ADDIN" | "OUTLOOK_ADDIN" | "POWERPOINT_ADDIN" | "WORD_ADDIN" | "AIRTABLE" | "GOOGLE_MEET" | "ZOOM" | "EMBED" | "API";
  createdAt: string;
  messages: {
    id: string;
    content: string | null;
    toolCalls: {
      id: string | null;
      name: string | null;
      arguments: string | null;
    }[];
    type: "SYSTEM" | "HUMAN" | "AI" | "FUNCTION" | "TOOL" | null;
    createdAt: string;
    participantId?: string | undefined;
    hasToolCalls: boolean;
    files?: {
      id: string;
      name: string;
      url?: string | undefined;
      size?: number | undefined;
      type: string;
      mimeType?: string | undefined;
    }[] | undefined;
  }[];
};

/** `EmulatorSendMessage` — path parameters. */
export type EmulatorSendMessagePathVars = EmulatorGetSessionPathVars;

/** `EmulatorSendMessage` — request body. */
export type EmulatorSendMessageBody = {
  participantId?: string | undefined;
  content: string;
  knowledgeIds?: string[] | undefined;
  images?: string[] | undefined;
  externalUserId?: string | undefined;
  customerId?: string | undefined;
};

/** `EmulatorSendMessage` — response `data`. */
export type EmulatorSendMessageResponse = {
  chatId: string;
  messageId: string;
  sessionId: string;
  status: "completed" | "processing" | "failed";
  debug?: {
    agentId: string | null;
    modelUsed: string | null;
    tokensUsed: {
      input: number;
      output: number;
      total: number;
    };
    latencyMs: number;
    toolsInvoked: string[];
    traceId?: string | undefined;
    runId?: string | undefined;
    runStatus?: string | undefined;
  } | undefined;
};

/** `EmulatorStreamMessage` — path parameters. */
export type EmulatorStreamMessagePathVars = EmulatorGetSessionPathVars;

/** `EmulatorStreamMessage` — request body. */
export type EmulatorStreamMessageBody = EmulatorSendMessageBody;

/** `EmulatorDeleteSession` — path parameters. */
export type EmulatorDeleteSessionPathVars = EmulatorGetSessionPathVars;

/** `EmulatorSaveScenario` — request body. */
export type EmulatorSaveScenarioBody = {
  name: string;
  description?: string | undefined;
  sessionId: string;
  deploymentId: string;
};

/** `EmulatorSaveScenario` — response `data`. */
export type EmulatorSaveScenarioResponse = {
  id: string;
  name: string;
  description: string | null;
  deploymentId: string | null;
  messageCount: number;
  createdAt: string;
};

/** `EmulatorListScenarios` — query parameters.
 *
 * Narrower than the contract's inference at `$.deploymentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type EmulatorListScenariosParams = {
  deploymentId?: string | undefined;
};

/** `EmulatorListScenarios` — response `data`. */
export type EmulatorListScenariosResponse = {
  id: string;
  name: string;
  description: string | null;
  deploymentId: string | null;
  messageCount: number;
  createdAt: string;
}[];

/** `EmulatorGetScenario` — path parameters. */
export type EmulatorGetScenarioPathVars = {
  scenarioId: string;
};

/** `EmulatorGetScenario` — response `data`. */
export type EmulatorGetScenarioResponse = {
  id: string;
  name: string;
  description: string | null;
  deploymentId: string | null;
  messageCount: number;
  createdAt: string;
  messages: {
    id: string;
    sequenceOrder: number;
    participantId: string;
    participantName: string | null;
    content: string;
    attachments: unknown;
    delayMs: number;
  }[];
};

/** `EmulatorReplayScenario` — path parameters. */
export type EmulatorReplayScenarioPathVars = EmulatorGetScenarioPathVars;

/** `EmulatorReplayScenario` — request body. */
export type EmulatorReplayScenarioBody = {
  deploymentId: string;
};

/** `EmulatorReplayScenario` — response `data`. */
export type EmulatorReplayScenarioResponse = {
  sessionId: string;
};

/** `EmulatorDeleteScenario` — path parameters. */
export type EmulatorDeleteScenarioPathVars = EmulatorGetScenarioPathVars;

/** `EvaluationCreate` — path parameters. */
export type EvaluationCreatePathVars = {
  taskId: string;
};

/** `EvaluationCreate` — request body. */
export type EvaluationCreateBody = {
  name: string;
  description?: string | undefined;
};

/** `EvaluationCreate` — response `data`. */
export type EvaluationCreateResponse = {
  id: string;
  name: string;
  description: string | null;
  status: "DRAFT" | "EXECUTING" | "EXECUTED" | "JUDGING" | "COMPLETED" | "FAILED";
  taskId: string;
  datasetRowCount: number;
  completedRows: number;
  failedRows: number;
  createdAt: string;
  updatedAt: string | null;
};

/** `EvaluationList` — path parameters. */
export type EvaluationListPathVars = EvaluationCreatePathVars;

/** `EvaluationList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type EvaluationListParams = DocumentListChildrenParams;

/** `EvaluationList` — response `data`. */
export type EvaluationListResponse = {
  id: string;
  name: string;
  description: string | null;
  status: "DRAFT" | "EXECUTING" | "EXECUTED" | "JUDGING" | "COMPLETED" | "FAILED";
  taskId: string;
  datasetRowCount: number;
  completedRows: number;
  failedRows: number;
  createdAt: string;
  updatedAt: string | null;
}[];

/** `EvaluationList` — one element of the page. */
export type EvaluationListItem = EvaluationCreateResponse;

/** `EvaluationGet` — path parameters. */
export type EvaluationGetPathVars = {
  taskId: string;
  sessionId: string;
};

/** `EvaluationGet` — response `data`. */
export type EvaluationGetResponse = {
  id: string;
  name: string;
  description: string | null;
  status: "DRAFT" | "EXECUTING" | "EXECUTED" | "JUDGING" | "COMPLETED" | "FAILED";
  taskId: string;
  datasetRowCount: number;
  completedRows: number;
  failedRows: number;
  createdAt: string;
  updatedAt: string | null;
  averageScore: number | null;
  judgedRows: number;
  judgeFailedRows: number;
  judgeModel: string | null;
  judgePrompt: string | null;
};

/** `EvaluationDelete` — path parameters. */
export type EvaluationDeletePathVars = EvaluationGetPathVars;

/** `EvaluationDelete` — response `data`. */
export type EvaluationDeleteResponse = DocumentDeleteResponse;

/** `EvaluationDatasetUpload` — path parameters. */
export type EvaluationDatasetUploadPathVars = EvaluationGetPathVars;

/** `EvaluationDatasetUpload` — response `data`. */
export type EvaluationDatasetUploadResponse = {
  rowCount: number;
  columns: string[];
  format: string;
};

/** `EvaluationDatasetRows` — path parameters. */
export type EvaluationDatasetRowsPathVars = EvaluationGetPathVars;

/** `EvaluationDatasetRows` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type EvaluationDatasetRowsParams = DocumentListChildrenParams;

/** `EvaluationDatasetRows` — response `data`.
 *
 * Not asserted equal to the contract at `$[].input[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$[].input[][]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$[].input[]{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$[].expectedOutput[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type EvaluationDatasetRowsResponse = {
  id: string;
  input: string | number | boolean | V1RecursiveOutput2[] | { [key: string]: unknown };
  expectedOutput: string | number | boolean | V1RecursiveOutput2[] | { [key: string]: unknown } | null;
  metadata: { [key: string]: unknown } | null;
}[];

/** `EvaluationDatasetRows` — one element of the page.
 *
 * Not asserted equal to the contract at `$.input[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.expectedOutput[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type EvaluationDatasetRowsItem = {
  id: string;
  input: string | number | boolean | V1RecursiveOutput2[] | { [key: string]: unknown };
  expectedOutput: string | number | boolean | V1RecursiveOutput2[] | { [key: string]: unknown } | null;
  metadata: { [key: string]: unknown } | null;
};

/** `EvaluationDatasetAddRow` — path parameters. */
export type EvaluationDatasetAddRowPathVars = EvaluationGetPathVars;

/** `EvaluationDatasetAddRow` — request body.
 *
 * Not asserted equal to the contract at `$.input[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.input[][]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.input[]{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.expectedOutput[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type EvaluationDatasetAddRowBody = {
  input: string | number | boolean | V1RecursiveInput3[] | { [key: string]: unknown };
  expectedOutput?: string | number | boolean | V1RecursiveInput3[] | { [key: string]: unknown } | null | undefined;
  metadata?: { [key: string]: unknown } | null | undefined;
};

/** `EvaluationDatasetAddRow` — response `data`.
 *
 * Not asserted equal to the contract at `$.input[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.expectedOutput[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type EvaluationDatasetAddRowResponse = EvaluationDatasetRowsItem;

/** `EvaluationExecute` — path parameters. */
export type EvaluationExecutePathVars = EvaluationGetPathVars;

/** `EvaluationExecute` — response `data`. */
export type EvaluationExecuteResponse = {
  sessionId: string;
  status: "EXECUTING";
};

/** `EvaluationJudge` — path parameters. */
export type EvaluationJudgePathVars = EvaluationGetPathVars;

/** `EvaluationJudge` — request body. */
export type EvaluationJudgeBody = {
  judgeModel?: string | undefined;
  judgePrompt?: string | undefined;
};

/** `EvaluationJudge` — response `data`. */
export type EvaluationJudgeResponse = {
  sessionId: string;
  status: "JUDGING";
};

/** `EvaluationResults` — path parameters. */
export type EvaluationResultsPathVars = EvaluationGetPathVars;

/** `EvaluationResults` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type EvaluationResultsParams = DocumentListChildrenParams;

/** `EvaluationResults` — response `data`. */
export type EvaluationResultsResponse = {
  rowId: string;
  input: unknown;
  expectedOutput: unknown;
  actualOutput: unknown;
  score: number | null;
  judgeComment: string | null;
  executionTimeMs: number | null;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  judgeStatus: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  executionError: string | null;
  judgeError: string | null;
}[];

/** `EvaluationResults` — one element of the page. */
export type EvaluationResultsItem = {
  rowId: string;
  input: unknown;
  expectedOutput: unknown;
  actualOutput: unknown;
  score: number | null;
  judgeComment: string | null;
  executionTimeMs: number | null;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  judgeStatus: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  executionError: string | null;
  judgeError: string | null;
};

/** `EvaluationFormats` — response `data`. */
export type EvaluationFormatsResponse = {
  extension: string;
  mimeType: string;
  description: string;
}[];

/** `EvaluationJudges` — response `data`. */
export type EvaluationJudgesResponse = {
  id: string;
  provider: string;
  modelName: string;
  displayName: string;
}[];

/** `ExecutionGuardGet` — response `data`. */
export type ExecutionGuardGetResponse = {
  enabled: boolean;
  disabledAt?: string | undefined;
  disabledBy?: string | undefined;
};

/** `ExecutionGuardUpdate` — request body. */
export type ExecutionGuardUpdateBody = {
  enabled: boolean;
};

/** `ExecutionGuardUpdate` — response `data`. */
export type ExecutionGuardUpdateResponse = ExecutionGuardGetResponse;

/** `SkillsListExternalTools` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.offset` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsListExternalToolsParams = {
  search?: string | undefined;
  limit?: number | undefined;
  offset?: number | undefined;
  folder?: string | undefined;
};

/** `SkillsListExternalTools` — response `data`. */
export type SkillsListExternalToolsResponse = {
  items: {
    id: string;
    name: string;
    description: string | null;
    imageUrl: string | null;
    documentation: string | null;
    type: "CUSTOM_MANIFEST";
    endpointUrl: string | null;
    status: "DRAFT" | "IN_REVIEW" | "PUBLISHED_ORG" | "PUBLISHED" | "ARCHIVED" | "DISABLED";
    actionsCount: number;
    authType: string;
    createdAt: string;
  }[];
  total: number;
};

/** `SkillsExternalToolUsage` — path parameters. */
export type SkillsExternalToolUsagePathVars = {
  externalToolId: string;
};

/** `SkillsExternalToolUsage` — response `data`. */
export type SkillsExternalToolUsageResponse = {
  isUsed: boolean;
  usageCount: number;
  agents: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
    profilePicture: string;
  }[];
};

/** `SkillsGetExternalTool` — path parameters. */
export type SkillsGetExternalToolPathVars = SkillsExternalToolUsagePathVars;

/** `SkillsGetExternalTool` — response `data`. */
export type SkillsGetExternalToolResponse = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  documentation: string | null;
  type: "CUSTOM_MANIFEST";
  endpointUrl: string | null;
  status: "DRAFT" | "IN_REVIEW" | "PUBLISHED_ORG" | "PUBLISHED" | "ARCHIVED" | "DISABLED";
  actionsCount: number;
  authType: string;
  createdAt: string;
};

/** `SkillsCreateExternalTool` — request body. */
export type SkillsCreateExternalToolBody = {
  name: string;
  description?: string | undefined;
  imageUrl?: string | undefined;
  documentation?: string | undefined;
  openApiSpec: string;
  endpointUrl: string;
  auth: {
    type: "none";
  } | {
    type: "service_http";
    apiKey: string;
    authorization_type: "basic" | "bearer" | "custom";
    custom_header_name?: string | undefined;
    custom_header_prefix?: string | undefined;
  } | {
    type: "user_http";
    authorization_type: "basic" | "bearer" | "custom";
    custom_header_name?: string | undefined;
    custom_header_prefix?: string | undefined;
  } | {
    type: "oauth";
    grant_type: string;
    client_id: string;
    client_secret: string;
    client_url: string;
    authorization_url: string;
    scope?: string | undefined;
    extra_body_params?: { [key: string]: string } | undefined;
    tokenExchangeMethod?: "post" | "basicAuthHeader" | undefined;
  } | {
    type: "user_oauth";
    grant_type: string;
    authorization_type?: "basic" | "bearer" | "custom" | undefined;
    custom_header_name?: string | undefined;
    custom_header_prefix?: string | undefined;
  } | {
    type: "keys";
  };
  customHeaders?: { [key: string]: string } | undefined;
};

/** `SkillsCreateExternalTool` — response `data`. */
export type SkillsCreateExternalToolResponse = SkillsGetExternalToolResponse;

/** `SkillsUpdateExternalTool` — path parameters. */
export type SkillsUpdateExternalToolPathVars = SkillsExternalToolUsagePathVars;

/** `SkillsUpdateExternalTool` — request body. */
export type SkillsUpdateExternalToolBody = {
  name?: string | undefined;
  description?: string | null | undefined;
  documentation?: string | null | undefined;
  openApiSpec?: string | undefined;
  endpointUrl?: string | undefined;
  auth?: {
    type: "none";
  } | {
    type: "service_http";
    apiKey: string;
    authorization_type: "basic" | "bearer" | "custom";
    custom_header_name?: string | undefined;
    custom_header_prefix?: string | undefined;
  } | {
    type: "user_http";
    authorization_type: "basic" | "bearer" | "custom";
    custom_header_name?: string | undefined;
    custom_header_prefix?: string | undefined;
  } | {
    type: "oauth";
    grant_type: string;
    client_id: string;
    client_secret: string;
    client_url: string;
    authorization_url: string;
    scope?: string | undefined;
    extra_body_params?: { [key: string]: string } | undefined;
    tokenExchangeMethod?: "post" | "basicAuthHeader" | undefined;
  } | {
    type: "user_oauth";
    grant_type: string;
    authorization_type?: "basic" | "bearer" | "custom" | undefined;
    custom_header_name?: string | undefined;
    custom_header_prefix?: string | undefined;
  } | {
    type: "keys";
  } | undefined;
  customHeaders?: { [key: string]: string } | undefined;
};

/** `SkillsUpdateExternalTool` — query parameters. */
export type SkillsUpdateExternalToolParams = {
  force?: "true" | undefined;
};

/** `SkillsUpdateExternalTool` — response `data`. */
export type SkillsUpdateExternalToolResponse = SkillsGetExternalToolResponse;

/** `SkillsDeleteExternalTool` — path parameters. */
export type SkillsDeleteExternalToolPathVars = SkillsExternalToolUsagePathVars;

/** `SkillsDeleteExternalTool` — query parameters. */
export type SkillsDeleteExternalToolParams = {
  force?: "true" | undefined;
};

/** `SkillsDeleteExternalTool` — response `data`. */
export type SkillsDeleteExternalToolResponse = {
  deleted: true;
};

/** `SkillsTestExternalTool` — path parameters. */
export type SkillsTestExternalToolPathVars = SkillsExternalToolUsagePathVars;

/** `SkillsTestExternalTool` — request body. */
export type SkillsTestExternalToolBody = {
  operationId: string;
  input: { [key: string]: unknown };
  toolCredentialId?: string | undefined;
};

/** `SkillsTestExternalTool` — response `data`. */
export type SkillsTestExternalToolResponse = {
  status: "success" | "error";
  output: unknown;
  error?: string | undefined;
  executionTimeMs: number;
};

/** `FeatureFlagsRead` — response `data`. */
export type FeatureFlagsReadResponse = {
  flags: { [key: string]: boolean };
};

/** `GoldenConversationCreate` — request body. */
export type GoldenConversationCreateBody = {
  agentId: string;
  deploymentId: string;
  title: string;
  description?: string | undefined;
  variant?: string | undefined;
};

/** `GoldenConversationCreate` — response `data`. */
export type GoldenConversationCreateResponse = {
  id: string;
  agentId: string;
  deploymentId: string;
  title: string;
  description: string | null;
  status: "DRAFT" | "READY" | "ARCHIVED";
  authoringVersionId: string | null;
  hasPendingCandidate: boolean;
  createdAt: string;
  updatedAt: string;
};

/** `GoldenConversationList` — query parameters.
 *
 * Narrower than the contract's inference at `$.agentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type GoldenConversationListParams = {
  agentId?: string | undefined;
};

/** `GoldenConversationList` — response `data`. */
export type GoldenConversationListResponse = {
  id: string;
  agentId: string;
  deploymentId: string;
  title: string;
  description: string | null;
  status: "DRAFT" | "READY" | "ARCHIVED";
  authoringVersionId: string | null;
  hasPendingCandidate: boolean;
  createdAt: string;
  updatedAt: string;
}[];

/** `GoldenConversationGet` — path parameters. */
export type GoldenConversationGetPathVars = {
  conversationId: string;
};

/** `GoldenConversationGet` — response `data`. */
export type GoldenConversationGetResponse = {
  id: string;
  agentId: string;
  deploymentId: string;
  title: string;
  description: string | null;
  status: "DRAFT" | "READY" | "ARCHIVED";
  authoringVersionId: string | null;
  hasPendingCandidate: boolean;
  createdAt: string;
  updatedAt: string;
  turns: {
    id: string;
    conversationId: string;
    index: number;
    role: "USER" | "AGENT";
    content: string;
    toolCalls: {
      name: string;
      input?: unknown;
      output?: unknown;
    }[] | null;
    edited: boolean;
    isCheckpoint: boolean;
    criteria: {
      name: string;
      rubric: string;
      weight?: number | undefined;
    }[] | null;
    createdAt: string;
    updatedAt: string;
  }[];
};

/** `GoldenConversationDelete` — path parameters. */
export type GoldenConversationDeletePathVars = GoldenConversationGetPathVars;

/** `GoldenConversationDelete` — response `data`. */
export type GoldenConversationDeleteResponse = {
  deleted: true;
};

/** `GoldenConversationAddUserTurn` — path parameters. */
export type GoldenConversationAddUserTurnPathVars = GoldenConversationGetPathVars;

/** `GoldenConversationAddUserTurn` — request body. */
export type GoldenConversationAddUserTurnBody = {
  text: string;
};

/** `GoldenConversationAddUserTurn` — response `data`. */
export type GoldenConversationAddUserTurnResponse = {
  id: string;
  conversationId: string;
  index: number;
  role: "USER" | "AGENT";
  content: string;
  toolCalls: {
    name: string;
    input?: unknown;
    output?: unknown;
  }[] | null;
  edited: boolean;
  isCheckpoint: boolean;
  criteria: {
    name: string;
    rubric: string;
    weight?: number | undefined;
  }[] | null;
  createdAt: string;
  updatedAt: string;
};

/** `GoldenConversationGenerate` — path parameters. */
export type GoldenConversationGeneratePathVars = GoldenConversationGetPathVars;

/** `GoldenConversationGenerate` — response `data`. */
export type GoldenConversationGenerateResponse = {
  conversationId: string;
  sessionId: string;
  candidate: {
    content: string;
    toolCalls: {
      name: string;
      input?: unknown;
      output?: unknown;
    }[];
    sessionId: string;
    latencyMs: number | null;
    tokensUsed: {
      input: number;
      output: number;
      total: number;
    } | null;
  };
};

/** `GoldenConversationAccept` — path parameters. */
export type GoldenConversationAcceptPathVars = GoldenConversationGetPathVars;

/** `GoldenConversationAccept` — request body. */
export type GoldenConversationAcceptBody = {
  content?: string | undefined;
};

/** `GoldenConversationAccept` — response `data`. */
export type GoldenConversationAcceptResponse = GoldenConversationAddUserTurnResponse;

/** `GoldenConversationSetTurnContent` — path parameters.
 *
 * Narrower than the contract's inference at `$.index` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type GoldenConversationSetTurnContentPathVars = {
  conversationId: string;
  index: number;
};

/** `GoldenConversationSetTurnContent` — request body. */
export type GoldenConversationSetTurnContentBody = {
  content: string;
};

/** `GoldenConversationSetTurnContent` — response `data`. */
export type GoldenConversationSetTurnContentResponse = GoldenConversationAddUserTurnResponse;

/** `GoldenConversationSetCheckpoint` — path parameters.
 *
 * Narrower than the contract's inference at `$.index` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type GoldenConversationSetCheckpointPathVars = GoldenConversationSetTurnContentPathVars;

/** `GoldenConversationSetCheckpoint` — request body. */
export type GoldenConversationSetCheckpointBody = {
  isCheckpoint: boolean;
  criteria?: {
    name: string;
    rubric: string;
    weight?: number | undefined;
  }[] | null | undefined;
};

/** `GoldenConversationSetCheckpoint` — response `data`. */
export type GoldenConversationSetCheckpointResponse = GoldenConversationAddUserTurnResponse;

/** `GoldenConversationReady` — path parameters. */
export type GoldenConversationReadyPathVars = GoldenConversationGetPathVars;

/** `GoldenConversationReady` — response `data`. */
export type GoldenConversationReadyResponse = GoldenConversationCreateResponse;

/** `HtmlMessageTemplateList` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.deploymentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type HtmlMessageTemplateListParams = {
  search?: string | undefined;
  limit?: number | undefined;
  deploymentId?: string | undefined;
};

/** `HtmlMessageTemplateList` — response `data`.
 *
 * Not asserted equal to the contract at `$.items[].inputSchema{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.items[].inputSchema{value}.properties{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.items[].inputSchema{value}.items[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type HtmlMessageTemplateListResponse = {
  items: {
    id: string;
    name: string;
    description: string | null;
    inputSchema: { [key: string]: V1RecursiveOutput3 } | null;
    endsTurn: boolean;
    deploymentId: string;
    createdAt: string;
    updatedAt: string | null;
  }[];
};

/** `HtmlMessageTemplateGet` — path parameters. */
export type HtmlMessageTemplateGetPathVars = {
  templateId: string;
};

/** `HtmlMessageTemplateGet` — response `data`.
 *
 * Not asserted equal to the contract at `$.inputSchema{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type HtmlMessageTemplateGetResponse = {
  id: string;
  name: string;
  description: string | null;
  htmlContent: string;
  inputSchema: { [key: string]: V1RecursiveOutput3 } | null;
  endsTurn: boolean;
  deploymentId: string;
  createdAt: string;
  updatedAt: string | null;
};

/** `HtmlMessageTemplateCreate` — request body.
 *
 * Not asserted equal to the contract at `$.inputSchema{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.inputSchema{value}.properties{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.inputSchema{value}.items[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type HtmlMessageTemplateCreateBody = {
  name: string;
  description?: string | undefined;
  htmlContent: string;
  inputSchema?: { [key: string]: V1RecursiveInput4 } | undefined;
  endsTurn?: boolean | undefined;
  deploymentId: string;
};

/** `HtmlMessageTemplateCreate` — response `data`.
 *
 * Not asserted equal to the contract at `$.inputSchema{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type HtmlMessageTemplateCreateResponse = HtmlMessageTemplateGetResponse;

/** `HtmlMessageTemplateUpdate` — path parameters. */
export type HtmlMessageTemplateUpdatePathVars = HtmlMessageTemplateGetPathVars;

/** `HtmlMessageTemplateUpdate` — request body.
 *
 * Not asserted equal to the contract at `$.inputSchema{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type HtmlMessageTemplateUpdateBody = {
  name?: string | undefined;
  description?: string | null | undefined;
  htmlContent?: string | undefined;
  inputSchema?: { [key: string]: V1RecursiveInput4 } | null | undefined;
  endsTurn?: boolean | undefined;
};

/** `HtmlMessageTemplateUpdate` — response `data`.
 *
 * Not asserted equal to the contract at `$.inputSchema{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type HtmlMessageTemplateUpdateResponse = HtmlMessageTemplateGetResponse;

/** `HtmlMessageTemplateDelete` — path parameters. */
export type HtmlMessageTemplateDeletePathVars = HtmlMessageTemplateGetPathVars;

/** `HtmlMessageTemplateDelete` — response `data`. */
export type HtmlMessageTemplateDeleteResponse = {
  id: string;
  deleted: true;
};

/** `HtmlMessageTemplateRender` — path parameters. */
export type HtmlMessageTemplateRenderPathVars = HtmlMessageTemplateGetPathVars;

/** `HtmlMessageTemplateRender` — request body. */
export type HtmlMessageTemplateRenderBody = {
  data?: { [key: string]: unknown } | undefined;
};

/** `HtmlMessageTemplateRender` — response `data`. */
export type HtmlMessageTemplateRenderResponse = {
  html: string;
};

/** `HtmlMessageTemplateFill` — path parameters. */
export type HtmlMessageTemplateFillPathVars = HtmlMessageTemplateGetPathVars;

/** `HtmlMessageTemplateFill` — request body. */
export type HtmlMessageTemplateFillBody = {
  context: string;
  model?: string | undefined;
};

/** `HtmlMessageTemplateFill` — response `data`. */
export type HtmlMessageTemplateFillResponse = {
  html: string;
  data: { [key: string]: unknown };
};

/** `IssueList` — query parameters.
 *
 * Narrower than the contract's inference at `$.entityType` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.entityId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type IssueListParams = {
  entityType?: string | undefined;
  entityId?: string | undefined;
};

/** `IssueList` — response `data`. */
export type IssueListResponse = {
  issues: {
    id: string;
    code: string;
    category: string;
    entityType: string;
    entityId: string;
    count: number;
    firstSeenAt: string;
    lastSeenAt: string;
  }[];
};

/** `KnownIssuesForRoute` — query parameters. */
export type KnownIssuesForRouteParams = {
  route: string;
};

/** `KnownIssuesForRoute` — response `data`. */
export type KnownIssuesForRouteResponse = {
  route: string;
  issues: {
    identifier: string;
    title: string;
    status: string;
    url: string;
    updatedAt: string;
  }[];
  capturedAt: string | null;
  polled: boolean;
};

/** `McpServerList` — response `data`. */
export type McpServerListResponse = {
  servers: {
    serverId: string;
    displayName: string;
    url: string;
    transport: "STREAMABLE_HTTP";
    authMode: "NONE" | "HEADER" | "OAUTH";
    lastSyncSucceededAt: string | null;
    lastSyncOutcome: "SUCCEEDED" | "FAILED" | "QUEUED" | null;
    lastSyncErrorCode: "UNREACHABLE" | "EGRESS_REFUSED" | "TIMEOUT" | "TLS_FAILURE" | "HTTP_ERROR" | "AUTHORIZATION_REQUIRED" | "AUTHORIZATION_REJECTED" | "PROTOCOL_VERSION_UNSUPPORTED" | "PROTOCOL_ERROR" | "RESPONSE_TOO_LARGE" | "INVALID_TOOL_LIST" | "DISCOVERY_NOT_QUEUED" | string | null;
    toolCounts: {
      approved: number;
      pendingApproval: number;
      changed: number;
      removed: number;
      rejected: number;
    };
    instructionsApprovalState: "NONE" | "PENDING_APPROVAL" | "APPROVED" | "CHANGED" | "REMOVED";
  }[];
};

/** `McpServerGet` — path parameters. */
export type McpServerGetPathVars = {
  serverId: string;
};

/** `McpServerGet` — response `data`. */
export type McpServerGetResponse = {
  serverId: string;
  displayName: string;
  url: string;
  transport: "STREAMABLE_HTTP";
  authMode: "NONE" | "HEADER" | "OAUTH";
  lastSyncSucceededAt: string | null;
  lastSyncOutcome: "SUCCEEDED" | "FAILED" | "QUEUED" | null;
  lastSyncErrorCode: "UNREACHABLE" | "EGRESS_REFUSED" | "TIMEOUT" | "TLS_FAILURE" | "HTTP_ERROR" | "AUTHORIZATION_REQUIRED" | "AUTHORIZATION_REJECTED" | "PROTOCOL_VERSION_UNSUPPORTED" | "PROTOCOL_ERROR" | "RESPONSE_TOO_LARGE" | "INVALID_TOOL_LIST" | "DISCOVERY_NOT_QUEUED" | string | null;
  toolCounts: {
    approved: number;
    pendingApproval: number;
    changed: number;
    removed: number;
    rejected: number;
  };
  instructionsApprovalState: "NONE" | "PENDING_APPROVAL" | "APPROVED" | "CHANGED" | "REMOVED";
  tools: {
    toolId: string;
    name: string;
    status: "PENDING_APPROVAL" | "APPROVED" | "CHANGED" | "REMOVED" | "REJECTED";
    approvedContract: {
      name: string;
      title?: string | undefined;
      description?: string | undefined;
      inputSchema: {
        type: "object";
        [key: string]: unknown;
      };
      outputSchema?: {
        type: "object";
        [key: string]: unknown;
      } | undefined;
      annotations?: {
        title?: string | undefined;
        readOnlyHint?: boolean | undefined;
        destructiveHint?: boolean | undefined;
        idempotentHint?: boolean | undefined;
        openWorldHint?: boolean | undefined;
        [key: string]: unknown;
      } | undefined;
      [key: string]: unknown;
    } | null;
    approvedSchemaHash: string | null;
    approvedAt: string | null;
  }[];
  drift: {
    added: string[];
    changed: string[];
    removed: string[];
  };
};

/** `McpServerToolCall` — path parameters. */
export type McpServerToolCallPathVars = McpServerGetPathVars;

/** `McpServerToolCall` — request body. */
export type McpServerToolCallBody = {
  toolName: string;
  arguments?: { [key: string]: unknown } | undefined;
  credentialId?: string | undefined;
  accessCardId?: string | undefined;
  cardVariableValues?: { [key: string]: unknown } | undefined;
  expectedSchemaHash?: string | undefined;
};

/** `McpServerToolCall` — response `data`. */
export type McpServerToolCallResponse = {
  toolName: string;
  isError: boolean;
  text: string;
  mediaBlocks: {
    type: "image";
    data: string;
    mimeType: string;
  }[];
};

/** `McpServerSync` — path parameters. */
export type McpServerSyncPathVars = McpServerGetPathVars;

/** `McpServerSync` — response `data`. */
export type McpServerSyncResponse = McpServerGetResponse;

/** `McpRpc` — request body. */
export type McpRpcBody = {
  jsonrpc: "2.0";
  id?: string | number | null | undefined;
  method: string;
  params?: unknown;
};

/** `McpRpc` — response `data`. */
export type McpRpcResponse = {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: {
    code: number;
    message: string;
  } | undefined;
};

/** `MeGet` — response `data`. */
export type MeGetResponse = {
  orgId: string | null;
  orgName: string | null;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  role: string | null;
  idempotentWrites?: string[] | undefined;
};

/** `MeListOrganizations` — response `data`. */
export type MeListOrganizationsResponse = {
  organizationId: string;
  name: string;
  role: string;
}[];

/** `MeNotificationPreferencesGet` — response `data`. */
export type MeNotificationPreferencesGetResponse = {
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
  id: string | null;
  userId: string;
  organizationId: string;
  emailTarget: "USER_EMAIL" | "ORGANIZATION_EMAIL" | "CUSTOM_EMAIL";
  customEmail: string | null;
  createdAt: string;
  updatedAt: string;
};

/** `MeNotificationPreferencesUpdate` — request body. */
export type MeNotificationPreferencesUpdateBody = {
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
  vibeAppFailing?: boolean | undefined;
  apiKeyOwnerDeparted?: boolean | undefined;
  vibeSpendCeilingAlert?: boolean | undefined;
  emailTarget: "USER_EMAIL" | "ORGANIZATION_EMAIL" | "CUSTOM_EMAIL";
  customEmail?: string | null | undefined;
};

/** `MeNotificationPreferencesUpdate` — response `data`. */
export type MeNotificationPreferencesUpdateResponse = MeNotificationPreferencesGetResponse;

/** `ModelList` — response `data`. */
export type ModelListResponse = {
  id: string;
  modelId: string;
  provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ" | "CUSTOM_OPENAI" | "CUSTOM_ANTHROPIC" | "CUSTOM_GOOGLE";
  displayName: string;
  modelName: string;
  contextSize: number | null;
  streaming: boolean;
  thinkingDialect?: "anthropic-legacy" | "anthropic-adaptive" | "openai-reasoning" | "gemini-budget" | "gemini-level" | "kimi-effort" | null | undefined;
  supportsThinking: boolean;
  supportsReasoning: boolean;
  deprecated: boolean;
  source: "system" | "custom";
}[];

/** `CatalogModelList` — query parameters. */
export type CatalogModelListParams = {
  modality?: "TEXT" | "REALTIME_AUDIO" | "TRANSCRIPTION" | "SPEECH" | undefined;
};

/** `CatalogModelList` — response `data`. */
export type CatalogModelListResponse = {
  modelId: string;
  provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
  protocol: "OPENAI_RESPONSES" | "OPENAI_CHAT" | "ANTHROPIC_MESSAGES" | "ANTHROPIC_AGENT_SDK" | "GEMINI_GENERATE" | "GEMINI_DECISIONS" | "MOONSHOT_CHAT" | "TYPESAFE_DECISIONS" | "OPENAI_REALTIME" | "GEMINI_LIVE" | "GPT_LIVE" | "OPENAI_AUDIO_TRANSCRIPTIONS" | "GROQ_AUDIO_TRANSCRIPTIONS" | "ELEVENLABS_TEXT_TO_SPEECH" | "GEMINI_SPEECH" | "GEMINI_LIVE_INTERACTIONS";
  modality: "TEXT" | "REALTIME_AUDIO" | "TRANSCRIPTION" | "SPEECH";
  displayName: string;
  modelDisplayName: string;
  contextSize: number | null;
  enabled: boolean;
  lifecycle: {
    vendorShutdownAt: string | null;
    vendorReplacement: string | null;
    replacementModelId: string | null;
    retiresAt: string | null;
    lifecycleDoc: string | null;
  };
  pricing: {
    billingUnit: "TOKENS";
    inputTokenPrice: number | null;
    outputTokenPrice: number | null;
    cacheReadTokenPrice: number | null;
    cacheWriteTokenPrice: number | null;
    audioInputTokenPrice: number | null;
    audioCacheReadTokenPrice: number | null;
    audioOutputTokenPrice: number | null;
    longContext: {
      thresholdTokens: number;
      inputMultiplier: number;
      cacheMultiplier: number;
      outputMultiplier: number;
    } | null;
  } | {
    billingUnit: "AUDIO_DURATION";
    audioDurationPricePerMinute: string;
    audioMinimumBilledSeconds: number | null;
  } | {
    billingUnit: "CHARACTERS";
    characterPricePer1k: string;
  };
  capabilities: {
    v: 1;
    modality: "TEXT";
    protocol: "OPENAI_RESPONSES";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "OPENAI_CHAT";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "ANTHROPIC_MESSAGES";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "ANTHROPIC_AGENT_SDK";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "GEMINI_GENERATE";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "GEMINI_DECISIONS";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "MOONSHOT_CHAT";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "TYPESAFE_DECISIONS";
  } | {
    v: 1;
    modality: "REALTIME_AUDIO";
    protocol: "OPENAI_REALTIME";
    voices: string[];
    recommendedVoices: string[];
    defaultVoice: string;
    instructions: {
      maxChars: number;
    };
    inputTranscription: {
      defaultModelId: string;
      overridable: boolean;
    };
    session: {
      preambles: boolean;
      reasoningEffort: boolean;
      maxOutputTokens: boolean;
      waitForUser: boolean;
      audioOutputSpeed: boolean;
      tracing: boolean;
    };
  } | {
    v: 1;
    modality: "TRANSCRIPTION";
    protocol: "OPENAI_REALTIME";
    realtimeInput: {
      promptAccepted: boolean;
      languageField: "language" | "languages";
    } | null;
  } | {
    v: 1;
    modality: "REALTIME_AUDIO";
    protocol: "GEMINI_LIVE";
    voices: {
      range: "classic" | "library";
    };
    defaultVoice: string;
    honorsLanguageCode: boolean;
    instructions: {
      softChars: number;
      maxChars: number;
    };
    tunables: {
      thinkingLevel: {
        support: "configurable";
        values: ("minimal" | "low" | "medium" | "high")[];
        providerDefault: "minimal" | "low" | "medium" | "high";
      } | {
        support: "fixed";
        value: "minimal" | "low" | "medium" | "high";
      } | {
        support: "unsupported";
      };
      functionBehavior: {
        support: "configurable";
        values: ("BLOCKING" | "NON_BLOCKING")[];
        providerDefault: "BLOCKING" | "NON_BLOCKING";
      } | {
        support: "fixed";
        value: "BLOCKING" | "NON_BLOCKING";
      } | {
        support: "unsupported";
      };
      functionResponseScheduling: {
        support: "configurable";
        values: ("SILENT" | "WHEN_IDLE" | "INTERRUPT")[];
        providerDefault: "SILENT" | "WHEN_IDLE" | "INTERRUPT";
      } | {
        support: "fixed";
        value: "SILENT" | "WHEN_IDLE" | "INTERRUPT";
      } | {
        support: "unsupported";
      };
      functionResponseWillContinue: {
        support: "configurable";
        values: boolean[];
        providerDefault: boolean;
      } | {
        support: "fixed";
        value: boolean;
      } | {
        support: "unsupported";
      };
      activityHandling: {
        support: "configurable";
        values: ("START_OF_ACTIVITY_INTERRUPTS" | "NO_INTERRUPTION")[];
        providerDefault: "START_OF_ACTIVITY_INTERRUPTS" | "NO_INTERRUPTION";
      } | {
        support: "fixed";
        value: "START_OF_ACTIVITY_INTERRUPTS" | "NO_INTERRUPTION";
      } | {
        support: "unsupported";
      };
      silenceDurationMs: {
        support: "configurable";
      } | {
        support: "unsupported";
      };
      prefixPaddingMs: {
        support: "configurable";
      } | {
        support: "unsupported";
      };
      customVocabulary: {
        support: "configurable";
      } | {
        support: "unsupported";
      };
      inputLanguageCodes: {
        support: "configurable";
      } | {
        support: "unsupported";
      };
    };
    backgroundReasoning: {
      levels: ("minimal" | "low" | "medium" | "high")[];
      tunables: {
        functionBehavior: {
          support: "configurable";
          values: ("BLOCKING" | "NON_BLOCKING")[];
          providerDefault: "BLOCKING" | "NON_BLOCKING";
        } | {
          support: "fixed";
          value: "BLOCKING" | "NON_BLOCKING";
        } | {
          support: "unsupported";
        };
        functionResponseScheduling: {
          support: "configurable";
          values: ("SILENT" | "WHEN_IDLE" | "INTERRUPT")[];
          providerDefault: "SILENT" | "WHEN_IDLE" | "INTERRUPT";
        } | {
          support: "fixed";
          value: "SILENT" | "WHEN_IDLE" | "INTERRUPT";
        } | {
          support: "unsupported";
        };
        functionResponseWillContinue: {
          support: "configurable";
          values: boolean[];
          providerDefault: boolean;
        } | {
          support: "fixed";
          value: boolean;
        } | {
          support: "unsupported";
        };
      };
    } | null;
    defaultTurnDetection: {
      startSensitivity: "unspecified" | "high" | "low";
      endSensitivity: "unspecified" | "high" | "low";
      prefixPaddingMs?: number | undefined;
      silenceDurationMs?: number | undefined;
      interruptResponse: boolean;
    };
    connectionEnd: {
      goAway: "sent";
      firstGoAwayAfterSeconds: number;
      goAwayTimeLeftSeconds: number;
    } | {
      goAway: "not-observed";
    };
  } | {
    v: 1;
    modality: "REALTIME_AUDIO";
    protocol: "GPT_LIVE";
    voices: string[];
    defaultVoice: string;
    delegationPromptStyle: "plain-language" | "spawn-thinking-token";
  } | {
    v: 1;
    modality: "TRANSCRIPTION";
    protocol: "OPENAI_AUDIO_TRANSCRIPTIONS";
    realtimeInput: {
      promptAccepted: boolean;
      languageField: "language" | "languages";
    } | null;
  } | {
    v: 1;
    modality: "TRANSCRIPTION";
    protocol: "GROQ_AUDIO_TRANSCRIPTIONS";
    realtimeInput: null;
  } | {
    v: 1;
    modality: "SPEECH";
    protocol: "ELEVENLABS_TEXT_TO_SPEECH";
  } | {
    v: 1;
    modality: "SPEECH";
    protocol: "GEMINI_SPEECH";
  };
  voice: {
    provider: "openai" | "gemini" | "gpt-live";
    voicesPath: string;
    web: boolean;
    phone: boolean;
  } | null;
}[];

/** `CatalogModelGet` — path parameters. */
export type CatalogModelGetPathVars = {
  modelId: string;
};

/** `CatalogModelGet` — response `data`. */
export type CatalogModelGetResponse = {
  modelId: string;
  provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
  protocol: "OPENAI_RESPONSES" | "OPENAI_CHAT" | "ANTHROPIC_MESSAGES" | "ANTHROPIC_AGENT_SDK" | "GEMINI_GENERATE" | "GEMINI_DECISIONS" | "MOONSHOT_CHAT" | "TYPESAFE_DECISIONS" | "OPENAI_REALTIME" | "GEMINI_LIVE" | "GPT_LIVE" | "OPENAI_AUDIO_TRANSCRIPTIONS" | "GROQ_AUDIO_TRANSCRIPTIONS" | "ELEVENLABS_TEXT_TO_SPEECH" | "GEMINI_SPEECH" | "GEMINI_LIVE_INTERACTIONS";
  modality: "TEXT" | "REALTIME_AUDIO" | "TRANSCRIPTION" | "SPEECH";
  displayName: string;
  modelDisplayName: string;
  contextSize: number | null;
  enabled: boolean;
  lifecycle: {
    vendorShutdownAt: string | null;
    vendorReplacement: string | null;
    replacementModelId: string | null;
    retiresAt: string | null;
    lifecycleDoc: string | null;
  };
  pricing: {
    billingUnit: "TOKENS";
    inputTokenPrice: number | null;
    outputTokenPrice: number | null;
    cacheReadTokenPrice: number | null;
    cacheWriteTokenPrice: number | null;
    audioInputTokenPrice: number | null;
    audioCacheReadTokenPrice: number | null;
    audioOutputTokenPrice: number | null;
    longContext: {
      thresholdTokens: number;
      inputMultiplier: number;
      cacheMultiplier: number;
      outputMultiplier: number;
    } | null;
  } | {
    billingUnit: "AUDIO_DURATION";
    audioDurationPricePerMinute: string;
    audioMinimumBilledSeconds: number | null;
  } | {
    billingUnit: "CHARACTERS";
    characterPricePer1k: string;
  };
  capabilities: {
    v: 1;
    modality: "TEXT";
    protocol: "OPENAI_RESPONSES";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "OPENAI_CHAT";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "ANTHROPIC_MESSAGES";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "ANTHROPIC_AGENT_SDK";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "GEMINI_GENERATE";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "GEMINI_DECISIONS";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "MOONSHOT_CHAT";
  } | {
    v: 1;
    modality: "TEXT";
    protocol: "TYPESAFE_DECISIONS";
  } | {
    v: 1;
    modality: "REALTIME_AUDIO";
    protocol: "OPENAI_REALTIME";
    voices: string[];
    recommendedVoices: string[];
    defaultVoice: string;
    instructions: {
      maxChars: number;
    };
    inputTranscription: {
      defaultModelId: string;
      overridable: boolean;
    };
    session: {
      preambles: boolean;
      reasoningEffort: boolean;
      maxOutputTokens: boolean;
      waitForUser: boolean;
      audioOutputSpeed: boolean;
      tracing: boolean;
    };
  } | {
    v: 1;
    modality: "TRANSCRIPTION";
    protocol: "OPENAI_REALTIME";
    realtimeInput: {
      promptAccepted: boolean;
      languageField: "language" | "languages";
    } | null;
  } | {
    v: 1;
    modality: "REALTIME_AUDIO";
    protocol: "GEMINI_LIVE";
    voices: {
      range: "classic" | "library";
    };
    defaultVoice: string;
    honorsLanguageCode: boolean;
    instructions: {
      softChars: number;
      maxChars: number;
    };
    tunables: {
      thinkingLevel: {
        support: "configurable";
        values: ("minimal" | "low" | "medium" | "high")[];
        providerDefault: "minimal" | "low" | "medium" | "high";
      } | {
        support: "fixed";
        value: "minimal" | "low" | "medium" | "high";
      } | {
        support: "unsupported";
      };
      functionBehavior: {
        support: "configurable";
        values: ("BLOCKING" | "NON_BLOCKING")[];
        providerDefault: "BLOCKING" | "NON_BLOCKING";
      } | {
        support: "fixed";
        value: "BLOCKING" | "NON_BLOCKING";
      } | {
        support: "unsupported";
      };
      functionResponseScheduling: {
        support: "configurable";
        values: ("SILENT" | "WHEN_IDLE" | "INTERRUPT")[];
        providerDefault: "SILENT" | "WHEN_IDLE" | "INTERRUPT";
      } | {
        support: "fixed";
        value: "SILENT" | "WHEN_IDLE" | "INTERRUPT";
      } | {
        support: "unsupported";
      };
      functionResponseWillContinue: {
        support: "configurable";
        values: boolean[];
        providerDefault: boolean;
      } | {
        support: "fixed";
        value: boolean;
      } | {
        support: "unsupported";
      };
      activityHandling: {
        support: "configurable";
        values: ("START_OF_ACTIVITY_INTERRUPTS" | "NO_INTERRUPTION")[];
        providerDefault: "START_OF_ACTIVITY_INTERRUPTS" | "NO_INTERRUPTION";
      } | {
        support: "fixed";
        value: "START_OF_ACTIVITY_INTERRUPTS" | "NO_INTERRUPTION";
      } | {
        support: "unsupported";
      };
      silenceDurationMs: {
        support: "configurable";
      } | {
        support: "unsupported";
      };
      prefixPaddingMs: {
        support: "configurable";
      } | {
        support: "unsupported";
      };
      customVocabulary: {
        support: "configurable";
      } | {
        support: "unsupported";
      };
      inputLanguageCodes: {
        support: "configurable";
      } | {
        support: "unsupported";
      };
    };
    backgroundReasoning: {
      levels: ("minimal" | "low" | "medium" | "high")[];
      tunables: {
        functionBehavior: {
          support: "configurable";
          values: ("BLOCKING" | "NON_BLOCKING")[];
          providerDefault: "BLOCKING" | "NON_BLOCKING";
        } | {
          support: "fixed";
          value: "BLOCKING" | "NON_BLOCKING";
        } | {
          support: "unsupported";
        };
        functionResponseScheduling: {
          support: "configurable";
          values: ("SILENT" | "WHEN_IDLE" | "INTERRUPT")[];
          providerDefault: "SILENT" | "WHEN_IDLE" | "INTERRUPT";
        } | {
          support: "fixed";
          value: "SILENT" | "WHEN_IDLE" | "INTERRUPT";
        } | {
          support: "unsupported";
        };
        functionResponseWillContinue: {
          support: "configurable";
          values: boolean[];
          providerDefault: boolean;
        } | {
          support: "fixed";
          value: boolean;
        } | {
          support: "unsupported";
        };
      };
    } | null;
    defaultTurnDetection: {
      startSensitivity: "unspecified" | "high" | "low";
      endSensitivity: "unspecified" | "high" | "low";
      prefixPaddingMs?: number | undefined;
      silenceDurationMs?: number | undefined;
      interruptResponse: boolean;
    };
    connectionEnd: {
      goAway: "sent";
      firstGoAwayAfterSeconds: number;
      goAwayTimeLeftSeconds: number;
    } | {
      goAway: "not-observed";
    };
  } | {
    v: 1;
    modality: "REALTIME_AUDIO";
    protocol: "GPT_LIVE";
    voices: string[];
    defaultVoice: string;
    delegationPromptStyle: "plain-language" | "spawn-thinking-token";
  } | {
    v: 1;
    modality: "TRANSCRIPTION";
    protocol: "OPENAI_AUDIO_TRANSCRIPTIONS";
    realtimeInput: {
      promptAccepted: boolean;
      languageField: "language" | "languages";
    } | null;
  } | {
    v: 1;
    modality: "TRANSCRIPTION";
    protocol: "GROQ_AUDIO_TRANSCRIPTIONS";
    realtimeInput: null;
  } | {
    v: 1;
    modality: "SPEECH";
    protocol: "ELEVENLABS_TEXT_TO_SPEECH";
  } | {
    v: 1;
    modality: "SPEECH";
    protocol: "GEMINI_SPEECH";
  };
  voice: {
    provider: "openai" | "gemini" | "gpt-live";
    voicesPath: string;
    web: boolean;
    phone: boolean;
  } | null;
};

/** `GptLiveDelegationModelList` — response `data`. */
export type GptLiveDelegationModelListResponse = {
  modelId: string;
  displayName: string;
  pricing: {
    inputTokenPrice: number;
    outputTokenPrice: number;
    cacheReadTokenPrice: number | null;
    cacheWriteTokenPrice: number | null;
  };
  reasoningLevels: ("none" | "minimal" | "low" | "medium" | "high" | "xhigh")[];
  defaultReasoningLevel: "none" | "minimal" | "low" | "medium" | "high" | "xhigh" | null;
}[];

/** `PermissionsListResourceAccess` — path parameters. */
export type PermissionsListResourceAccessPathVars = {
  resourceType: "agent" | "workflow" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "track";
  resourceId: string;
};

/** `PermissionsListResourceAccess` — response `data`. */
export type PermissionsListResourceAccessResponse = {
  permissions: {
    id: string;
    resourceType: "agent" | "workflow" | "knowledge" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "workspace" | "track";
    resourceId: string;
    subjectType: "user" | "group" | "organization" | "api_key" | "role";
    subjectId: string;
    relation: "owner" | "editor" | "viewer";
    grantedByUserId: string | null;
    createdAt: string;
    user: {
      id: string;
      name: string;
    } | null;
    group: {
      id: string;
      name: string;
      memberCount: number;
    } | null;
  }[];
  unlistedReach: "organization" | "type_wide_grant" | "nobody";
};

/** `PermissionsUpdateRelation` — path parameters. */
export type PermissionsUpdateRelationPathVars = PermissionsListResourceAccessPathVars;

/** `PermissionsUpdateRelation` — request body. */
export type PermissionsUpdateRelationBody = {
  subjectType: "user" | "group" | "organization" | "api_key" | "role";
  subjectId: string;
  relation: "owner" | "editor" | "viewer";
};

/** `PermissionsUpdateRelation` — response `data`. */
export type PermissionsUpdateRelationResponse = {
  id: string;
};

/** `PermissionsListAccessible` — path parameters. */
export type PermissionsListAccessiblePathVars = {
  resourceType: "agent" | "workflow" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "track";
};

/** `PermissionsListAccessible` — response `data`. */
export type PermissionsListAccessibleResponse = {
  unrestricted: boolean;
  resourceIds: string[];
};

/** `PermissionsCheck` — request body. */
export type PermissionsCheckBody = {
  resourceType: "agent" | "workflow" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "track";
  resourceId: string;
  requiredRelation?: "owner" | "editor" | "viewer" | undefined;
};

/** `PermissionsCheck` — response `data`. */
export type PermissionsCheckResponse = {
  hasAccess: boolean;
  userRelation: "owner" | "editor" | "viewer" | null;
};

/** `PermissionsGrant` — request body. */
export type PermissionsGrantBody = {
  resourceType: "agent" | "workflow" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "track";
  resourceId: string;
  subjectType: "user" | "group" | "organization" | "api_key" | "role";
  subjectId: string;
  relation: "owner" | "editor" | "viewer";
};

/** `PermissionsGrant` — response `data`. */
export type PermissionsGrantResponse = {
  id: string;
  createdAt: string;
};

/** `PermissionsRevoke` — request body. */
export type PermissionsRevokeBody = {
  resourceType: "agent" | "workflow" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "track";
  resourceId: string | "*";
  subjectType: "user" | "group" | "organization" | "api_key" | "role";
  subjectId: string;
  cascadeSubjectIds?: string[] | undefined;
};

/** `PermissionsRevoke` — response `data`. */
export type PermissionsRevokeResponse = {
  revokedCount: number;
};

/** `PermissionsRevokeImpact` — request body. */
export type PermissionsRevokeImpactBody = {
  resourceType: "agent" | "workflow" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "track";
  resourceId: string | "*";
  subjectType: "user" | "group" | "organization" | "api_key" | "role";
  subjectId: string;
};

/** `PermissionsRevokeImpact` — response `data`. */
export type PermissionsRevokeImpactResponse = {
  directCount: number;
  downstream: {
    id: string;
    resourceType: "agent" | "workflow" | "knowledge" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "workspace" | "track";
    resourceId: string;
    subjectType: "user" | "group" | "organization" | "api_key" | "role";
    subjectId: string;
    relation: "owner" | "editor" | "viewer";
    grantedByUserId: string | null;
    createdAt: string;
  }[];
};

/** `PermissionsGetOrgSettings` — response `data`. */
export type PermissionsGetOrgSettingsResponse = {
  defaultResourceVisibility: "open" | "closed";
  resourceVisibilityByType: Partial<Record<"agent" | "workflow" | "knowledge" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "workspace" | "track", "open" | "closed">>;
  effectiveVisibilityByType: Record<"agent" | "workflow" | "knowledge" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "workspace" | "track", "open" | "closed">;
};

/** `PermissionsUpdateOrgSettings` — request body. */
export type PermissionsUpdateOrgSettingsBody = {
  defaultResourceVisibility: "open" | "closed";
};

/** `PermissionsUpdateOrgSettings` — response `data`. */
export type PermissionsUpdateOrgSettingsResponse = PermissionsGetOrgSettingsResponse;

/** `PermissionsUpdateResourceTypeVisibility` — request body. */
export type PermissionsUpdateResourceTypeVisibilityBody = {
  resourceType: "agent" | "workflow" | "knowledge" | "credential" | "template" | "document" | "deployment" | "feature" | "workspace";
  visibility: "open" | "closed" | null;
};

/** `PermissionsUpdateResourceTypeVisibility` — response `data`. */
export type PermissionsUpdateResourceTypeVisibilityResponse = PermissionsGetOrgSettingsResponse;

/** `PhoneNumberSearchAvailable` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.sms` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.mms` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.voice` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type PhoneNumberSearchAvailableParams = ChannelPhoneNumberSearchAvailableParams;

/** `PhoneNumberSearchAvailable` — response `data`. */
export type PhoneNumberSearchAvailableResponse = ChannelPhoneNumberSearchAvailableResponse;

/** `PhoneNumberBuy` — request body. */
export type PhoneNumberBuyBody = ChannelPhoneNumberBuyBody;

/** `PhoneNumberBuy` — response `data`. */
export type PhoneNumberBuyResponse = ChannelPhoneNumberBuyResponse;

/** `PhoneNumberList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type PhoneNumberListParams = ChannelPhoneNumberListParams;

/** `PhoneNumberList` — response `data`. */
export type PhoneNumberListResponse = ChannelPhoneNumberListResponse;

/** `PhoneNumberList` — one element of the page. */
export type PhoneNumberListItem = ChannelPhoneNumberBuyResponse;

/** `PhoneNumberGet` — path parameters. */
export type PhoneNumberGetPathVars = ChannelPhoneNumberGetPathVars;

/** `PhoneNumberGet` — response `data`. */
export type PhoneNumberGetResponse = ChannelPhoneNumberBuyResponse;

/** `PhoneNumberRelease` — path parameters. */
export type PhoneNumberReleasePathVars = ChannelPhoneNumberGetPathVars;

/** `PhoneNumberRelease` — response `data`. */
export type PhoneNumberReleaseResponse = {
  id: string;
  number: string;
  status: "ACTIVE" | "PENDING_RELEASE" | "RELEASING" | "RELEASED" | "DELETED";
  releasedAt: string | null;
  releasedBy: string | null;
  detachedDeployments: number;
  removedWhatsappSenders: number;
  twilioReleased: boolean;
};

/** `PromptAssistantChat` — request body. */
export type PromptAssistantChatBody = {
  message: string;
  threadId?: string | undefined;
  mode: "agent" | "ai-task";
};

/** `PromptAssistantChat` — response `data`. */
export type PromptAssistantChatResponse = {
  threadId: string;
  response: string;
  status: "in_progress" | "generating" | "completed" | "failed";
};

/** `PromptAssistantListThreads` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type PromptAssistantListThreadsParams = DocumentListChildrenParams;

/** `PromptAssistantListThreads` — response `data`. */
export type PromptAssistantListThreadsResponse = {
  threadId: string;
  mode: string | null;
  status: "in_progress" | "generating" | "completed" | "failed" | "cancelled";
  summary: string;
  createdAt: string;
  updatedAt: string | null;
}[];

/** `PromptAssistantListThreads` — one element of the page. */
export type PromptAssistantListThreadsItem = {
  threadId: string;
  mode: string | null;
  status: "in_progress" | "generating" | "completed" | "failed" | "cancelled";
  summary: string;
  createdAt: string;
  updatedAt: string | null;
};

/** `PromptAssistantGetThread` — path parameters. */
export type PromptAssistantGetThreadPathVars = {
  threadId: string;
};

/** `PromptAssistantGetThread` — response `data`. */
export type PromptAssistantGetThreadResponse = {
  threadId: string;
  status: "in_progress" | "generating" | "completed" | "failed" | "cancelled";
  messages: {
    role: string;
    content: string;
    timestamp: string;
  }[];
  promptResult?: {
    prompt: string;
    name: string;
    description: string;
    input?: {
      type: "json" | "text";
      schema?: { [key: string]: unknown } | undefined;
    } | undefined;
    output?: {
      type: "json" | "text";
      schema?: { [key: string]: unknown } | undefined;
    } | undefined;
    agentFields?: { [key: string]: unknown } | undefined;
  } | undefined;
  createdAt: string;
  updatedAt: string | null;
  progress: {
    state: "in_progress" | "generating" | "completed" | "failed" | "cancelled";
    isTerminal: boolean;
    since: string;
    elapsedSeconds: number;
    lastActivityAt: string;
    serverTime: string;
  };
};

/** `PromptAssistantWaitForThread` — path parameters. */
export type PromptAssistantWaitForThreadPathVars = PromptAssistantGetThreadPathVars;

/** `PromptAssistantWaitForThread` — query parameters.
 *
 * Narrower than the contract's inference at `$.timeoutSeconds` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.afterMessageCount` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type PromptAssistantWaitForThreadParams = {
  timeoutSeconds?: number | undefined;
  afterMessageCount?: number | undefined;
};

/** `PromptAssistantWaitForThread` — response `data`. */
export type PromptAssistantWaitForThreadResponse = {
  outcome: "terminal" | "assistant-replied" | "timed-out";
  waitedMs: number;
  thread: {
    threadId: string;
    status: "in_progress" | "generating" | "completed" | "failed" | "cancelled";
    messages: {
      role: string;
      content: string;
      timestamp: string;
    }[];
    promptResult?: {
      prompt: string;
      name: string;
      description: string;
      input?: {
        type: "json" | "text";
        schema?: { [key: string]: unknown } | undefined;
      } | undefined;
      output?: {
        type: "json" | "text";
        schema?: { [key: string]: unknown } | undefined;
      } | undefined;
      agentFields?: { [key: string]: unknown } | undefined;
    } | undefined;
    createdAt: string;
    updatedAt: string | null;
    progress: {
      state: "in_progress" | "generating" | "completed" | "failed" | "cancelled";
      isTerminal: boolean;
      since: string;
      elapsedSeconds: number;
      lastActivityAt: string;
      serverTime: string;
    };
  };
};

/** `PromptAssistantDeleteThread` — path parameters. */
export type PromptAssistantDeleteThreadPathVars = PromptAssistantGetThreadPathVars;

/** `PromptAssistantDeleteThread` — response `data`. */
export type PromptAssistantDeleteThreadResponse = ChannelWhatsappTemplateDeleteResponse;

/** `PromptEvalRunCreate` — request body. */
export type PromptEvalRunCreateBody = {
  conversationIds: string[];
  checkpoints?: {
    conversationId: string;
    turnIndexes: number[];
  }[] | undefined;
  variants: string[];
  baseline?: string | undefined;
  judge?: {
    model?: string | undefined;
    provider?: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | undefined;
    repetitions?: number | undefined;
  } | undefined;
  name?: string | undefined;
  budgetCapUsdTenThousandths?: number | undefined;
};

/** `PromptEvalRunCreate` — response `data`. */
export type PromptEvalRunCreateResponse = {
  run: {
    id: string;
    agentId: string;
    name: string | null;
    status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED" | "ABORTED";
    abortReason: "USER_REQUESTED" | "BUDGET_CAP" | null;
    candidates: {
      versionId: string;
      variantName: string;
      promptText: string;
    }[];
    baselineVersionId: string | null;
    selection: {
      conversationId: string;
      turnIndexes: number[];
    }[];
    judgeConfig: {
      model: string;
      provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
      repetitions: number;
    };
    rollup: {
      variants: {
        versionId: string;
        name: string;
        isBaseline: boolean;
        caseCount: number;
        scoredCaseCount: number;
        failedCaseCount: number;
        inconclusiveScoreCount: number;
        meanScore: number | null;
        passRate: number | null;
        deltaVsBaseline?: number | undefined;
        conversations: {
          conversationId: string;
          caseCount: number;
          meanScore: number | null;
          passRate: number | null;
        }[];
        cost: {
          totalUsdTenThousandths: number;
          generationUsdTenThousandths: number;
          judgeUsdTenThousandths: number;
        };
      }[];
      cost: {
        totalUsdTenThousandths: number;
        generationUsdTenThousandths: number;
        judgeUsdTenThousandths: number;
      };
    } | null;
    budgetCapUsdTenThousandths: number | null;
    cost: {
      totalUsdTenThousandths: number;
      generationUsdTenThousandths: number;
      judgeUsdTenThousandths: number;
      inputTokens: number;
      outputTokens: number;
    };
    startedAt: string | null;
    completedAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
  warnings: string[];
};

/** `PromptEvalRunPreview` — request body. */
export type PromptEvalRunPreviewBody = {
  conversationIds: string[];
  checkpoints?: {
    conversationId: string;
    turnIndexes: number[];
  }[] | undefined;
  variants: string[];
  baseline?: string | undefined;
  judge?: {
    model?: string | undefined;
    provider?: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | undefined;
    repetitions?: number | undefined;
  } | undefined;
};

/** `PromptEvalRunPreview` — response `data`. */
export type PromptEvalRunPreviewResponse = {
  agentId: string;
  caseCount: number;
  candidates: {
    versionId: string;
    variantName: string;
    promptText: string;
  }[];
  selection: {
    conversationId: string;
    turnIndexes: number[];
  }[];
  warnings: string[];
};

/** `PromptEvalRunList` — query parameters.
 *
 * Narrower than the contract's inference at `$.agentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type PromptEvalRunListParams = {
  agentId?: string | undefined;
};

/** `PromptEvalRunList` — response `data`. */
export type PromptEvalRunListResponse = {
  id: string;
  agentId: string;
  name: string | null;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED" | "ABORTED";
  abortReason: "USER_REQUESTED" | "BUDGET_CAP" | null;
  candidates: {
    versionId: string;
    variantName: string;
    promptText: string;
  }[];
  baselineVersionId: string | null;
  selection: {
    conversationId: string;
    turnIndexes: number[];
  }[];
  judgeConfig: {
    model: string;
    provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
    repetitions: number;
  };
  rollup: {
    variants: {
      versionId: string;
      name: string;
      isBaseline: boolean;
      caseCount: number;
      scoredCaseCount: number;
      failedCaseCount: number;
      inconclusiveScoreCount: number;
      meanScore: number | null;
      passRate: number | null;
      deltaVsBaseline?: number | undefined;
      conversations: {
        conversationId: string;
        caseCount: number;
        meanScore: number | null;
        passRate: number | null;
      }[];
      cost: {
        totalUsdTenThousandths: number;
        generationUsdTenThousandths: number;
        judgeUsdTenThousandths: number;
      };
    }[];
    cost: {
      totalUsdTenThousandths: number;
      generationUsdTenThousandths: number;
      judgeUsdTenThousandths: number;
    };
  } | null;
  budgetCapUsdTenThousandths: number | null;
  cost: {
    totalUsdTenThousandths: number;
    generationUsdTenThousandths: number;
    judgeUsdTenThousandths: number;
    inputTokens: number;
    outputTokens: number;
  };
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}[];

/** `PromptEvalRunGet` — path parameters. */
export type PromptEvalRunGetPathVars = {
  runId: string;
};

/** `PromptEvalRunGet` — response `data`. */
export type PromptEvalRunGetResponse = {
  id: string;
  agentId: string;
  name: string | null;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED" | "ABORTED";
  abortReason: "USER_REQUESTED" | "BUDGET_CAP" | null;
  candidates: {
    versionId: string;
    variantName: string;
    promptText: string;
  }[];
  baselineVersionId: string | null;
  selection: {
    conversationId: string;
    turnIndexes: number[];
  }[];
  judgeConfig: {
    model: string;
    provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
    repetitions: number;
  };
  rollup: {
    variants: {
      versionId: string;
      name: string;
      isBaseline: boolean;
      caseCount: number;
      scoredCaseCount: number;
      failedCaseCount: number;
      inconclusiveScoreCount: number;
      meanScore: number | null;
      passRate: number | null;
      deltaVsBaseline?: number | undefined;
      conversations: {
        conversationId: string;
        caseCount: number;
        meanScore: number | null;
        passRate: number | null;
      }[];
      cost: {
        totalUsdTenThousandths: number;
        generationUsdTenThousandths: number;
        judgeUsdTenThousandths: number;
      };
    }[];
    cost: {
      totalUsdTenThousandths: number;
      generationUsdTenThousandths: number;
      judgeUsdTenThousandths: number;
    };
  } | null;
  budgetCapUsdTenThousandths: number | null;
  cost: {
    totalUsdTenThousandths: number;
    generationUsdTenThousandths: number;
    judgeUsdTenThousandths: number;
    inputTokens: number;
    outputTokens: number;
  };
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** `PromptEvalRunAbort` — path parameters. */
export type PromptEvalRunAbortPathVars = PromptEvalRunGetPathVars;

/** `PromptEvalRunAbort` — response `data`. */
export type PromptEvalRunAbortResponse = PromptEvalRunGetResponse;

/** `PromptEvalRunResults` — path parameters. */
export type PromptEvalRunResultsPathVars = PromptEvalRunGetPathVars;

/** `PromptEvalRunResults` — response `data`. */
export type PromptEvalRunResultsResponse = {
  run: {
    id: string;
    agentId: string;
    name: string | null;
    status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED" | "ABORTED";
    abortReason: "USER_REQUESTED" | "BUDGET_CAP" | null;
    candidates: {
      versionId: string;
      variantName: string;
      promptText: string;
    }[];
    baselineVersionId: string | null;
    selection: {
      conversationId: string;
      turnIndexes: number[];
    }[];
    judgeConfig: {
      model: string;
      provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
      repetitions: number;
    };
    rollup: {
      variants: {
        versionId: string;
        name: string;
        isBaseline: boolean;
        caseCount: number;
        scoredCaseCount: number;
        failedCaseCount: number;
        inconclusiveScoreCount: number;
        meanScore: number | null;
        passRate: number | null;
        deltaVsBaseline?: number | undefined;
        conversations: {
          conversationId: string;
          caseCount: number;
          meanScore: number | null;
          passRate: number | null;
        }[];
        cost: {
          totalUsdTenThousandths: number;
          generationUsdTenThousandths: number;
          judgeUsdTenThousandths: number;
        };
      }[];
      cost: {
        totalUsdTenThousandths: number;
        generationUsdTenThousandths: number;
        judgeUsdTenThousandths: number;
      };
    } | null;
    budgetCapUsdTenThousandths: number | null;
    cost: {
      totalUsdTenThousandths: number;
      generationUsdTenThousandths: number;
      judgeUsdTenThousandths: number;
      inputTokens: number;
      outputTokens: number;
    };
    startedAt: string | null;
    completedAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
  rollup: {
    variants: {
      versionId: string;
      name: string;
      isBaseline: boolean;
      caseCount: number;
      scoredCaseCount: number;
      failedCaseCount: number;
      inconclusiveScoreCount: number;
      meanScore: number | null;
      passRate: number | null;
      deltaVsBaseline?: number | undefined;
      conversations: {
        conversationId: string;
        caseCount: number;
        meanScore: number | null;
        passRate: number | null;
      }[];
      cost: {
        totalUsdTenThousandths: number;
        generationUsdTenThousandths: number;
        judgeUsdTenThousandths: number;
      };
    }[];
    cost: {
      totalUsdTenThousandths: number;
      generationUsdTenThousandths: number;
      judgeUsdTenThousandths: number;
    };
  } | null;
  cases: {
    id: string;
    runId: string;
    versionId: string;
    variantName: string | null;
    conversationId: string;
    turnIndex: number;
    status: "PENDING" | "RUNNING" | "JUDGED" | "FAILED" | "SKIPPED";
    failureReason: string | null;
    latencyMs: number | null;
    costUsdTenThousandths: number;
    createdAt: string;
    updatedAt: string;
    scores: {
      id: string;
      caseId: string;
      criterion: string;
      score: number;
      verdict: "PASS" | "FAIL" | "INCONCLUSIVE";
      reasoning: string;
      model: string;
      repetition: number;
      createdAt: string;
    }[];
  }[];
};

/** `PromptEvalRunCaseGet` — path parameters. */
export type PromptEvalRunCaseGetPathVars = {
  runId: string;
  caseId: string;
};

/** `PromptEvalRunCaseGet` — response `data`. */
export type PromptEvalRunCaseGetResponse = {
  id: string;
  runId: string;
  versionId: string;
  variantName: string | null;
  conversationId: string;
  turnIndex: number;
  status: "PENDING" | "RUNNING" | "JUDGED" | "FAILED" | "SKIPPED";
  failureReason: string | null;
  latencyMs: number | null;
  costUsdTenThousandths: number;
  createdAt: string;
  updatedAt: string;
  goldenSnapshot: {
    content: string;
    toolCalls: {
      name: string;
      input?: unknown;
      output?: unknown;
    }[];
    prefix: {
      role: "USER" | "AGENT";
      content: string;
    }[];
  };
  candidate: {
    content: string;
    toolCalls: {
      name: string;
      input?: unknown;
      output?: unknown;
    }[];
    sessionId: string;
  } | null;
  promptText: string | null;
  scores: {
    id: string;
    caseId: string;
    criterion: string;
    score: number;
    verdict: "PASS" | "FAIL" | "INCONCLUSIVE";
    reasoning: string;
    model: string;
    repetition: number;
    createdAt: string;
  }[];
};

/** `PromptVariantList` — path parameters. */
export type PromptVariantListPathVars = AgentCollectionListPathVars;

/** `PromptVariantList` — query parameters.
 *
 * Narrower than the contract's inference at `$.includeArchived` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type PromptVariantListParams = {
  includeArchived?: boolean | "0" | "1" | "true" | "false" | undefined;
};

/** `PromptVariantList` — response `data`. */
export type PromptVariantListResponse = {
  id: string;
  agentId: string;
  name: string;
  isMain: boolean;
  status: "ACTIVE" | "ARCHIVED";
  forkedFromVersionId: string | null;
  versionCount: number;
  tipVersionId: string | null;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
}[];

/** `PromptVariantCreate` — path parameters. */
export type PromptVariantCreatePathVars = AgentCollectionListPathVars;

/** `PromptVariantCreate` — request body. */
export type PromptVariantCreateBody = {
  name: string;
  fromVersionId?: string | undefined;
};

/** `PromptVariantCreate` — response `data`. */
export type PromptVariantCreateResponse = {
  id: string;
  agentId: string;
  name: string;
  isMain: boolean;
  status: "ACTIVE" | "ARCHIVED";
  forkedFromVersionId: string | null;
  versionCount: number;
  tipVersionId: string | null;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
};

/** `PromptVariantRename` — path parameters. */
export type PromptVariantRenamePathVars = {
  agentId: string;
  variantRef: string;
};

/** `PromptVariantRename` — request body. */
export type PromptVariantRenameBody = {
  name: string;
};

/** `PromptVariantRename` — response `data`. */
export type PromptVariantRenameResponse = PromptVariantCreateResponse;

/** `PromptVariantArchive` — path parameters. */
export type PromptVariantArchivePathVars = PromptVariantRenamePathVars;

/** `PromptVariantArchive` — response `data`. */
export type PromptVariantArchiveResponse = PromptVariantCreateResponse;

/** `PromptVariantFork` — path parameters. */
export type PromptVariantForkPathVars = PromptVariantRenamePathVars;

/** `PromptVariantFork` — request body. */
export type PromptVariantForkBody = {
  name: string;
};

/** `PromptVariantFork` — response `data`. */
export type PromptVariantForkResponse = PromptVariantCreateResponse;

/** `PromptVariantPromote` — path parameters. */
export type PromptVariantPromotePathVars = PromptVariantRenamePathVars;

/** `PromptVariantPromote` — request body. */
export type PromptVariantPromoteBody = {
  publish?: boolean | undefined;
};

/** `PromptVariantPromote` — response `data`. */
export type PromptVariantPromoteResponse = {
  newMainVersionId: string;
  mainVariantId: string;
  ordinal: number;
  sourceVersionId: string;
  published: boolean;
};

/** `PromptVariantSaveVersion` — path parameters. */
export type PromptVariantSaveVersionPathVars = PromptVariantRenamePathVars;

/** `PromptVariantSaveVersion` — request body. */
export type PromptVariantSaveVersionBody = {
  prompt?: string | undefined;
  inboundCallPrompt?: string | null | undefined;
  outboundCallPrompt?: string | null | undefined;
  name?: string | undefined;
  description?: string | undefined;
};

/** `PromptVariantSaveVersion` — response `data`. */
export type PromptVariantSaveVersionResponse = {
  id: string;
  variantId: string;
  variantName: string;
  ordinal: number;
  type: "AUTO" | "CHECKPOINT";
  name: string | null;
  promotedFromVersionId: string | null;
  isProduction: boolean;
  createdAt: string;
  createdBy: string | null;
};

/** `PromptVariantVersionList` — path parameters. */
export type PromptVariantVersionListPathVars = PromptVariantRenamePathVars;

/** `PromptVariantVersionList` — response `data`. */
export type PromptVariantVersionListResponse = {
  id: string;
  variantId: string;
  variantName: string;
  ordinal: number;
  type: "AUTO" | "CHECKPOINT";
  name: string | null;
  promotedFromVersionId: string | null;
  isProduction: boolean;
  createdAt: string;
  createdBy: string | null;
}[];

/** `PromptGraph` — path parameters. */
export type PromptGraphPathVars = AgentCollectionListPathVars;

/** `PromptGraph` — response `data`. */
export type PromptGraphResponse = {
  nodes: {
    id: string;
    variantId: string;
    variantName: string;
    isMain: boolean;
    ordinal: number;
    type: "AUTO" | "CHECKPOINT";
    name: string | null;
    promotedFromVersionId: string | null;
    isProduction: boolean;
    createdAt: string;
  }[];
  edges: {
    kind: "fork" | "promote";
    from: string;
    to: string;
  }[];
};

/** `PromptCompare` — path parameters. */
export type PromptComparePathVars = AgentCollectionListPathVars;

/** `PromptCompare` — query parameters. */
export type PromptCompareParams = {
  a: string;
  b: string;
};

/** `PromptCompare` — response `data`. */
export type PromptCompareResponse = {
  a: {
    ref: string;
    versionId: string;
    variantName: string;
    ordinal: number;
  };
  b: {
    ref: string;
    versionId: string;
    variantName: string;
    ordinal: number;
  };
  changes: {
    prompt: "main" | "inboundCall" | "outboundCall";
    op: "add" | "remove";
    line: number;
    text: string;
  }[];
};

/** `RolesList` — response `data`. */
export type RolesListResponse = {
  roles: {
    id: string;
    organizationId: string;
    name: string;
    jobDescription: string | null;
    ownerUserId: string | null;
    createdAt: string;
    updatedAt: string;
    pausedAt: string | null;
    pausedByUserId: string | null;
  }[];
  readiness: {
    permissionSets: "READY" | "PENDING";
    owner: "READY" | "ABSENT";
    roleId: string;
  }[];
};

/** `RolesGet` — path parameters. */
export type RolesGetPathVars = {
  roleId: string;
};

/** `RolesGet` — response `data`. */
export type RolesGetResponse = {
  role: {
    id: string;
    organizationId: string;
    name: string;
    jobDescription: string | null;
    ownerUserId: string | null;
    createdAt: string;
    updatedAt: string;
    pausedAt: string | null;
    pausedByUserId: string | null;
  };
  readiness: {
    permissionSets: "READY" | "PENDING";
    owner: "READY" | "ABSENT";
  };
};

/** `RolesListResources` — path parameters. */
export type RolesListResourcesPathVars = RolesGetPathVars;

/** `RolesListResources` — response `data`. */
export type RolesListResourcesResponse = {
  resources: {
    resourceType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template";
    resourceId: string;
  }[];
};

/** `RolesListMembers` — path parameters. */
export type RolesListMembersPathVars = RolesGetPathVars;

/** `RolesListMembers` — response `data`. */
export type RolesListMembersResponse = {
  roleId: string;
  ownerUserId: string | null;
  admins: {
    id: string;
    roleId: string;
    organizationId: string;
    userId: string;
    tier: "ADMIN" | "MEMBER";
    addedByUserId: string | null;
    createdAt: string;
  }[];
  members: {
    id: string;
    roleId: string;
    organizationId: string;
    userId: string;
    tier: "ADMIN" | "MEMBER";
    addedByUserId: string | null;
    createdAt: string;
  }[];
};

/** `RolesListPermissionSets` — path parameters. */
export type RolesListPermissionSetsPathVars = RolesGetPathVars;

/** `RolesListPermissionSets` — response `data`. */
export type RolesListPermissionSetsResponse = {
  permissionSets: {
    id: string;
    roleId: string;
    key: "maintainer" | "member" | null;
    name: string;
    isSystem: boolean;
    resourceRelation: "owner" | "editor" | "viewer" | null;
    position: number;
    capabilities: ("role.create" | "role.view" | "role.update" | "role.delete" | "role.pause" | "role.resume" | "team.view" | "team.manage" | "group.view" | "group.manage" | "resource.view" | "resource.attach" | "resource.detach" | "collection_grant.view" | "collection_grant.manage" | "workspace_grant.view" | "workspace_grant.manage" | "external_tool_grant.view" | "external_tool_grant.manage" | "coverage.view" | "coverage.manage" | "board.view" | "board.manage" | "access_request.view" | "access_request.create" | "access_request.review")[];
    surfaces: ("*" | "inbox" | "playground" | "agents" | "workflows" | "contacts" | "deployments" | "documents" | "tools" | "knowledge" | "cue" | "customer_views" | "workspaces" | "apps" | "overview" | "live_call_monitor")[];
    memberCount: number;
    createdAt: string;
    updatedAt: string;
  }[];
};

/** `RolesListCollectionGrants` — path parameters. */
export type RolesListCollectionGrantsPathVars = RolesGetPathVars;

/** `RolesListCollectionGrants` — response `data`. */
export type RolesListCollectionGrantsResponse = {
  grants: {
    id: string;
    roleId: string;
    organizationId: string;
    collectionId: string;
    createdAt: string;
  }[];
};

/** `RolesListWorkspaceGrants` — path parameters. */
export type RolesListWorkspaceGrantsPathVars = RolesGetPathVars;

/** `RolesListWorkspaceGrants` — response `data`. */
export type RolesListWorkspaceGrantsResponse = {
  grants: {
    id: string;
    roleId: string;
    organizationId: string;
    workspaceId: string;
    createdAt: string;
  }[];
};

/** `RolesListAccessRequests` — path parameters. */
export type RolesListAccessRequestsPathVars = RolesGetPathVars;

/** `RolesListAccessRequests` — query parameters.
 *
 * Narrower than the contract's inference at `$.status` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type RolesListAccessRequestsParams = {
  status?: "PENDING" | "APPROVED" | "REJECTED" | undefined;
};

/** `RolesListAccessRequests` — response `data`. */
export type RolesListAccessRequestsResponse = {
  requests: {
    id: string;
    roleId: string;
    organizationId: string;
    requestedByUserId: string;
    resourceType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template";
    resourceId: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    note: string | null;
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
  }[];
};

/** `RolesGetCoverage` — path parameters. */
export type RolesGetCoveragePathVars = RolesGetPathVars;

/** `RolesGetCoverage` — response `data`. */
export type RolesGetCoverageResponse = {
  roleId: string;
  source: "TASKS" | "WORKLOAD";
  tasks: {
    currency: string | null;
    tasks: readonly {
      taskId: string;
      state: "AUTOMATED" | "PROPOSED" | "PEOPLE";
      timed: boolean;
      runsPerYear: number | null;
      minutesByHand: number | null;
      minutesWithSystem: number | null;
      minutesNow: number | null;
      hoursBefore: number | null;
      hoursNow: number | null;
      hoursSaved: number | null;
      hoursProposed: number | null;
      hourlyRate: number | null;
      rateSource: "PEOPLE_LINES" | "MEDIAN" | null;
      costSaved: number | null;
      costProposed: number | null;
      unpricedHours: number | null;
      revenue: number | null;
      peopleCost: number | null;
      toolCost: number | null;
      incomplete: readonly ("costSaved" | "costProposed" | "revenue" | "peopleCost" | "toolCost")[];
      systems: readonly {
        resourceType: string;
        resourceId: string;
        roleResourceId: string | null;
        lifecycle: "BUILDING" | "LIVE" | "RETIRED" | null;
      }[];
    }[];
    totals: {
      tasks: number;
      timed: number;
      automated: number;
      proposed: number;
      people: number;
      runsPerYear: number | null;
      hoursBefore: number | null;
      hoursNow: number | null;
      hoursSaved: number | null;
      hoursProposed: number | null;
      automatedShare: number | null;
      costSaved: number | null;
      costProposed: number | null;
      savedHourlyRate: number | null;
      unpricedHours: number | null;
      revenue: number | null;
      cumulativeImpact: number | null;
      cumulativeImpactWithProposals: number | null;
      peopleCost: number | null;
      toolCost: number | null;
      incomplete: readonly ("costSaved" | "costProposed" | "revenue" | "peopleCost" | "toolCost" | "cumulativeImpact" | "cumulativeImpactWithProposals")[];
    };
    scopeRates: {
      lines: readonly {
        scopeLineId: string;
        yearlyCost: number | null;
        yearlyHours: number | null;
        hourlyRate: number | null;
      }[];
      medianRate: number | null;
    };
  };
  coverage: {
    kind: "not-modelled";
    reason: "NO_WORKLOAD_MODEL" | "NO_WORKING_TIME_MODEL" | "WORKING_TIME_MODEL_INVALID" | "WORKLOAD_MODEL_INVALID" | "WORKLOAD_WRONG_DIMENSION" | "WORKLOAD_ZERO_HOURS" | "WORKLOAD_NEGATIVE_HOURS" | "WORKLOAD_WRONG_PERIOD_BASIS" | "RATIO_NOT_FINITE";
  } | {
    kind: "modelled";
    ratio: number;
  };
  workloadPersonHours: number | null;
  impactPersonHours: number;
  impactPersonHoursByLifecycle: Record<"BUILDING" | "LIVE" | "RETIRED", number>;
  contributions: readonly {
    id: string;
    resourceType: string;
    resourceId: string;
    lifecycle: "BUILDING" | "LIVE" | "RETIRED";
    personHours: number | null;
    formula: {
      version: 1;
      inputs: {
        key: string;
        value: number;
        dimension: {
          time: number;
          person: number;
          event: number;
          money: number;
        };
        timeUnit?: "minute" | "hour" | "day" | "week" | "month" | "year" | undefined;
        perPeriod?: "minute" | "hour" | "day" | "week" | "month" | "year" | undefined;
        label?: string | undefined;
      }[];
      steps: {
        fn: "add" | "sub" | "mul" | "div" | "min" | "max";
        args: ({
          kind: "input";
          key: string;
        } | {
          kind: "step";
          index: number;
        })[];
        label?: string | undefined;
      }[];
      result: {
        kind: "input";
        key: string;
      } | {
        kind: "step";
        index: number;
      };
    } | null;
    failure: {
      code: "DIVISION_BY_ZERO" | "NON_FINITE" | "DIMENSION_MISMATCH" | "EXPONENT_OUT_OF_RANGE" | "PERIOD_BASIS_MISMATCH" | "PERIOD_BASIS_OUT_OF_RANGE" | "UNRESOLVED_REFERENCE";
      message: string;
      at: {
        kind: "input";
        key: string;
      } | {
        kind: "step";
        index: number;
        fn: "add" | "sub" | "mul" | "div" | "min" | "max";
      } | {
        kind: "result";
      };
    } | null;
    measuredInputKeys: readonly string[];
    basis: "ESTIMATED" | "MIXED" | "MEASURED";
    revenue: {
      kind: "absent";
    } | {
      kind: "amount";
      amount: number;
    } | {
      kind: "failed";
      failure: {
        code: "DIVISION_BY_ZERO" | "NON_FINITE" | "DIMENSION_MISMATCH" | "EXPONENT_OUT_OF_RANGE" | "PERIOD_BASIS_MISMATCH" | "PERIOD_BASIS_OUT_OF_RANGE" | "UNRESOLVED_REFERENCE";
        message: string;
        at: {
          kind: "input";
          key: string;
        } | {
          kind: "step";
          index: number;
          fn: "add" | "sub" | "mul" | "div" | "min" | "max";
        } | {
          kind: "result";
        };
      } | null;
    };
    cost: {
      kind: "absent";
    } | {
      kind: "amount";
      amount: number;
    } | {
      kind: "failed";
      failure: {
        code: "DIVISION_BY_ZERO" | "NON_FINITE" | "DIMENSION_MISMATCH" | "EXPONENT_OUT_OF_RANGE" | "PERIOD_BASIS_MISMATCH" | "PERIOD_BASIS_OUT_OF_RANGE" | "UNRESOLVED_REFERENCE";
        message: string;
        at: {
          kind: "input";
          key: string;
        } | {
          kind: "step";
          index: number;
          fn: "add" | "sub" | "mul" | "div" | "min" | "max";
        } | {
          kind: "result";
        };
      } | null;
    };
    savingsProjection: {
      kind: "unavailable";
      reason: "NO_CURRENCY" | "NO_WORKLOAD_COST" | "NEGATIVE_WORKLOAD_COST" | "NO_WORKLOAD_HOURS" | "RATE_NOT_FINITE" | "AMOUNT_NOT_FINITE" | "IMPACT_HOURS_UNAVAILABLE";
    } | {
      kind: "projected";
      amount: number;
      currency: string;
      ratePerHour: number;
    };
  }[];
  measuredInputKeys: readonly string[];
  basis: "ESTIMATED" | "MIXED" | "MEASURED";
  integrity: {
    status: "OK" | "DEGRADED";
    warnings: readonly {
      code: "WORKING_TIME_MODEL_INVALID" | "WORKLOAD_MODEL_INVALID" | "WORKLOAD_WRONG_DIMENSION" | "WORKLOAD_ZERO_HOURS" | "WORKLOAD_NEGATIVE_HOURS" | "WORKLOAD_WRONG_PERIOD_BASIS" | "IMPACT_WRONG_PERIOD_BASIS" | "IMPACT_INADMISSIBLE_PERIOD_BASIS" | "RATIO_NOT_FINITE" | "IMPACT_MODEL_INVALID" | "IMPACT_WRONG_DIMENSION" | "RATIO_EXCEEDS_ONE" | "RATIO_BELOW_ZERO" | "WORKLOAD_MONEY_MODEL_INVALID" | "WORKLOAD_MONEY_WRONG_DIMENSION" | "WORKLOAD_MONEY_INADMISSIBLE_PERIOD_BASIS" | "WORKLOAD_MONEY_WRONG_PERIOD_BASIS" | "IMPACT_MONEY_MODEL_INVALID" | "IMPACT_MONEY_WRONG_DIMENSION" | "IMPACT_MONEY_INADMISSIBLE_PERIOD_BASIS" | "IMPACT_MONEY_WRONG_PERIOD_BASIS" | "TASK_MONEY_INCOMPLETE";
      severity: "error" | "warning";
      subject: {
        kind: "workingTime";
      } | {
        kind: "workload";
      } | {
        kind: "impact";
        id: string;
      } | {
        kind: "ratio";
      } | {
        kind: "workloadMoney";
        term: "revenue" | "cost";
      } | {
        kind: "impactMoney";
        id: string;
        term: "revenue" | "cost";
      };
      message: string;
    }[];
  };
  workingTime: {
    hoursPerDay: {
      value: number;
      origin: "ORGANIZATION" | "ROLE";
    };
    daysPerWeek: {
      value: number;
      origin: "ORGANIZATION" | "ROLE";
    };
    workingWeeksPerYear: {
      value: number;
      origin: "ORGANIZATION" | "ROLE";
    };
  } | null;
  workload: {
    version: 1;
    inputs: {
      key: string;
      value: number;
      dimension: {
        time: number;
        person: number;
        event: number;
        money: number;
      };
      timeUnit?: "minute" | "hour" | "day" | "week" | "month" | "year" | undefined;
      perPeriod?: "minute" | "hour" | "day" | "week" | "month" | "year" | undefined;
      label?: string | undefined;
    }[];
    steps: {
      fn: "add" | "sub" | "mul" | "div" | "min" | "max";
      args: ({
        kind: "input";
        key: string;
      } | {
        kind: "step";
        index: number;
      })[];
      label?: string | undefined;
    }[];
    result: {
      kind: "input";
      key: string;
    } | {
      kind: "step";
      index: number;
    };
  } | null;
  money: {
    kind: "not-modelled";
    reason: "NO_CURRENCY";
  } | {
    kind: "modelled";
    currency: string;
    totals: {
      workloadCost: number | null;
      workloadRevenue: number | null;
      revenue: number;
      cost: number;
      net: number;
    };
  };
  savingsProjection: {
    kind: "unavailable";
    reason: "NO_CURRENCY" | "NO_WORKLOAD_COST" | "NEGATIVE_WORKLOAD_COST" | "NO_WORKLOAD_HOURS" | "RATE_NOT_FINITE" | "AMOUNT_NOT_FINITE" | "IMPACT_HOURS_UNAVAILABLE";
  } | {
    kind: "projected";
    amount: number;
    currency: string;
    ratePerHour: number;
  };
  unmodelledSystems: readonly {
    id: string;
    resourceType: string;
    resourceId: string;
    lifecycle: "BUILDING" | "LIVE" | "RETIRED";
    reason: "NO_IMPACT_MODEL";
  }[];
  grantedSystems: {
    collections: number;
    workspaces: number;
    externalTools: number;
  };
};

/** `RoleJobTypesList` — response `data`. */
export type RoleJobTypesListResponse = {
  jobTypes: {
    name: string;
    basis: "SALARY" | "HOURLY" | "SEAT" | "DAY" | "UNIT" | "FIXED" | "CREDIT" | "CUSTOM";
    group: "PEOPLE" | "PARTNERS" | "PLATFORM" | "CREDITS";
    category: string;
    quantityUnit: string;
    note: string | null;
    fte: number | null;
    parts: {
      key: string;
      label: string;
      unit: string;
      source: {
        kind: "variable";
        variable: string;
      } | {
        kind: "fixed";
        value: number;
      };
    }[];
    costExpression: string | null;
    hoursExpression: string | null;
    revenueExpression: string | null;
    id: string;
    position: number;
    updatedAt: string;
  }[];
  unreadable: string[];
};

/** `RolesCreateCollectionGrant` — path parameters. */
export type RolesCreateCollectionGrantPathVars = RolesGetPathVars;

/** `RolesCreateCollectionGrant` — request body. */
export type RolesCreateCollectionGrantBody = {
  collectionId: string;
};

/** `RolesCreateCollectionGrant` — response `data`. */
export type RolesCreateCollectionGrantResponse = {
  grant: {
    id: string;
    roleId: string;
    organizationId: string;
    collectionId: string;
    createdAt: string;
  };
};

/** `RolesDeleteCollectionGrant` — path parameters. */
export type RolesDeleteCollectionGrantPathVars = {
  roleId: string;
  grantId: string;
};

/** `RolesDeleteCollectionGrant` — response `data`. */
export type RolesDeleteCollectionGrantResponse = {
  removed: boolean;
};

/** `RolesCreateWorkspaceGrant` — path parameters. */
export type RolesCreateWorkspaceGrantPathVars = RolesGetPathVars;

/** `RolesCreateWorkspaceGrant` — request body. */
export type RolesCreateWorkspaceGrantBody = {
  workspaceId: string;
};

/** `RolesCreateWorkspaceGrant` — response `data`. */
export type RolesCreateWorkspaceGrantResponse = {
  grant: {
    id: string;
    roleId: string;
    organizationId: string;
    workspaceId: string;
    createdAt: string;
  };
};

/** `RolesDeleteWorkspaceGrant` — path parameters. */
export type RolesDeleteWorkspaceGrantPathVars = {
  roleId: string;
  grantId: string;
};

/** `RolesDeleteWorkspaceGrant` — response `data`. */
export type RolesDeleteWorkspaceGrantResponse = {
  removed: boolean;
};

/** `RolesCreatePermissionSet` — path parameters. */
export type RolesCreatePermissionSetPathVars = RolesGetPathVars;

/** `RolesCreatePermissionSet` — request body. */
export type RolesCreatePermissionSetBody = {
  name: string;
  resourceRelation?: "owner" | "editor" | "viewer" | null | undefined;
  capabilities?: ("role.create" | "role.view" | "role.update" | "role.delete" | "role.pause" | "role.resume" | "team.view" | "team.manage" | "group.view" | "group.manage" | "resource.view" | "resource.attach" | "resource.detach" | "collection_grant.view" | "collection_grant.manage" | "workspace_grant.view" | "workspace_grant.manage" | "external_tool_grant.view" | "external_tool_grant.manage" | "coverage.view" | "coverage.manage" | "board.view" | "board.manage" | "access_request.view" | "access_request.create" | "access_request.review")[] | undefined;
  surfaces: ("*" | "inbox" | "playground" | "agents" | "workflows" | "contacts" | "deployments" | "documents" | "tools" | "knowledge" | "cue" | "customer_views" | "workspaces" | "apps" | "overview" | "live_call_monitor")[];
};

/** `RolesCreatePermissionSet` — response `data`. */
export type RolesCreatePermissionSetResponse = {
  permissionSet: {
    id: string;
    roleId: string;
    key: "maintainer" | "member" | null;
    name: string;
    isSystem: boolean;
    resourceRelation: "owner" | "editor" | "viewer" | null;
    position: number;
    capabilities: ("role.create" | "role.view" | "role.update" | "role.delete" | "role.pause" | "role.resume" | "team.view" | "team.manage" | "group.view" | "group.manage" | "resource.view" | "resource.attach" | "resource.detach" | "collection_grant.view" | "collection_grant.manage" | "workspace_grant.view" | "workspace_grant.manage" | "external_tool_grant.view" | "external_tool_grant.manage" | "coverage.view" | "coverage.manage" | "board.view" | "board.manage" | "access_request.view" | "access_request.create" | "access_request.review")[];
    surfaces: ("*" | "inbox" | "playground" | "agents" | "workflows" | "contacts" | "deployments" | "documents" | "tools" | "knowledge" | "cue" | "customer_views" | "workspaces" | "apps" | "overview" | "live_call_monitor")[];
    memberCount: number;
    createdAt: string;
    updatedAt: string;
  };
  resourceReach: "capability_only" | "no_surface" | "every_surface" | "listed_surfaces";
};

/** `RolesUpdatePermissionSet` — path parameters. */
export type RolesUpdatePermissionSetPathVars = {
  roleId: string;
  permissionSetId: string;
};

/** `RolesUpdatePermissionSet` — request body. */
export type RolesUpdatePermissionSetBody = {
  name?: string | undefined;
  resourceRelation?: "owner" | "editor" | "viewer" | null | undefined;
  capabilities?: ("role.create" | "role.view" | "role.update" | "role.delete" | "role.pause" | "role.resume" | "team.view" | "team.manage" | "group.view" | "group.manage" | "resource.view" | "resource.attach" | "resource.detach" | "collection_grant.view" | "collection_grant.manage" | "workspace_grant.view" | "workspace_grant.manage" | "external_tool_grant.view" | "external_tool_grant.manage" | "coverage.view" | "coverage.manage" | "board.view" | "board.manage" | "access_request.view" | "access_request.create" | "access_request.review")[] | undefined;
  surfaces?: ("*" | "inbox" | "playground" | "agents" | "workflows" | "contacts" | "deployments" | "documents" | "tools" | "knowledge" | "cue" | "customer_views" | "workspaces" | "apps" | "overview" | "live_call_monitor")[] | undefined;
};

/** `RolesUpdatePermissionSet` — response `data`. */
export type RolesUpdatePermissionSetResponse = RolesCreatePermissionSetResponse;

/** `RolesDeletePermissionSet` — path parameters. */
export type RolesDeletePermissionSetPathVars = RolesUpdatePermissionSetPathVars;

/** `RolesDeletePermissionSet` — response `data`. */
export type RolesDeletePermissionSetResponse = {
  removed: boolean;
};

/** `RoleAccessRequestsCreate` — path parameters. */
export type RoleAccessRequestsCreatePathVars = RolesGetPathVars;

/** `RoleAccessRequestsCreate` — request body. */
export type RoleAccessRequestsCreateBody = {
  resourceType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template";
  resourceId: string;
  note?: string | null | undefined;
};

/** `RoleAccessRequestsCreate` — response `data`. */
export type RoleAccessRequestsCreateResponse = {
  request: {
    id: string;
    roleId: string;
    organizationId: string;
    requestedByUserId: string;
    resourceType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template";
    resourceId: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
    note: string | null;
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
};

/** `RoleAccessRequestsReview` — path parameters. */
export type RoleAccessRequestsReviewPathVars = {
  roleId: string;
  requestId: string;
};

/** `RoleAccessRequestsReview` — request body. */
export type RoleAccessRequestsReviewBody = {
  status: "APPROVED" | "REJECTED";
};

/** `RoleAccessRequestsReview` — response `data`. */
export type RoleAccessRequestsReviewResponse = RoleAccessRequestsCreateResponse;

/** `RoleCreationRequestsList` — query parameters.
 *
 * Narrower than the contract's inference at `$.status` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type RoleCreationRequestsListParams = {
  status?: "PENDING" | "APPROVED" | "REJECTED" | undefined;
};

/** `RoleCreationRequestsList` — response `data`. */
export type RoleCreationRequestsListResponse = {
  requests: {
    id: string;
    organizationId: string;
    requestedByUserId: string;
    ownerUserId: string | null;
    name: string;
    jobDescription: string | null;
    status: "PENDING" | "APPROVED" | "REJECTED";
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    createdRoleId: string | null;
    createdAt: string;
    updatedAt: string;
  }[];
};

/** `RoleCreationRequestsGet` — path parameters. */
export type RoleCreationRequestsGetPathVars = {
  requestId: string;
};

/** `RoleCreationRequestsGet` — response `data`. */
export type RoleCreationRequestsGetResponse = {
  request: {
    id: string;
    organizationId: string;
    requestedByUserId: string;
    ownerUserId: string | null;
    name: string;
    jobDescription: string | null;
    status: "PENDING" | "APPROVED" | "REJECTED";
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    createdRoleId: string | null;
    createdAt: string;
    updatedAt: string;
  };
};

/** `RoleCreationRequestsReview` — path parameters. */
export type RoleCreationRequestsReviewPathVars = RoleCreationRequestsGetPathVars;

/** `RoleCreationRequestsReview` — request body. */
export type RoleCreationRequestsReviewBody = {
  status: "APPROVED" | "REJECTED";
};

/** `RoleCreationRequestsReview` — response `data`. */
export type RoleCreationRequestsReviewResponse = RoleCreationRequestsGetResponse;

/** `RoleDeletionRequestsList` — query parameters.
 *
 * Narrower than the contract's inference at `$.status` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type RoleDeletionRequestsListParams = {
  status?: "PENDING" | "APPROVED" | "REJECTED" | "SUPERSEDED" | undefined;
};

/** `RoleDeletionRequestsList` — response `data`. */
export type RoleDeletionRequestsListResponse = {
  requests: {
    id: string;
    roleId: string;
    organizationId: string;
    requestedByUserId: string;
    status: "PENDING" | "APPROVED" | "REJECTED" | "SUPERSEDED";
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
  }[];
};

/** `RoleDeletionRequestsGet` — path parameters. */
export type RoleDeletionRequestsGetPathVars = RoleCreationRequestsGetPathVars;

/** `RoleDeletionRequestsGet` — response `data`. */
export type RoleDeletionRequestsGetResponse = {
  request: {
    id: string;
    roleId: string;
    organizationId: string;
    requestedByUserId: string;
    status: "PENDING" | "APPROVED" | "REJECTED" | "SUPERSEDED";
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
};

/** `RoleDeletionRequestsReview` — path parameters. */
export type RoleDeletionRequestsReviewPathVars = RoleCreationRequestsGetPathVars;

/** `RoleDeletionRequestsReview` — request body. */
export type RoleDeletionRequestsReviewBody = RoleCreationRequestsReviewBody;

/** `RoleDeletionRequestsReview` — response `data`. */
export type RoleDeletionRequestsReviewResponse = RoleDeletionRequestsGetResponse;

/** `RoleManagementSettingsGet` — response `data`. */
export type RoleManagementSettingsGetResponse = {
  settings: {
    action: "CREATE_ROLE" | "DELETE_ROLE" | "MANAGE_MEMBERS" | "MANAGE_GROUP_GRANTS" | "MANAGE_RESOURCES";
    requiresApproval: boolean;
  }[];
};

/** `RoleJobTypesCreate` — request body. */
export type RoleJobTypesCreateBody = {
  name: string;
  basis: "SALARY" | "HOURLY" | "SEAT" | "DAY" | "UNIT" | "FIXED" | "CREDIT" | "CUSTOM";
  group: "PEOPLE" | "PARTNERS" | "PLATFORM" | "CREDITS";
  category: string;
  quantityUnit: string;
  note: string | null;
  fte: number | null;
  parts: {
    key: string;
    label: string;
    unit: string;
    source: {
      kind: "variable";
      variable: string;
    } | {
      kind: "fixed";
      value: number;
    };
  }[];
  costExpression: string | null;
  hoursExpression: string | null;
  revenueExpression: string | null;
};

/** `RoleJobTypesCreate` — response `data`. */
export type RoleJobTypesCreateResponse = {
  jobType: {
    name: string;
    basis: "SALARY" | "HOURLY" | "SEAT" | "DAY" | "UNIT" | "FIXED" | "CREDIT" | "CUSTOM";
    group: "PEOPLE" | "PARTNERS" | "PLATFORM" | "CREDITS";
    category: string;
    quantityUnit: string;
    note: string | null;
    fte: number | null;
    parts: {
      key: string;
      label: string;
      unit: string;
      source: {
        kind: "variable";
        variable: string;
      } | {
        kind: "fixed";
        value: number;
      };
    }[];
    costExpression: string | null;
    hoursExpression: string | null;
    revenueExpression: string | null;
    id: string;
    position: number;
    updatedAt: string;
  };
  repricedScopeLines: number;
};

/** `RoleJobTypesUpdate` — path parameters. */
export type RoleJobTypesUpdatePathVars = {
  jobTypeId: string;
};

/** `RoleJobTypesUpdate` — request body. */
export type RoleJobTypesUpdateBody = RoleJobTypesCreateBody;

/** `RoleJobTypesUpdate` — response `data`. */
export type RoleJobTypesUpdateResponse = RoleJobTypesCreateResponse;

/** `RoleJobTypesDelete` — path parameters. */
export type RoleJobTypesDeletePathVars = RoleJobTypesUpdatePathVars;

/** `RoleJobTypesDelete` — response `data`. */
export type RoleJobTypesDeleteResponse = {
  id: string;
};

/** `RoleAutomationSettingsGet` — response `data`. */
export type RoleAutomationSettingsGetResponse = {
  organizationId: string;
  hoursPerDay: number;
  daysPerWeek: number;
  workingWeeksPerYear: number;
  currency: string | null;
} | null;

/** `RoleAutomationSettingsUpsert` — request body. */
export type RoleAutomationSettingsUpsertBody = {
  hoursPerDay: number;
  daysPerWeek: number;
  workingWeeksPerYear: number;
  currency: string | null;
};

/** `RoleAutomationSettingsUpsert` — response `data`. */
export type RoleAutomationSettingsUpsertResponse = {
  organizationId: string;
  hoursPerDay: number;
  daysPerWeek: number;
  workingWeeksPerYear: number;
  currency: string | null;
};

/** `RolesListScopeLines` — path parameters. */
export type RolesListScopeLinesPathVars = RolesGetPathVars;

/** `RolesListScopeLines` — response `data`. */
export type RolesListScopeLinesResponse = {
  lines: {
    id: string;
    jobTypeId: string;
    quantity: number;
    scope: string;
    position: number;
    updatedAt: string;
  }[];
  unresolvedVariables: string[];
};

/** `RolesReplaceScopeLines` — path parameters. */
export type RolesReplaceScopeLinesPathVars = RolesGetPathVars;

/** `RolesReplaceScopeLines` — request body. */
export type RolesReplaceScopeLinesBody = {
  lines: {
    id?: string | undefined;
    jobTypeId: string;
    quantity: number;
    scope: string;
  }[];
};

/** `RolesReplaceScopeLines` — response `data`. */
export type RolesReplaceScopeLinesResponse = RolesListScopeLinesResponse;

/** `RolesListVariables` — path parameters. */
export type RolesListVariablesPathVars = RolesGetPathVars;

/** `RolesListVariables` — response `data`. */
export type RolesListVariablesResponse = {
  variables: {
    key: string;
    label: string;
    description: string | null;
    unit: string | null;
    value: number | null;
    id: string;
    position: number;
    updatedAt: string;
  }[];
};

/** `RolesReplaceVariables` — path parameters. */
export type RolesReplaceVariablesPathVars = RolesGetPathVars;

/** `RolesReplaceVariables` — request body. */
export type RolesReplaceVariablesBody = {
  variables: {
    key: string;
    label: string;
    description: string | null;
    unit: string | null;
    value: number | null;
  }[];
};

/** `RolesReplaceVariables` — response `data`. */
export type RolesReplaceVariablesResponse = RolesListVariablesResponse;

/** `RolesGetWorkingYear` — path parameters. */
export type RolesGetWorkingYearPathVars = RolesGetPathVars;

/** `RolesGetWorkingYear` — response `data`. */
export type RolesGetWorkingYearResponse = {
  calendarWeeks: number | null;
  paidLeaveWeeks: number | null;
  publicHolidayDays: number | null;
  sicknessDays: number | null;
  id: string;
  roleId: string;
  weeksWorked: number | null;
  updatedAt: string;
} | null;

/** `RolesUpsertWorkingYear` — path parameters. */
export type RolesUpsertWorkingYearPathVars = RolesGetPathVars;

/** `RolesUpsertWorkingYear` — request body. */
export type RolesUpsertWorkingYearBody = {
  calendarWeeks: number | null;
  paidLeaveWeeks: number | null;
  publicHolidayDays: number | null;
  sicknessDays: number | null;
};

/** `RolesUpsertWorkingYear` — response `data`. */
export type RolesUpsertWorkingYearResponse = {
  calendarWeeks: number | null;
  paidLeaveWeeks: number | null;
  publicHolidayDays: number | null;
  sicknessDays: number | null;
  id: string;
  roleId: string;
  weeksWorked: number | null;
  updatedAt: string;
};

/** `RolesGetSystemPolicy` — path parameters. */
export type RolesGetSystemPolicyPathVars = RolesGetPathVars;

/** `RolesGetSystemPolicy` — response `data`. */
export type RolesGetSystemPolicyResponse = {
  allowProposals: boolean;
  requireReview: boolean;
  startPaused: boolean;
  autoPush: boolean;
  notifyTakeover: boolean;
  id: string;
  roleId: string;
  updatedAt: string;
} | null;

/** `RolesUpsertSystemPolicy` — path parameters. */
export type RolesUpsertSystemPolicyPathVars = RolesGetPathVars;

/** `RolesUpsertSystemPolicy` — request body. */
export type RolesUpsertSystemPolicyBody = {
  allowProposals: boolean;
  requireReview: boolean;
  startPaused: boolean;
  autoPush: boolean;
  notifyTakeover: boolean;
};

/** `RolesUpsertSystemPolicy` — response `data`. */
export type RolesUpsertSystemPolicyResponse = {
  allowProposals: boolean;
  requireReview: boolean;
  startPaused: boolean;
  autoPush: boolean;
  notifyTakeover: boolean;
  id: string;
  roleId: string;
  updatedAt: string;
};

/** `RolesTransitionSystemLifecycle` — path parameters. */
export type RolesTransitionSystemLifecyclePathVars = {
  roleId: string;
  roleResourceId: string;
};

/** `RolesTransitionSystemLifecycle` — request body. */
export type RolesTransitionSystemLifecycleBody = {
  lifecycle: "BUILDING" | "LIVE" | "RETIRED";
};

/** `RolesTransitionSystemLifecycle` — response `data`. */
export type RolesTransitionSystemLifecycleResponse = {
  roleResourceId: string;
  lifecycle: "BUILDING" | "LIVE" | "RETIRED";
};

/** `RolesListResponsibilities` — path parameters. */
export type RolesListResponsibilitiesPathVars = RolesGetPathVars;

/** `RolesListResponsibilities` — response `data`. */
export type RolesListResponsibilitiesResponse = {
  responsibilities: {
    text: string;
    id: string;
    position: number;
    updatedAt: string;
  }[];
};

/** `RolesAddResponsibility` — path parameters. */
export type RolesAddResponsibilityPathVars = RolesGetPathVars;

/** `RolesAddResponsibility` — request body. */
export type RolesAddResponsibilityBody = {
  text: string;
};

/** `RolesAddResponsibility` — response `data`. */
export type RolesAddResponsibilityResponse = {
  text: string;
  id: string;
  position: number;
  updatedAt: string;
};

/** `RolesRemoveResponsibility` — path parameters. */
export type RolesRemoveResponsibilityPathVars = {
  roleId: string;
  responsibilityId: string;
};

/** `RolesRemoveResponsibility` — response `data`. */
export type RolesRemoveResponsibilityResponse = {
  id: string;
};

/** `RolesListTasks` — path parameters. */
export type RolesListTasksPathVars = RolesGetPathVars;

/** `RolesListTasks` — response `data`. */
export type RolesListTasksResponse = {
  tasks: {
    id: string;
    name: string;
    description: string | null;
    occurrencesPerYear: number | null;
    peoplePerYear: number | null;
    revenuePerYear: number | null;
    position: number;
    assignments: ({
      kind: "person";
      userId: string;
    } | {
      kind: "resource";
      resourceType: string;
      resourceId: string;
    })[];
    time: {
      minutesByHand: number | null;
      minutesWithSystem: number | null;
      times: number | null;
      per: "HOUR" | "DAY" | "WEEK" | "MONTH" | "YEAR" | "ONCE" | null;
    } | null;
    peopleLines: {
      minutesByHand: number | null;
      minutesWithSystem: number | null;
      times: number | null;
      per: "HOUR" | "DAY" | "WEEK" | "MONTH" | "YEAR" | "ONCE" | null;
      scopeLineId: string;
      people: number | null;
    }[];
    toolLines: {
      scopeLineId: string;
      sharePercent: number;
    }[];
    revenueLines: {
      runsPercent: number;
      amount: number;
    }[];
    updatedAt: string;
  }[];
};

/** `RolesReplaceTasks` — path parameters. */
export type RolesReplaceTasksPathVars = RolesGetPathVars;

/** `RolesReplaceTasks` — request body. */
export type RolesReplaceTasksBody = {
  tasks: {
    id?: string | undefined;
    name: string;
    description: string | null;
    occurrencesPerYear: number | null;
    peoplePerYear: number | null;
    revenuePerYear: number | null;
    assignments: ({
      kind: "person";
      userId: string;
    } | {
      kind: "resource";
      resourceType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template";
      resourceId: string;
    })[];
    time?: {
      minutesByHand: number | null;
      minutesWithSystem: number | null;
      times: number | null;
      per: "HOUR" | "DAY" | "WEEK" | "MONTH" | "YEAR" | "ONCE" | null;
    } | null | undefined;
    peopleLines?: {
      scopeLineId: string;
      people: number | null;
      minutesByHand: number | null;
      minutesWithSystem: number | null;
      times: number | null;
      per: "HOUR" | "DAY" | "WEEK" | "MONTH" | "YEAR" | null;
    }[] | undefined;
    toolLines?: {
      scopeLineId: string;
      sharePercent: number;
    }[] | undefined;
    revenueLines?: {
      runsPercent: number;
      amount: number;
    }[] | undefined;
  }[];
};

/** `RolesReplaceTasks` — response `data`. */
export type RolesReplaceTasksResponse = RolesListTasksResponse;

/** `RolesListTaskDuties` — path parameters. */
export type RolesListTaskDutiesPathVars = {
  roleId: string;
  taskId: string;
};

/** `RolesListTaskDuties` — response `data`. */
export type RolesListTaskDutiesResponse = {
  responsibilityIds: string[];
};

/** `RolesReplaceTaskDuties` — path parameters. */
export type RolesReplaceTaskDutiesPathVars = RolesListTaskDutiesPathVars;

/** `RolesReplaceTaskDuties` — request body. */
export type RolesReplaceTaskDutiesBody = {
  responsibilityIds: string[];
};

/** `RolesReplaceTaskDuties` — response `data`. */
export type RolesReplaceTaskDutiesResponse = RolesListTaskDutiesResponse;

/** `RolesCreate` — request body. */
export type RolesCreateBody = {
  name: string;
  jobDescription?: string | null | undefined;
  ownerUserId: string;
};

/** `RolesCreate` — response `data`. */
export type RolesCreateResponse = {
  status: "created";
  role: {
    id: string;
    organizationId: string;
    name: string;
    jobDescription: string | null;
    ownerUserId: string | null;
    createdAt: string;
    updatedAt: string;
    pausedAt: string | null;
    pausedByUserId: string | null;
  };
} | {
  status: "pending";
  request: {
    id: string;
    organizationId: string;
    requestedByUserId: string;
    ownerUserId: string | null;
    name: string;
    jobDescription: string | null;
    status: "PENDING" | "APPROVED" | "REJECTED";
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    createdRoleId: string | null;
    createdAt: string;
    updatedAt: string;
  };
};

/** `RolesUpdate` — path parameters. */
export type RolesUpdatePathVars = RolesGetPathVars;

/** `RolesUpdate` — request body. */
export type RolesUpdateBody = {
  name?: string | undefined;
  jobDescription?: string | null | undefined;
  ownerUserId?: string | null | undefined;
  [key: string]: unknown;
};

/** `RolesUpdate` — response `data`. */
export type RolesUpdateResponse = {
  role: {
    id: string;
    organizationId: string;
    name: string;
    jobDescription: string | null;
    ownerUserId: string | null;
    createdAt: string;
    updatedAt: string;
    pausedAt: string | null;
    pausedByUserId: string | null;
  };
  applied: ("name" | "jobDescription" | "ownerUserId")[];
};

/** `RolesPause` — path parameters. */
export type RolesPausePathVars = RolesGetPathVars;

/** `RolesPause` — response `data`. */
export type RolesPauseResponse = {
  role: {
    id: string;
    organizationId: string;
    name: string;
    jobDescription: string | null;
    ownerUserId: string | null;
    createdAt: string;
    updatedAt: string;
    pausedAt: string | null;
    pausedByUserId: string | null;
  };
};

/** `RolesResume` — path parameters. */
export type RolesResumePathVars = RolesGetPathVars;

/** `RolesResume` — response `data`. */
export type RolesResumeResponse = RolesPauseResponse;

/** `RolesDelete` — path parameters. */
export type RolesDeletePathVars = RolesGetPathVars;

/** `RolesDelete` — response `data`. */
export type RolesDeleteResponse = {
  status: "deleted";
} | {
  status: "pending";
  request: {
    id: string;
    roleId: string;
    organizationId: string;
    requestedByUserId: string;
    status: "PENDING" | "APPROVED" | "REJECTED" | "SUPERSEDED";
    reviewedByUserId: string | null;
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
};

/** `RolesAttachResource` — path parameters. */
export type RolesAttachResourcePathVars = RolesGetPathVars;

/** `RolesAttachResource` — request body. */
export type RolesAttachResourceBody = {
  resourceType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template";
  resourceId: string;
};

/** `RolesAttachResource` — response `data`. */
export type RolesAttachResourceResponse = {
  attached: true;
  movedFromRoleId: string | null;
};

/** `RolesDetachResource` — path parameters. */
export type RolesDetachResourcePathVars = {
  resourceType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template";
  resourceId: string;
};

/** `RolesDetachResource` — response `data`. */
export type RolesDetachResourceResponse = {
  removed: boolean;
  removedFromRoleId: string | null;
};

/** `RolesUpsertMember` — path parameters. */
export type RolesUpsertMemberPathVars = RolesGetPathVars;

/** `RolesUpsertMember` — request body. */
export type RolesUpsertMemberBody = {
  userId: string;
  tier: "ADMIN" | "MEMBER";
};

/** `RolesUpsertMember` — response `data`. */
export type RolesUpsertMemberResponse = {
  id: string;
  roleId: string;
  organizationId: string;
  userId: string;
  tier: "ADMIN" | "MEMBER";
  addedByUserId: string | null;
  createdAt: string;
};

/** `RolesRemoveMember` — path parameters. */
export type RolesRemoveMemberPathVars = {
  roleId: string;
  userId: string;
};

/** `RolesRemoveMember` — response `data`. */
export type RolesRemoveMemberResponse = {
  removed: boolean;
};

/** `RolesAddPermissionSetMember` — path parameters. */
export type RolesAddPermissionSetMemberPathVars = RolesUpdatePermissionSetPathVars;

/** `RolesAddPermissionSetMember` — request body. */
export type RolesAddPermissionSetMemberBody = {
  userId: string;
};

/** `RolesAddPermissionSetMember` — response `data`. */
export type RolesAddPermissionSetMemberResponse = {
  added: boolean;
};

/** `RolesRemovePermissionSetMember` — path parameters. */
export type RolesRemovePermissionSetMemberPathVars = {
  roleId: string;
  permissionSetId: string;
  userId: string;
};

/** `RolesRemovePermissionSetMember` — response `data`. */
export type RolesRemovePermissionSetMemberResponse = {
  removed: boolean;
};

/** `RolesListBoards` — path parameters. */
export type RolesListBoardsPathVars = RolesGetPathVars;

/** `RolesListBoards` — response `data`. */
export type RolesListBoardsResponse = {
  boards: {
    id: string;
    roleId: string;
    name: string;
    position: number;
    accent: "slate" | "indigo" | "violet" | "sky" | "teal" | "emerald" | "amber" | "rose" | "surface_base" | "surface_secondary" | "surface_contrast";
    createdAt: string;
    updatedAt: string;
  }[];
  cards: {
    cardType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template" | "collection" | "workspace" | "external_tool";
    cardId: string;
    boardId: string | null;
  }[];
};

/** `RolesCreateBoard` — path parameters. */
export type RolesCreateBoardPathVars = RolesGetPathVars;

/** `RolesCreateBoard` — request body. */
export type RolesCreateBoardBody = {
  name: string;
  accent?: "slate" | "indigo" | "violet" | "sky" | "teal" | "emerald" | "amber" | "rose" | "surface_base" | "surface_secondary" | "surface_contrast" | undefined;
};

/** `RolesCreateBoard` — response `data`. */
export type RolesCreateBoardResponse = {
  id: string;
  roleId: string;
  name: string;
  position: number;
  accent: "slate" | "indigo" | "violet" | "sky" | "teal" | "emerald" | "amber" | "rose" | "surface_base" | "surface_secondary" | "surface_contrast";
  createdAt: string;
  updatedAt: string;
};

/** `RolesReorderBoards` — path parameters. */
export type RolesReorderBoardsPathVars = RolesGetPathVars;

/** `RolesReorderBoards` — request body. */
export type RolesReorderBoardsBody = {
  boardIds: string[];
};

/** `RolesReorderBoards` — response `data`. */
export type RolesReorderBoardsResponse = RolesListBoardsResponse;

/** `RolesUpdateBoard` — path parameters. */
export type RolesUpdateBoardPathVars = {
  roleId: string;
  boardId: string;
};

/** `RolesUpdateBoard` — request body. */
export type RolesUpdateBoardBody = {
  name?: string | undefined;
  accent?: "slate" | "indigo" | "violet" | "sky" | "teal" | "emerald" | "amber" | "rose" | "surface_base" | "surface_secondary" | "surface_contrast" | undefined;
};

/** `RolesUpdateBoard` — response `data`. */
export type RolesUpdateBoardResponse = RolesCreateBoardResponse;

/** `RolesDeleteBoard` — path parameters. */
export type RolesDeleteBoardPathVars = RolesUpdateBoardPathVars;

/** `RolesDeleteBoard` — response `data`. */
export type RolesDeleteBoardResponse = {
  deleted: true;
  cardsUnplaced: number;
};

/** `RolesMoveBoardCard` — path parameters. */
export type RolesMoveBoardCardPathVars = {
  roleId: string;
  cardType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template" | "collection" | "workspace" | "external_tool";
  cardId: string;
};

/** `RolesMoveBoardCard` — request body. */
export type RolesMoveBoardCardBody = {
  boardId: string | null;
};

/** `RolesMoveBoardCard` — response `data`. */
export type RolesMoveBoardCardResponse = {
  cardType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template" | "collection" | "workspace" | "external_tool";
  cardId: string;
  boardId: string | null;
};

/** `ScoreRecord` — request body. */
export type ScoreRecordBody = {
  name: string;
  scorableType: "MESSAGE" | "CHAT" | "GENERATION" | "TRACE" | "WORKFLOW_EXECUTION" | "WORKFLOW_EXECUTION_NODE";
  scorableId: string;
  emitterId?: string | null | undefined;
  emitterName?: string | null | undefined;
  reasoning?: string | null | undefined;
  metadata?: unknown;
} & ({
  valueType: "NUMERIC";
  numericValue: number;
} | {
  valueType: "CATEGORICAL";
  categoricalValue: string;
} | {
  valueType: "BOOLEAN";
  booleanValue: boolean;
});

/** `ScoreRecord` — response `data`. */
export type ScoreRecordResponse = {
  scoreId: string;
};

/** `ScoreList` — query parameters. */
export type ScoreListParams = {
  scorableType: "MESSAGE" | "CHAT" | "GENERATION" | "TRACE" | "WORKFLOW_EXECUTION" | "WORKFLOW_EXECUTION_NODE";
  scorableId: string;
};

/** `ScoreList` — response `data`. */
export type ScoreListResponse = ({
  id: string;
  name: string;
  scorableType: "MESSAGE" | "CHAT" | "GENERATION" | "TRACE" | "WORKFLOW_EXECUTION" | "WORKFLOW_EXECUTION_NODE";
  scorableId: string;
  emitterType: "EVAL_JUDGE" | "WORKFLOW_NODE" | "CSAT" | "SYSTEM_EVENT" | "CUSTOM_KPI" | "HUMAN";
  emitterId: string | null;
  emitterName: string | null;
  reasoning: string | null;
  metadata: unknown;
  createdAt: string;
  valueType: "NUMERIC";
  numericValue: number;
} | {
  id: string;
  name: string;
  scorableType: "MESSAGE" | "CHAT" | "GENERATION" | "TRACE" | "WORKFLOW_EXECUTION" | "WORKFLOW_EXECUTION_NODE";
  scorableId: string;
  emitterType: "EVAL_JUDGE" | "WORKFLOW_NODE" | "CSAT" | "SYSTEM_EVENT" | "CUSTOM_KPI" | "HUMAN";
  emitterId: string | null;
  emitterName: string | null;
  reasoning: string | null;
  metadata: unknown;
  createdAt: string;
  valueType: "CATEGORICAL";
  categoricalValue: string;
} | {
  id: string;
  name: string;
  scorableType: "MESSAGE" | "CHAT" | "GENERATION" | "TRACE" | "WORKFLOW_EXECUTION" | "WORKFLOW_EXECUTION_NODE";
  scorableId: string;
  emitterType: "EVAL_JUDGE" | "WORKFLOW_NODE" | "CSAT" | "SYSTEM_EVENT" | "CUSTOM_KPI" | "HUMAN";
  emitterId: string | null;
  emitterName: string | null;
  reasoning: string | null;
  metadata: unknown;
  createdAt: string;
  valueType: "BOOLEAN";
  booleanValue: boolean;
})[];

/** `SkillFolderList` — response `data`. */
export type SkillFolderListResponse = {
  folders: {
    id: string;
    name: string;
    iconUrl: string | null;
    parentId: string | null;
    createdAt: string;
    updatedAt: string | null;
  }[];
  assignments: {
    skillId: string;
    folderId: string;
  }[];
};

/** `SkillFolderCreate` — request body. */
export type SkillFolderCreateBody = {
  name: string;
  parentId?: string | undefined;
};

/** `SkillFolderCreate` — response `data`. */
export type SkillFolderCreateResponse = {
  id: string;
  name: string;
  iconUrl: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string | null;
};

/** `SkillFolderUpdate` — path parameters. */
export type SkillFolderUpdatePathVars = {
  folderId: string;
};

/** `SkillFolderUpdate` — request body. */
export type SkillFolderUpdateBody = {
  name?: string | undefined;
  parentId?: string | null | undefined;
};

/** `SkillFolderUpdate` — response `data`. */
export type SkillFolderUpdateResponse = SkillFolderCreateResponse;

/** `SkillFolderDelete` — path parameters. */
export type SkillFolderDeletePathVars = SkillFolderUpdatePathVars;

/** `SkillFolderDelete` — response `data`. */
export type SkillFolderDeleteResponse = {
  id: string;
  deleted: true;
};

/** `SkillFolderAssign` — request body. */
export type SkillFolderAssignBody = {
  skillId: string;
  folderId: string | null;
};

/** `SkillFolderAssign` — response `data`. */
export type SkillFolderAssignResponse = {
  skillId: string;
  folderId: string | null;
  assigned: boolean;
};

/** `SkillFolderUpdateIcon` — path parameters. */
export type SkillFolderUpdateIconPathVars = SkillFolderUpdatePathVars;

/** `SkillFolderUpdateIcon` — response `data`. */
export type SkillFolderUpdateIconResponse = FolderUpdateIconResponse;

/** `SkillFolderRemoveIcon` — path parameters. */
export type SkillFolderRemoveIconPathVars = SkillFolderUpdatePathVars;

/** `SkillFolderRemoveIcon` — response `data`. */
export type SkillFolderRemoveIconResponse = FolderRemoveIconResponse;

/** `SkillsListWorkflows` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.offset` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsListWorkflowsParams = SkillsListExternalToolsParams;

/** `SkillsListWorkflows` — response `data`. */
export type SkillsListWorkflowsResponse = {
  items: {
    id: string;
    name: string;
    description: string | null;
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "PAUSED";
    triggerType: "UNDETERMINED" | "SCHEDULE" | "WEBHOOK" | "AGENT" | "MANUAL";
    iconUrl: string | null;
    agentInputSchema: unknown;
    folder: {
      id: string;
      name: string;
    } | null;
    createdAt: string;
    updatedAt: string;
  }[];
  total: number;
};

/** `SkillsGetWorkflow` — path parameters. */
export type SkillsGetWorkflowPathVars = {
  workflowId: string;
};

/** `SkillsGetWorkflow` — response `data`. */
export type SkillsGetWorkflowResponse = {
  id: string;
  name: string;
  description: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "PAUSED";
  triggerType: "UNDETERMINED" | "SCHEDULE" | "WEBHOOK" | "AGENT" | "MANUAL";
  iconUrl: string | null;
  agentInputSchema: unknown;
  folder: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
  updatedAt: string;
};

/** `SkillsListTasks` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.offset` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsListTasksParams = SkillsListExternalToolsParams;

/** `SkillsListTasks` — response `data`. */
export type SkillsListTasksResponse = {
  items: {
    id: string;
    name: string;
    description: string | null;
    category: "GENERATION" | "CLASSIFICATION" | "EXTRACTION" | "TRANSLATION" | "SUMMARISATION";
    kind: "GENERATIVE" | "DECISION";
    inputFormat: "JSON" | "TEXT";
    outputFormat: "JSON" | "TEXT" | "TEMPLATE";
    modelProvider: string;
    modelName: string;
    folder: {
      id: string;
      name: string;
    } | null;
    createdAt: string;
    updatedAt: string;
  }[];
  total: number;
};

/** `SkillsGetTask` — path parameters. */
export type SkillsGetTaskPathVars = {
  taskId: string;
};

/** `SkillsGetTask` — response `data`. */
export type SkillsGetTaskResponse = {
  id: string;
  name: string;
  description: string | null;
  category: "GENERATION" | "CLASSIFICATION" | "EXTRACTION" | "TRANSLATION" | "SUMMARISATION";
  kind: "GENERATIVE" | "DECISION";
  inputFormat: "JSON" | "TEXT";
  outputFormat: "JSON" | "TEXT" | "TEMPLATE";
  modelProvider: string;
  modelName: string;
  folder: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
  updatedAt: string;
  prompt: string | null;
  jsonInputSchema: unknown;
  jsonOutputSchema: unknown;
  multimodal: boolean;
  documentTemplateId: string | null;
  fewShots: {
    id: string;
    input: string;
    output: string;
  }[];
  temperature?: number | undefined;
  reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
  thinkingDisplay?: "summarized" | "omitted" | undefined;
  customModelId?: string | undefined;
};

/** `SkillsTaskUsage` — path parameters. */
export type SkillsTaskUsagePathVars = SkillsGetTaskPathVars;

/** `SkillsTaskUsage` — response `data`. */
export type SkillsTaskUsageResponse = {
  isUsed: boolean;
  agents: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
    profilePicture: string;
  }[];
  workflows: {
    id: string;
    name: string;
    status: string;
    iconUrl: string | null;
  }[];
};

/** `SkillsListTaskCollections` — path parameters. */
export type SkillsListTaskCollectionsPathVars = SkillsGetTaskPathVars;

/** `SkillsListTaskCollections` — response `data`. */
export type SkillsListTaskCollectionsResponse = {
  id: string;
  name: string;
  displayName: string | null;
  description: string | null;
  documentCount: number;
  isActive: boolean;
}[];

/** `SkillsAttachTaskCollections` — path parameters. */
export type SkillsAttachTaskCollectionsPathVars = SkillsGetTaskPathVars;

/** `SkillsAttachTaskCollections` — request body. */
export type SkillsAttachTaskCollectionsBody = {
  collectionIds: string[];
};

/** `SkillsAttachTaskCollections` — response `data`. */
export type SkillsAttachTaskCollectionsResponse = SkillsListTaskCollectionsResponse;

/** `SkillsDetachTaskCollections` — path parameters. */
export type SkillsDetachTaskCollectionsPathVars = SkillsGetTaskPathVars;

/** `SkillsDetachTaskCollections` — request body. */
export type SkillsDetachTaskCollectionsBody = SkillsAttachTaskCollectionsBody;

/** `SkillsDetachTaskCollections` — response `data`. */
export type SkillsDetachTaskCollectionsResponse = SkillsListTaskCollectionsResponse;

/** `SkillsDeleteTask` — path parameters. */
export type SkillsDeleteTaskPathVars = SkillsGetTaskPathVars;

/** `SkillsDeleteTask` — response `data`. */
export type SkillsDeleteTaskResponse = {
  id: string;
  deleted: true;
};

/** `SkillsListCollections` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.offset` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsListCollectionsParams = SkillsListExternalToolsParams;

/** `SkillsListCollections` — response `data`. */
export type SkillsListCollectionsResponse = {
  items: {
    id: string;
    name: string;
    displayName: string | null;
    description: string | null;
    documentCount: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  }[];
  total: number;
};

/** `SkillsGetCollection` — path parameters. */
export type SkillsGetCollectionPathVars = {
  collectionId: string;
};

/** `SkillsGetCollection` — response `data`. */
export type SkillsGetCollectionResponse = {
  id: string;
  name: string;
  displayName: string | null;
  description: string | null;
  documentCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  k: number;
  reranker: string | null;
  preciseResponses: boolean;
  includeMetadata: boolean;
};

/** `SkillsListDocumentTemplates` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.offset` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsListDocumentTemplatesParams = SkillsListExternalToolsParams;

/** `SkillsListDocumentTemplates` — response `data`. */
export type SkillsListDocumentTemplatesResponse = {
  items: {
    id: string;
    name: string;
    description: string | null;
    type: "WORD_FORMAT" | "WORD_TEMPLATE" | "WORD_CONTENT" | "POWERPOINT_TEMPLATE" | "POWERPOINT_SPLIT" | "EXCEL_TEMPLATE";
    status: "DRAFT" | "SAVED";
    createdAt: string;
    updatedAt: string;
  }[];
  total: number;
};

/** `SkillsGetDocumentTemplate` — path parameters. */
export type SkillsGetDocumentTemplatePathVars = {
  templateId: string;
};

/** `SkillsGetDocumentTemplate` — response `data`. */
export type SkillsGetDocumentTemplateResponse = {
  id: string;
  name: string;
  description: string | null;
  type: "WORD_FORMAT" | "WORD_TEMPLATE" | "WORD_CONTENT" | "POWERPOINT_TEMPLATE" | "POWERPOINT_SPLIT" | "EXCEL_TEMPLATE";
  status: "DRAFT" | "SAVED";
  createdAt: string;
  updatedAt: string;
  inputFormat: unknown;
  slidesInputFormat: unknown[];
  fileUrl: string | null;
  previewFileUrl: string | null;
};

/** `SkillsCreateDocumentTemplate` — request body. */
export type SkillsCreateDocumentTemplateBody = {
  name: string;
  description?: string | undefined;
  type: "WORD_FORMAT" | "WORD_TEMPLATE" | "WORD_CONTENT" | "POWERPOINT_TEMPLATE" | "EXCEL_TEMPLATE";
};

/** `SkillsCreateDocumentTemplate` — response `data`. */
export type SkillsCreateDocumentTemplateResponse = SkillsGetDocumentTemplateResponse;

/** `SkillsUploadDocumentTemplateFile` — path parameters. */
export type SkillsUploadDocumentTemplateFilePathVars = SkillsGetDocumentTemplatePathVars;

/** `SkillsUploadDocumentTemplateFile` — response `data`. */
export type SkillsUploadDocumentTemplateFileResponse = SkillsGetDocumentTemplateResponse;

/** `SkillsDeleteDocumentTemplate` — path parameters. */
export type SkillsDeleteDocumentTemplatePathVars = SkillsGetDocumentTemplatePathVars;

/** `SkillsDeleteDocumentTemplate` — response `data`. */
export type SkillsDeleteDocumentTemplateResponse = {
  id: string;
  deleted: true;
};

/** `SkillsCreateTask` — request body. */
export type SkillsCreateTaskBody = {
  name: string;
  kind?: "GENERATIVE" | "DECISION" | undefined;
  description?: string | undefined;
  modelName: string;
  modelProvider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV";
  customModelId?: string | undefined;
  prompt?: string | undefined;
  temperature?: number | undefined;
  reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
  thinkingLevel?: undefined;
  reasoningEffort?: undefined;
  geminiThinkingLevel?: undefined;
  kimiReasoningEffort?: undefined;
  inputFormat?: "text" | "json" | undefined;
  outputFormat?: "text" | "json" | "template" | undefined;
  multimodal?: boolean | undefined;
  allowDuplicate?: boolean | undefined;
  fewShots?: {
    input: string;
    output: string;
  }[] | undefined;
  generation: {
    multimodal?: boolean | undefined;
    prompt?: string | undefined;
    expectedInput?: string | undefined;
    jsonInputSchema?: { [key: string]: unknown } | null | undefined;
    expectedOutput?: string | undefined;
    jsonOutputSchema?: { [key: string]: unknown } | null | undefined;
    documentTemplateId?: string | undefined;
  };
  promptText?: unknown;
  systemPrompt?: unknown;
  instructions?: unknown;
  text?: unknown;
  examples?: unknown;
  fewShotExamples?: unknown;
  samples?: unknown;
  demonstrations?: unknown;
  category?: unknown;
  classification?: unknown;
  extraction?: unknown;
  translation?: unknown;
  summarisation?: unknown;
};

/** `SkillsCreateTask` — response `data`. */
export type SkillsCreateTaskResponse = SkillsGetTaskResponse;

/** `SkillsCreateCollection` — request body. */
export type SkillsCreateCollectionBody = {
  name: string;
  displayName?: string | undefined;
  description?: string | undefined;
  k?: number | undefined;
  reranker?: "cohere-rerank-4-fast" | "bge-reranker-v2-m3" | "pinecone-rerank-v0" | undefined;
  preciseResponses?: boolean | undefined;
  includeMetadata?: boolean | undefined;
};

/** `SkillsCreateCollection` — response `data`. */
export type SkillsCreateCollectionResponse = SkillsGetCollectionResponse;

/** `SkillsGenerateDocumentTemplate` — path parameters. */
export type SkillsGenerateDocumentTemplatePathVars = SkillsGetDocumentTemplatePathVars;

/** `SkillsGenerateDocumentTemplate` — request body. */
export type SkillsGenerateDocumentTemplateBody = {
  variables: { [key: string]: unknown };
};

/** `SkillsGenerateDocumentTemplate` — response `data`. */
export type SkillsGenerateDocumentTemplateResponse = {
  url: string;
};

/** `SkillsExecuteTask` — path parameters. */
export type SkillsExecuteTaskPathVars = SkillsGetTaskPathVars;

/** `SkillsExecuteTask` — request body. */
export type SkillsExecuteTaskBody = {
  input: string | { [key: string]: unknown };
  modelOverride?: {
    modelName: string;
    modelProvider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV";
    customModelId?: string | undefined;
    reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
    thinkingDisplay?: "summarized" | "omitted" | undefined;
    thinkingLevel?: undefined;
    reasoningEffort?: undefined;
    geminiThinkingLevel?: undefined;
    kimiReasoningEffort?: undefined;
  } | undefined;
};

/** `SkillsExecuteTask` — response `data`. */
export type SkillsExecuteTaskResponse = {
  output: unknown;
  outputType: "JSON" | "TEXT" | "TEMPLATE";
  modelNotice?: {
    requested: string;
    servedBy: string;
  } | undefined;
};

/** `SkillsDuplicateTask` — path parameters. */
export type SkillsDuplicateTaskPathVars = SkillsGetTaskPathVars;

/** `SkillsDuplicateTask` — request body. */
export type SkillsDuplicateTaskBody = {
  name?: string | undefined;
  description?: string | undefined;
  modelName?: string | undefined;
  modelProvider?: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | undefined;
  customModelId?: string | undefined;
};

/** `SkillsDuplicateTask` — response `data`. */
export type SkillsDuplicateTaskResponse = SkillsGetTaskResponse;

/** `SkillsAttachCollectionDocuments` — path parameters. */
export type SkillsAttachCollectionDocumentsPathVars = SkillsGetCollectionPathVars;

/** `SkillsAttachCollectionDocuments` — request body. */
export type SkillsAttachCollectionDocumentsBody = {
  documentIds: string[];
};

/** `SkillsAttachCollectionDocuments` — response `data`. */
export type SkillsAttachCollectionDocumentsResponse = {
  message: string;
};

/** `SkillsUpdateTask` — path parameters. */
export type SkillsUpdateTaskPathVars = SkillsGetTaskPathVars;

/** `SkillsUpdateTask` — request body. */
export type SkillsUpdateTaskBody = {
  name?: string | undefined;
  description?: string | undefined;
  modelName?: string | undefined;
  modelProvider?: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | undefined;
  customModelId?: string | undefined;
  prompt?: string | undefined;
  temperature?: number | undefined;
  reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
  thinkingLevel?: undefined;
  reasoningEffort?: undefined;
  geminiThinkingLevel?: undefined;
  kimiReasoningEffort?: undefined;
  inputFormat?: "text" | "json" | undefined;
  outputFormat?: "text" | "json" | "template" | undefined;
  multimodal?: boolean | undefined;
  expectedInput?: string | undefined;
  jsonInputSchema?: { [key: string]: unknown } | null | undefined;
  expectedOutput?: string | undefined;
  jsonOutputSchema?: { [key: string]: unknown } | null | undefined;
  documentTemplateId?: string | undefined;
  fewShots?: {
    input: string;
    output: string;
  }[] | undefined;
  generation?: {
    multimodal?: boolean | undefined;
    prompt?: string | undefined;
    expectedInput?: string | undefined;
    jsonInputSchema?: { [key: string]: unknown } | null | undefined;
    expectedOutput?: string | undefined;
    jsonOutputSchema?: { [key: string]: unknown } | null | undefined;
    documentTemplateId?: string | undefined;
  } | undefined;
  kind?: unknown;
  promptText?: unknown;
  systemPrompt?: unknown;
  instructions?: unknown;
  text?: unknown;
  examples?: unknown;
  fewShotExamples?: unknown;
  samples?: unknown;
  demonstrations?: unknown;
};

/** `SkillsUpdateTask` — response `data`. */
export type SkillsUpdateTaskResponse = {
  id: string;
  name: string;
  description: string | null;
  category: "GENERATION" | "CLASSIFICATION" | "EXTRACTION" | "TRANSLATION" | "SUMMARISATION";
  kind: "GENERATIVE" | "DECISION";
  inputFormat: "JSON" | "TEXT";
  outputFormat: "JSON" | "TEXT" | "TEMPLATE";
  modelProvider: string;
  modelName: string;
  folder: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
  updatedAt: string;
  prompt: string | null;
  jsonInputSchema: unknown;
  jsonOutputSchema: unknown;
  multimodal: boolean;
  documentTemplateId: string | null;
  fewShots: {
    id: string;
    input: string;
    output: string;
  }[];
  temperature?: number | undefined;
  reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
  thinkingDisplay?: "summarized" | "omitted" | undefined;
  customModelId?: string | undefined;
  versionId: string | null;
  versionCreatedAt: string | null;
};

/** `SkillsBulkUpdateTaskModelConfig` — request body. */
export type SkillsBulkUpdateTaskModelConfigBody = {
  taskIds: string[];
  modelName: string;
  modelProvider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV";
  customModelId?: string | undefined;
  temperature?: number | undefined;
  reasoningLevel?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max" | "fast" | "detailed" | "extended" | "dynamic" | "none" | undefined;
  thinkingLevel?: undefined;
  reasoningEffort?: undefined;
  geminiThinkingLevel?: undefined;
  kimiReasoningEffort?: undefined;
};

/** `SkillsBulkUpdateTaskModelConfig` — response `data`. */
export type SkillsBulkUpdateTaskModelConfigResponse = {
  updated: string[];
  failed: {
    taskId: string;
    code: string;
    message: string;
  }[];
};

/** `SkillsUploadExternalToolIcon` — path parameters. */
export type SkillsUploadExternalToolIconPathVars = SkillsExternalToolUsagePathVars;

/** `SkillsUploadExternalToolIcon` — response `data`. */
export type SkillsUploadExternalToolIconResponse = SkillsGetExternalToolResponse;

/** `SkillsListCollectionDocuments` — path parameters. */
export type SkillsListCollectionDocumentsPathVars = SkillsGetCollectionPathVars;

/** `SkillsListCollectionDocuments` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsListCollectionDocumentsParams = {
  page?: number | undefined;
  limit?: number | undefined;
};

/** `SkillsListCollectionDocuments` — response `data`. */
export type SkillsListCollectionDocumentsResponse = {
  data: {
    id: string;
    name: string;
    type: "PDF" | "CSV" | "TEXT" | "IMAGE" | "AUDIO" | "WEBSITE_FOLDER" | "WEBSITE_PAGE" | "NOTION_PAGE" | "NOTION_DATABASE" | "GOOGLE_DOC" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "AIRTABLE_BASE" | "AIRTABLE_TABLE" | "FOLDER" | "UNKNOWN";
    status: "PENDING" | "PROCESSING" | "READY" | "ERROR" | "SYNCING";
    sourceType: "FILE" | "WEBSITE" | "DEPLOYMENT" | "TEXT" | "API" | "GOOGLE_SHEET" | "GOOGLE_DRIVE" | "SHAREPOINT" | "NOTION";
    createdAt: string;
  }[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
  };
};

/** `SkillsRemoveCollectionDocument` — path parameters. */
export type SkillsRemoveCollectionDocumentPathVars = {
  collectionId: string;
  documentId: string;
};

/** `SkillsRemoveCollectionDocument` — response `data`. */
export type SkillsRemoveCollectionDocumentResponse = {
  collectionId: string;
  documentId: string;
  removed: true;
};

/** `SkillsGetCollectionStatistics` — path parameters. */
export type SkillsGetCollectionStatisticsPathVars = SkillsGetCollectionPathVars;

/** `SkillsGetCollectionStatistics` — response `data`. */
export type SkillsGetCollectionStatisticsResponse = {
  documentCount: number;
  totalSizeBytes: number;
  embeddedCount: number;
  pendingCount: number;
  lastUpdatedAt: string | null;
};

/** `SkillsSearchCollection` — path parameters. */
export type SkillsSearchCollectionPathVars = SkillsGetCollectionPathVars;

/** `SkillsSearchCollection` — request body.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsSearchCollectionBody = {
  query: string;
  limit?: number | undefined;
  includeMetadata?: boolean | undefined;
};

/** `SkillsSearchCollection` — response `data`. */
export type SkillsSearchCollectionResponse = {
  results: {
    text: string;
    score: number;
    documentId: string;
    documentName: string;
    metadata: unknown;
  }[];
};

/** `SkillsQueryCollection` — path parameters. */
export type SkillsQueryCollectionPathVars = SkillsGetCollectionPathVars;

/** `SkillsQueryCollection` — request body.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsQueryCollectionBody = {
  query: string;
  limit?: number | undefined;
  includeMetadata?: boolean | undefined;
  metadataFilter?: { [key: string]: string | string[] } | undefined;
};

/** `SkillsQueryCollection` — response `data`. */
export type SkillsQueryCollectionResponse = {
  results: {
    content: string;
    score: number;
    documentId?: string | undefined;
    metadata: unknown;
  }[];
};

/** `SkillsSearchMultipleCollections` — request body.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsSearchMultipleCollectionsBody = {
  query: string;
  collectionIds: string[];
  limit?: number | undefined;
};

/** `SkillsSearchMultipleCollections` — response `data`. */
export type SkillsSearchMultipleCollectionsResponse = SkillsSearchCollectionResponse;

/** `SkillsUpdateCollection` — path parameters. */
export type SkillsUpdateCollectionPathVars = SkillsGetCollectionPathVars;

/** `SkillsUpdateCollection` — request body. */
export type SkillsUpdateCollectionBody = {
  displayName?: string | undefined;
  description?: string | undefined;
  k?: number | undefined;
  reranker?: "cohere-rerank-4-fast" | "bge-reranker-v2-m3" | "pinecone-rerank-v0" | undefined;
  preciseResponses?: boolean | undefined;
  includeMetadata?: boolean | undefined;
  isActive?: boolean | undefined;
};

/** `SkillsUpdateCollection` — response `data`. */
export type SkillsUpdateCollectionResponse = SkillsGetCollectionResponse;

/** `SkillsDeleteCollection` — path parameters. */
export type SkillsDeleteCollectionPathVars = SkillsGetCollectionPathVars;

/** `SkillsDeleteCollection` — query parameters.
 *
 * Narrower than the contract's inference at `$.deleteExclusiveDocuments` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type SkillsDeleteCollectionParams = {
  deleteExclusiveDocuments?: boolean | "0" | "1" | "true" | "false" | undefined;
};

/** `SkillsDeleteCollection` — response `data`. */
export type SkillsDeleteCollectionResponse = {
  id: string;
  deleted: true;
  documentsLeftWithoutCollection: number;
};

/** `TicketCreate` — request body. */
export type TicketCreateBody = {
  title: string;
  description?: string | undefined;
  type?: "BUG" | "FEATURE_REQUEST" | "IMPROVEMENT" | undefined;
  priority?: "NONE" | "URGENT" | "HIGH" | "MEDIUM" | "LOW" | undefined;
  context?: {
    endpoint?: string | undefined;
    method?: string | undefined;
    statusCode?: number | undefined;
    errorCode?: string | undefined;
    requestBody?: string | undefined;
    responseBody?: string | undefined;
    reproductionSteps?: string | undefined;
    expectedBehavior?: string | undefined;
    actualBehavior?: string | undefined;
    environment?: string | undefined;
    sdkVersion?: string | undefined;
    agentId?: string | undefined;
  } | undefined;
  labels?: string[] | undefined;
};

/** `TicketCreate` — response `data`. */
export type TicketCreateResponse = {
  id: string;
  identifier: string;
  title: string;
  type: "BUG" | "FEATURE_REQUEST" | "IMPROVEMENT" | null;
  priority: "NONE" | "URGENT" | "HIGH" | "MEDIUM" | "LOW";
  status: string;
  url: string;
  labels: string[];
  createdAt: string;
  updatedAt: string | null;
  description: string | null;
  context: {
    endpoint?: string | undefined;
    method?: string | undefined;
    statusCode?: number | undefined;
    errorCode?: string | undefined;
    requestBody?: string | undefined;
    responseBody?: string | undefined;
    reproductionSteps?: string | undefined;
    expectedBehavior?: string | undefined;
    actualBehavior?: string | undefined;
    environment?: string | undefined;
    sdkVersion?: string | undefined;
    agentId?: string | undefined;
  } | null;
  archivedAt: string | null;
};

/** `TicketList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.type` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.priority` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type TicketListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  type?: "BUG" | "FEATURE_REQUEST" | "IMPROVEMENT" | undefined;
  priority?: "NONE" | "URGENT" | "HIGH" | "MEDIUM" | "LOW" | undefined;
  status?: string | undefined;
  search?: string | undefined;
};

/** `TicketList` — response `data`. */
export type TicketListResponse = {
  id: string;
  identifier: string;
  title: string;
  type: "BUG" | "FEATURE_REQUEST" | "IMPROVEMENT" | null;
  priority: "NONE" | "URGENT" | "HIGH" | "MEDIUM" | "LOW";
  status: string;
  url: string;
  labels: string[];
  createdAt: string;
  updatedAt: string | null;
}[];

/** `TicketList` — one element of the page. */
export type TicketListItem = {
  id: string;
  identifier: string;
  title: string;
  type: "BUG" | "FEATURE_REQUEST" | "IMPROVEMENT" | null;
  priority: "NONE" | "URGENT" | "HIGH" | "MEDIUM" | "LOW";
  status: string;
  url: string;
  labels: string[];
  createdAt: string;
  updatedAt: string | null;
};

/** `TicketGet` — path parameters. */
export type TicketGetPathVars = {
  ticketId: string;
};

/** `TicketGet` — response `data`. */
export type TicketGetResponse = TicketCreateResponse;

/** `TicketUpdate` — path parameters. */
export type TicketUpdatePathVars = TicketGetPathVars;

/** `TicketUpdate` — request body. */
export type TicketUpdateBody = {
  title?: string | undefined;
  description?: string | undefined;
  type?: "BUG" | "FEATURE_REQUEST" | "IMPROVEMENT" | undefined;
  priority?: "NONE" | "URGENT" | "HIGH" | "MEDIUM" | "LOW" | undefined;
  status?: string | undefined;
  labels?: string[] | undefined;
};

/** `TicketUpdate` — response `data`. */
export type TicketUpdateResponse = TicketCreateResponse;

/** `TicketAddComment` — path parameters. */
export type TicketAddCommentPathVars = TicketGetPathVars;

/** `TicketAddComment` — request body. */
export type TicketAddCommentBody = {
  body: string;
};

/** `TicketAddComment` — response `data`. */
export type TicketAddCommentResponse = {
  id: string;
  body: string;
  authorName: string | null;
  createdAt: string;
};

/** `TicketListComments` — path parameters. */
export type TicketListCommentsPathVars = TicketGetPathVars;

/** `TicketListComments` — response `data`. */
export type TicketListCommentsResponse = {
  comments: {
    id: string;
    body: string;
    authorName: string | null;
    createdAt: string;
  }[];
};

/** `TicketUploadAttachment` — path parameters. */
export type TicketUploadAttachmentPathVars = TicketGetPathVars;

/** `TicketUploadAttachment` — response `data`. */
export type TicketUploadAttachmentResponse = {
  id: string;
  filename: string;
  url: string;
  contentType: string | null;
  size: number | null;
  createdAt: string;
};

/** `TicketListAttachments` — path parameters. */
export type TicketListAttachmentsPathVars = TicketGetPathVars;

/** `TicketListAttachments` — response `data`. */
export type TicketListAttachmentsResponse = {
  attachments: {
    id: string;
    filename: string;
    url: string;
    contentType: string | null;
    size: number | null;
    createdAt: string;
  }[];
};

/** `TicketSubmitBugReport` — request body. */
export type TicketSubmitBugReportBody = {
  description: string;
  stepsToReproduce: string;
  severity: "high" | "medium" | "low";
};

/** `TicketSubmitBugReport` — response `data`. */
export type TicketSubmitBugReportResponse = {
  linearIssueId: string;
  linearIssueUrl: string;
};

/** `TicketListAcrossOrganizations` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.type` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.priority` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type TicketListAcrossOrganizationsParams = TicketListParams;

/** `TicketListAcrossOrganizations` — response `data`. */
export type TicketListAcrossOrganizationsResponse = {
  tickets: {
    id: string;
    identifier: string;
    title: string;
    type: "BUG" | "FEATURE_REQUEST" | "IMPROVEMENT" | null;
    priority: "NONE" | "URGENT" | "HIGH" | "MEDIUM" | "LOW";
    status: string;
    url: string;
    labels: string[];
    createdAt: string;
    updatedAt: string | null;
    organizationId: string;
    organizationName: string | null;
  }[];
  organizationCount: number;
  skippedOrganizationIds: string[];
};

/** `ToolConnectionConnect` — path parameters. */
export type ToolConnectionConnectPathVars = {
  toolId: string;
};

/** `ToolConnectionConnect` — request body. */
export type ToolConnectionConnectBody = {
  authType: "oauth";
  service?: string | undefined;
} | {
  authType: "http";
  apiKey: string;
  name?: string | undefined;
};

/** `ToolConnectionConnect` — response `data`. */
export type ToolConnectionConnectResponse = {
  authorizationUrl: string;
  handshakeId: string;
  expiresAt: string;
} | {
  id: string;
  name: string | null;
  type: "oauth" | "user_oauth" | "service_http" | "user_http" | "none" | "pipedream";
  status: "PENDING" | "ACTIVE" | "INACTIVE" | "NEEDS_REAUTH";
  createdAt: string;
};

/** `ToolConnectionGetHandshakeStatus` — path parameters. */
export type ToolConnectionGetHandshakeStatusPathVars = {
  handshakeId: string;
};

/** `ToolConnectionGetHandshakeStatus` — response `data`. */
export type ToolConnectionGetHandshakeStatusResponse = CredentialConnectStatusResponse;

/** `ToolConnectionCreatePipedreamCredential` — path parameters. */
export type ToolConnectionCreatePipedreamCredentialPathVars = ToolConnectionConnectPathVars;

/** `ToolConnectionCreatePipedreamCredential` — request body. */
export type ToolConnectionCreatePipedreamCredentialBody = {
  accountId: string;
  name?: string | undefined;
};

/** `ToolConnectionCreatePipedreamCredential` — response `data`. */
export type ToolConnectionCreatePipedreamCredentialResponse = {
  id: string;
  name: string | null;
  type: "oauth" | "user_oauth" | "service_http" | "user_http" | "none" | "pipedream";
  status: "PENDING" | "ACTIVE" | "INACTIVE" | "NEEDS_REAUTH";
  createdAt: string;
};

/** `ToolConnectionDeleteCredential` — path parameters. */
export type ToolConnectionDeleteCredentialPathVars = {
  toolId: string;
  credentialId: string;
};

/** `ToolConnectionDeleteCredential` — response `data`. */
export type ToolConnectionDeleteCredentialResponse = ChannelWhatsappTemplateDeleteResponse;

/** `ToolConnectionInitiateClientCredentials` — path parameters. */
export type ToolConnectionInitiateClientCredentialsPathVars = ToolConnectionConnectPathVars;

/** `ToolConnectionInitiateClientCredentials` — query parameters.
 *
 * Narrower than the contract's inference at `$.name` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type ToolConnectionInitiateClientCredentialsParams = {
  name?: string | undefined;
};

/** `ToolConnectionInitiateClientCredentials` — response `data`. */
export type ToolConnectionInitiateClientCredentialsResponse = {
  success: true;
  credentialId: string;
};

/** `ToolDiscoverySearch` — query parameters.
 *
 * Narrower than the contract's inference at `$.type` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.offset` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type ToolDiscoverySearchParams = {
  q?: string | undefined;
  category?: string | undefined;
  type?: "WEBHOOK" | "API" | "MANIFEST" | "CUSTOM_MANIFEST" | "APIFY" | "PIPEDREAM" | "MCP" | undefined;
  limit?: number | undefined;
  offset?: number | undefined;
};

/** `ToolDiscoverySearch` — response `data`. */
export type ToolDiscoverySearchResponse = {
  tools: {
    id: string;
    name: string;
    description: string;
    type: string;
    imageUrl: string | null;
    category: string | null;
  }[];
  facets: {
    category: string;
    count: number;
  }[];
  total: number;
};

/** `ToolDiscoveryGet` — path parameters. */
export type ToolDiscoveryGetPathVars = {
  toolId: string;
};

/** `ToolDiscoveryGet` — query parameters.
 *
 * Narrower than the contract's inference at `$.actionsLimit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.actionsOffset` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type ToolDiscoveryGetParams = {
  actionsLimit?: number | undefined;
  actionsOffset?: number | undefined;
  actionsSearch?: string | undefined;
};

/** `ToolDiscoveryGet` — response `data`. */
export type ToolDiscoveryGetResponse = {
  id: string;
  name: string | null;
  description: string;
  type: string;
  imageUrl: string | null;
  authType: string | null;
  actions: {
    key: string;
    name: string;
    description: string | null;
    parameters: {
      name: string;
      type: string | string[];
      label: string | null;
      description: string | null;
      required: boolean;
      default: unknown;
      remoteOptions: boolean;
      schema?: unknown;
    }[];
  }[];
  totalActions: number;
};

/** `ToolDiscoveryCredentials` — path parameters. */
export type ToolDiscoveryCredentialsPathVars = ToolDiscoveryGetPathVars;

/** `ToolDiscoveryCredentials` — response `data`. */
export type ToolDiscoveryCredentialsResponse = {
  credentials: {
    id: string;
    name: string | null;
    type: "oauth" | "user_oauth" | "service_http" | "user_http" | "none" | "pipedream";
    createdAt: string;
  }[];
};

/** `ToolDiscoveryResolveOptions` — path parameters. */
export type ToolDiscoveryResolveOptionsPathVars = ToolDiscoveryGetPathVars;

/** `ToolDiscoveryResolveOptions` — request body. */
export type ToolDiscoveryResolveOptionsBody = {
  componentId: string;
  propName: string;
  credentialId: string;
  configuredProps?: { [key: string]: unknown } | undefined;
};

/** `ToolDiscoveryResolveOptions` — response `data`. */
export type ToolDiscoveryResolveOptionsResponse = {
  options: {
    label: string;
    value: string | number | boolean;
  }[];
};

/** `ToolDiscoverySkills` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.offset` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type ToolDiscoverySkillsParams = {
  type?: "TASK" | "WORKFLOW" | "COLLECTION" | undefined;
  search?: string | undefined;
  limit?: number | undefined;
  offset?: number | undefined;
};

/** `ToolDiscoverySkills` — response `data`. */
export type ToolDiscoverySkillsResponse = {
  skills: {
    id: string;
    name: string | null;
    description: string | null;
    type: string;
    isFavorite: boolean;
    createdAt: string;
    updatedAt: string;
  }[];
  total: number;
};

/** `ToolDiscoverySkillFavorite` — path parameters. */
export type ToolDiscoverySkillFavoritePathVars = {
  skillId: string;
};

/** `ToolDiscoverySkillFavorite` — response `data`. */
export type ToolDiscoverySkillFavoriteResponse = {
  skillId: string;
  isFavorite: boolean;
};

/** `ToolDiscoverySkillUnfavorite` — path parameters. */
export type ToolDiscoverySkillUnfavoritePathVars = ToolDiscoverySkillFavoritePathVars;

/** `ToolDiscoverySkillUnfavorite` — response `data`. */
export type ToolDiscoverySkillUnfavoriteResponse = ToolDiscoverySkillFavoriteResponse;

/** `ToolDiscoveryTest` — path parameters. */
export type ToolDiscoveryTestPathVars = {
  agentId: string;
  toolConfigId: string;
};

/** `ToolDiscoveryTest` — request body. */
export type ToolDiscoveryTestBody = {
  input: { [key: string]: unknown };
};

/** `ToolDiscoveryTest` — response `data`. */
export type ToolDiscoveryTestResponse = {
  status: "success" | "error";
  output: unknown;
  error?: string | undefined;
  executionTimeMs: number;
};

/** `ToolDiscoveryExecute` — path parameters. */
export type ToolDiscoveryExecutePathVars = ToolDiscoveryGetPathVars;

/** `ToolDiscoveryExecute` — request body.
 *
 * Not asserted equal to the contract at `$.input{value}`: z.any() infers `any`, which this SDK never publishes.
 */
export type ToolDiscoveryExecuteBody = {
  action: string;
  input?: { [key: string]: unknown } | undefined;
  credentialId?: string | undefined;
  accessCardId?: string | undefined;
};

/** `ToolDiscoveryExecute` — response `data`. */
export type ToolDiscoveryExecuteResponse = {
  success: true;
  toolId: string;
  action: string;
  result: unknown;
};

/** `TracingListTraces` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.agentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.workflowId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.conversationId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type TracingListTracesParams = {
  page?: number | undefined;
  limit?: number | undefined;
  status?: "IN_PROGRESS" | "COMPLETED" | "FAILED" | undefined;
  agentId?: string | undefined;
  workflowId?: string | undefined;
  conversationId?: string | undefined;
  messageContent?: string | undefined;
  model?: string | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
  sortBy?: "startedAt" | "totalCostUsd" | "totalDurationMs" | undefined;
  order?: "asc" | "desc" | undefined;
  tags?: "ai-task" | "public-api" | ("ai-task" | "public-api")[] | undefined;
  source?: "chatId" | "cue" | "workflow" | "voice-relay" | "agent-creation" | "prompt-assistant" | "ai-task-creation" | undefined;
};

/** `TracingListTraces` — response `data`. */
export type TracingListTracesResponse = {
  id: string;
  status: "IN_PROGRESS" | "COMPLETED" | "FAILED";
  agentId: string | null;
  agentName: string | null;
  workflowId: string | null;
  workflowName: string | null;
  conversationId: string | null;
  source: "chatId" | "cue" | "workflow" | "voice-relay" | "agent-creation" | "prompt-assistant" | "ai-task-creation" | null;
  totalCostUsd: number | null;
  totalInputTokens: number | null;
  totalOutputTokens: number | null;
  totalDurationMs: number | null;
  generationCount: number;
  startedAt: string | null;
  completedAt: string | null;
  tags: string[];
  triggeredBy: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
}[];

/** `TracingListTraces` — one element of the page. */
export type TracingListTracesItem = {
  id: string;
  status: "IN_PROGRESS" | "COMPLETED" | "FAILED";
  agentId: string | null;
  agentName: string | null;
  workflowId: string | null;
  workflowName: string | null;
  conversationId: string | null;
  source: "chatId" | "cue" | "workflow" | "voice-relay" | "agent-creation" | "prompt-assistant" | "ai-task-creation" | null;
  totalCostUsd: number | null;
  totalInputTokens: number | null;
  totalOutputTokens: number | null;
  totalDurationMs: number | null;
  generationCount: number;
  startedAt: string | null;
  completedAt: string | null;
  tags: string[];
  triggeredBy: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
};

/** `TracingGetTrace` — path parameters. */
export type TracingGetTracePathVars = {
  traceId: string;
};

/** `TracingGetTrace` — response `data`. */
export type TracingGetTraceResponse = {
  id: string;
  status: "IN_PROGRESS" | "COMPLETED" | "FAILED";
  agentId: string | null;
  agentName: string | null;
  workflowId: string | null;
  workflowName: string | null;
  conversationId: string | null;
  source: "chatId" | "cue" | "workflow" | "voice-relay" | "agent-creation" | "prompt-assistant" | "ai-task-creation" | null;
  totalCostUsd: number | null;
  totalInputTokens: number | null;
  totalOutputTokens: number | null;
  totalDurationMs: number | null;
  generationCount: number;
  startedAt: string | null;
  completedAt: string | null;
  tags: string[];
  triggeredBy: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
  executionId: string | null;
  generations: {
    id: string;
    traceId: string;
    provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
    modelName: string;
    status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
    inputTokens: number | null;
    outputTokens: number | null;
    cacheReadInputTokens: number | null;
    cacheCreationInputTokens: number | null;
    reasoningTokens: number | null;
    costUsd: number | null;
    durationMs: number | null;
    thinkingDurationMs: number | null;
    ttftMs: number | null;
    streamDurationMs: number | null;
    taskId: string | null;
    taskName: string | null;
    nodeId: string | null;
    startedAt: string | null;
    completedAt: string | null;
    errorMessage: string | null;
    metadata: { [key: string]: unknown } | null;
    isAborted: boolean;
    temperature: number | null;
    finishReason: string | null;
    responseId: string | null;
  }[];
};

/** `TracingDeleteTrace` — path parameters. */
export type TracingDeleteTracePathVars = TracingGetTracePathVars;

/** `TracingDeleteTrace` — response `data`. */
export type TracingDeleteTraceResponse = CustomModelReplaceAndDeleteResponse;

/** `TracingListGenerations` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.traceId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.agentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.taskId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.minCostUsd` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.maxCostUsd` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type TracingListGenerationsParams = {
  page?: number | undefined;
  limit?: number | undefined;
  traceId?: string | undefined;
  provider?: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ" | undefined;
  modelName?: string | undefined;
  status?: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | undefined;
  agentId?: string | undefined;
  taskId?: string | undefined;
  messageContent?: string | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
  minCostUsd?: number | undefined;
  maxCostUsd?: number | undefined;
  sortBy?: "startedAt" | "costUsd" | "durationMs" | undefined;
  order?: "asc" | "desc" | undefined;
};

/** `TracingListGenerations` — response `data`. */
export type TracingListGenerationsResponse = {
  id: string;
  traceId: string;
  provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
  modelName: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  inputTokens: number | null;
  outputTokens: number | null;
  cacheReadInputTokens: number | null;
  cacheCreationInputTokens: number | null;
  reasoningTokens: number | null;
  costUsd: number | null;
  durationMs: number | null;
  thinkingDurationMs: number | null;
  ttftMs: number | null;
  streamDurationMs: number | null;
  taskId: string | null;
  taskName: string | null;
  nodeId: string | null;
  startedAt: string | null;
  completedAt: string | null;
  errorMessage: string | null;
  metadata: { [key: string]: unknown } | null;
  isAborted: boolean;
  temperature: number | null;
  finishReason: string | null;
  responseId: string | null;
}[];

/** `TracingListGenerations` — one element of the page. */
export type TracingListGenerationsItem = {
  id: string;
  traceId: string;
  provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
  modelName: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  inputTokens: number | null;
  outputTokens: number | null;
  cacheReadInputTokens: number | null;
  cacheCreationInputTokens: number | null;
  reasoningTokens: number | null;
  costUsd: number | null;
  durationMs: number | null;
  thinkingDurationMs: number | null;
  ttftMs: number | null;
  streamDurationMs: number | null;
  taskId: string | null;
  taskName: string | null;
  nodeId: string | null;
  startedAt: string | null;
  completedAt: string | null;
  errorMessage: string | null;
  metadata: { [key: string]: unknown } | null;
  isAborted: boolean;
  temperature: number | null;
  finishReason: string | null;
  responseId: string | null;
};

/** `TracingGetGeneration` — path parameters. */
export type TracingGetGenerationPathVars = {
  generationId: string;
};

/** `TracingGetGeneration` — response `data`. */
export type TracingGetGenerationResponse = {
  id: string;
  traceId: string;
  provider: "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV" | "ELEVENLABS" | "GROQ";
  modelName: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  inputTokens: number | null;
  outputTokens: number | null;
  cacheReadInputTokens: number | null;
  cacheCreationInputTokens: number | null;
  reasoningTokens: number | null;
  costUsd: number | null;
  durationMs: number | null;
  thinkingDurationMs: number | null;
  ttftMs: number | null;
  streamDurationMs: number | null;
  taskId: string | null;
  taskName: string | null;
  nodeId: string | null;
  startedAt: string | null;
  completedAt: string | null;
  errorMessage: string | null;
  metadata: { [key: string]: unknown } | null;
  isAborted: boolean;
  temperature: number | null;
  finishReason: string | null;
  responseId: string | null;
  systemPrompt: string | null;
  messages: unknown[] | null;
  tools: unknown[] | null;
  response: string | null;
  responseJson: unknown;
};

/** `TracingListModels` — response `data`. */
export type TracingListModelsResponse = string[];

/** `TracingAnalyticsSummary` — query parameters. */
export type TracingAnalyticsSummaryParams = {
  startDate?: string | undefined;
  endDate?: string | undefined;
};

/** `TracingAnalyticsSummary` — response `data`. */
export type TracingAnalyticsSummaryResponse = {
  totalTraces: number;
  completedTraces: number;
  failedTraces: number;
  inProgressTraces: number;
  totalCostUsd: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  avgDurationMs: number | null;
  distinctModelCount: number;
  unpricedGenerationCount: number;
  previousPeriod: {
    totalTraces: number;
    totalCostUsd: number;
    totalInputTokens: number;
    totalOutputTokens: number;
  } | null;
};

/** `TracingAnalyticsCostBreakdown` — query parameters. */
export type TracingAnalyticsCostBreakdownParams = {
  startDate?: string | undefined;
  endDate?: string | undefined;
  groupBy?: string | string[] | undefined;
  bucket?: "hour" | "day" | "week" | undefined;
};

/** `TracingAnalyticsCostBreakdown` — response `data`. */
export type TracingAnalyticsCostBreakdownResponse = {
  dimensions: ("model" | "agent" | "workflow" | "deployment" | "customer" | "workflowExecution")[];
  grains: { [key: string]: "generation" | "trace" };
  entries: {
    groupKey: string;
    groupLabel: string | null;
    groupKeys?: { [key: string]: string } | undefined;
    groupLabels?: { [key: string]: string | null } | undefined;
    bucket: string | null;
    totalCostUsd: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    traceCount: number;
    generationCount: number;
    unpricedGenerationCount: number;
  }[];
  unattributed: {
    totalCostUsd: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    traceCount: number;
    generationCount: number;
    unpricedGenerationCount: number;
  };
};

/** `TracingAnalyticsTimeline` — query parameters. */
export type TracingAnalyticsTimelineParams = {
  startDate?: string | undefined;
  endDate?: string | undefined;
  granularity?: "hour" | "day" | "week" | undefined;
};

/** `TracingAnalyticsTimeline` — response `data`. */
export type TracingAnalyticsTimelineResponse = {
  points: {
    date: string;
    traceCount: number;
    generationCount: number;
    unpricedGenerationCount: number;
    totalCostUsd: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    avgDurationMs: number | null;
  }[];
};

/** `TracingAnalyticsExport` — query parameters.
 *
 * Narrower than the contract's inference at `$.deploymentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.customerId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.agentId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.workflowExecutionId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type TracingAnalyticsExportParams = {
  format?: "json" | "csv" | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
  deploymentId?: string | undefined;
  customerId?: string | undefined;
  agentId?: string | undefined;
  workflowExecutionId?: string | undefined;
};

/** `TracingExportTrace` — path parameters. */
export type TracingExportTracePathVars = TracingGetTracePathVars;

/** `TracingExportTrace` — request body. */
export type TracingExportTraceBody = {
  format?: "json" | "csv" | undefined;
} | undefined;

/** `TracingExportTrace` — response `data`. */
export type TracingExportTraceResponse = {
  content: string;
  contentType: string;
  filename: string;
};

/** `TracingExportBulk` — request body.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type TracingExportBulkBody = {
  format?: "json" | "csv" | undefined;
  status?: "IN_PROGRESS" | "COMPLETED" | "FAILED" | undefined;
  agentId?: string | undefined;
  workflowId?: string | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
  limit?: number | undefined;
} | undefined;

/** `TracingExportBulk` — response `data`. */
export type TracingExportBulkResponse = TracingExportTraceResponse;

/** `TrackCreate` — request body. */
export type TrackCreateBody = {
  slug: string;
  title: string;
  shortTitle?: string | null | undefined;
  currentStep?: string | null | undefined;
  nextOwner?: "CUE" | "USER" | "EVENT" | undefined;
};

/** `TrackCreate` — response `data`. */
export type TrackCreateResponse = {
  id: string;
  number: number;
  slug: string;
  title: string;
  shortTitle: string | null;
  currentStep: string | null;
  nextOwner: "CUE" | "USER" | "EVENT";
};

/** `TrackUpdateCurrentStep` — path parameters. */
export type TrackUpdateCurrentStepPathVars = {
  trackId: string;
};

/** `TrackUpdateCurrentStep` — request body. */
export type TrackUpdateCurrentStepBody = {
  currentStep: string | null;
};

/** `TrackUpdateCurrentStep` — response `data`. */
export type TrackUpdateCurrentStepResponse = {
  trackId: string;
  currentStep: string | null;
};

/** `TrackArchive` — path parameters. */
export type TrackArchivePathVars = TrackUpdateCurrentStepPathVars;

/** `TrackArchive` — request body. */
export type TrackArchiveBody = {
  archived: boolean;
};

/** `TrackArchive` — response `data`. */
export type TrackArchiveResponse = {
  trackId: string;
  archivedAt: string | null;
};

/** `TrackSetStatus` — path parameters. */
export type TrackSetStatusPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackSetStatus` — request body. */
export type TrackSetStatusBody = {
  status: "PLANNED" | "IN_PROGRESS" | "BLOCKED" | "IN_REVIEW" | "DONE";
};

/** `TrackSetStatus` — response `data`. */
export type TrackSetStatusResponse = {
  trackId: string;
  status: "PLANNED" | "IN_PROGRESS" | "BLOCKED" | "IN_REVIEW" | "DONE";
};

/** `TrackSetNextOwner` — path parameters. */
export type TrackSetNextOwnerPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackSetNextOwner` — request body. */
export type TrackSetNextOwnerBody = {
  nextOwner: "CUE" | "USER" | "EVENT";
  nextOwnerRef?: string | null | undefined;
};

/** `TrackSetNextOwner` — response `data`. */
export type TrackSetNextOwnerResponse = {
  trackId: string;
  nextOwner: "CUE" | "USER" | "EVENT";
  nextOwnerRef: string | null;
};

/** `TrackList` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.cursor` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type TrackListParams = {
  limit?: number | undefined;
  cursor?: string | undefined;
  status?: "PLANNED" | "IN_PROGRESS" | "BLOCKED" | "IN_REVIEW" | "DONE" | undefined;
  archived?: "exclude" | "only" | "include" | undefined;
  nextOwner?: "CUE" | "USER" | "EVENT" | undefined;
};

/** `TrackList` — response `data`. */
export type TrackListResponse = {
  tracks: {
    id: string;
    number: number;
    slug: string;
    title: string;
    shortTitle: string | null;
    status: "PLANNED" | "IN_PROGRESS" | "BLOCKED" | "IN_REVIEW" | "DONE";
    currentStep: string | null;
    nextOwner: "CUE" | "USER" | "EVENT";
    nextOwnerRef: string | null;
    archivedAt: string | null;
    doneAt: string | null;
    createdAt: string;
    updatedAt: string;
  }[];
  total: number;
  hasMore: boolean;
  nextCursor: string | null;
};

/** `TrackRead` — path parameters. */
export type TrackReadPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackRead` — response `data`. */
export type TrackReadResponse = {
  id: string;
  number: number;
  slug: string;
  title: string;
  shortTitle: string | null;
  status: "PLANNED" | "IN_PROGRESS" | "BLOCKED" | "IN_REVIEW" | "DONE";
  currentStep: string | null;
  nextOwner: "CUE" | "USER" | "EVENT";
  nextOwnerRef: string | null;
  archivedAt: string | null;
  doneAt: string | null;
  createdAt: string;
  updatedAt: string;
};

/** `TrackReadRollup` — path parameters. */
export type TrackReadRollupPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackReadRollup` — response `data`. */
export type TrackReadRollupResponse = {
  done: number;
  total: number;
  byKind: Record<"STEP" | "DECISION" | "DEFINITION", number>;
};

/** `TrackListRollups` — query parameters. */
export type TrackListRollupsParams = {
  trackIds: string | string[];
};

/** `TrackListRollups` — response `data`. */
export type TrackListRollupsResponse = {
  rollups: {
    done: number;
    total: number;
    byKind: Record<"STEP" | "DECISION" | "DEFINITION", number>;
    trackId: string;
  }[];
};

/** `TrackListReady` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type TrackListReadyParams = {
  limit?: number | undefined;
};

/** `TrackListReady` — response `data`. */
export type TrackListReadyResponse = {
  tracks: {
    id: string;
    number: number;
    slug: string;
    title: string;
    shortTitle: string | null;
    currentStep: string | null;
    nextOwner: "CUE" | "USER" | "EVENT";
  }[];
  hasMore: boolean;
};

/** `TrackListReadyTasks` — path parameters. */
export type TrackListReadyTasksPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackListReadyTasks` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type TrackListReadyTasksParams = TrackListReadyParams;

/** `TrackListReadyTasks` — response `data`. */
export type TrackListReadyTasksResponse = {
  tasks: {
    id: string;
    title: string;
    shortTitle: string | null;
    acceptance: string | null;
    gate: boolean;
    nextOwner: "CUE" | "USER" | "EVENT";
  }[];
  workable: {
    id: string;
    title: string;
    shortTitle: string | null;
    acceptance: string | null;
    gate: boolean;
    nextOwner: "CUE" | "USER" | "EVENT";
  }[];
  waiting: {
    id: string;
    title: string;
    shortTitle: string | null;
    acceptance: string | null;
    gate: boolean;
    nextOwner: "CUE" | "USER" | "EVENT";
  }[];
  hasMore: boolean;
};

/** `TrackCreateDependencyEdge` — request body. */
export type TrackCreateDependencyEdgeBody = {
  blockerTrackId: string;
  blockedTrackId: string;
};

/** `TrackCreateDependencyEdge` — response `data`. */
export type TrackCreateDependencyEdgeResponse = {
  id: string;
};

/** `TrackListDependencyEdges` — response `data`. */
export type TrackListDependencyEdgesResponse = {
  edges: {
    id: string;
    blockerTrackId: string;
    blockedTrackId: string;
  }[];
};

/** `TrackCreateSection` — path parameters. */
export type TrackCreateSectionPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackCreateSection` — request body. */
export type TrackCreateSectionBody = {
  parentSectionId?: string | null | undefined;
  slug: string;
  title: string;
  body?: string | undefined;
  position?: number | undefined;
};

/** `TrackCreateSection` — response `data`. */
export type TrackCreateSectionResponse = {
  id: string;
  trackId: string;
  parentSectionId: string | null;
  slug: string;
  path: string;
  title: string;
  position: number;
  body: string;
};

/** `TrackRenameSection` — path parameters. */
export type TrackRenameSectionPathVars = {
  trackId: string;
  sectionId: string;
};

/** `TrackRenameSection` — request body. */
export type TrackRenameSectionBody = {
  newSlug: string;
};

/** `TrackRenameSection` — response `data`. */
export type TrackRenameSectionResponse = {
  oldPath: string;
  newPath: string;
  rowsRewritten: number;
};

/** `TrackListSections` — path parameters. */
export type TrackListSectionsPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackListSections` — response `data`. */
export type TrackListSectionsResponse = {
  sections: {
    id: string;
    trackId: string;
    parentSectionId: string | null;
    slug: string;
    path: string;
    title: string;
    position: number;
    body: string;
  }[];
};

/** `TrackListTasks` — path parameters. */
export type TrackListTasksPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackListTasks` — response `data`. */
export type TrackListTasksResponse = {
  tasks: {
    banner: string;
    id: string;
    trackId: string;
    parentTaskId: string | null;
    position: number;
    kind: "STEP" | "DECISION" | "DEFINITION";
    title: string;
    shortTitle: string | null;
    acceptance: string | null;
    gate: boolean;
    evidence: string | null;
    doneAt: string | null;
    doneByUserId: string | null;
    nextOwner: "CUE" | "USER" | "EVENT";
    claimedByAgentId: string | null;
    createdAt: string;
  }[];
};

/** `TrackReadTask` — path parameters. */
export type TrackReadTaskPathVars = {
  taskId: string;
};

/** `TrackReadTask` — response `data`. */
export type TrackReadTaskResponse = {
  banner: string;
  id: string;
  trackId: string;
  parentTaskId: string | null;
  position: number;
  kind: "STEP" | "DECISION" | "DEFINITION";
  title: string;
  shortTitle: string | null;
  acceptance: string | null;
  gate: boolean;
  evidence: string | null;
  doneAt: string | null;
  doneByUserId: string | null;
  nextOwner: "CUE" | "USER" | "EVENT";
  claimedByAgentId: string | null;
  createdAt: string;
};

/** `TrackClaimTask` — path parameters. */
export type TrackClaimTaskPathVars = TrackReadTaskPathVars;

/** `TrackClaimTask` — request body. */
export type TrackClaimTaskBody = {
  agentId: string;
};

/** `TrackClaimTask` — response `data`. */
export type TrackClaimTaskResponse = {
  taskId: string;
  claimedByAgentId: string;
};

/** `TrackToggleTask` — path parameters. */
export type TrackToggleTaskPathVars = TrackReadTaskPathVars;

/** `TrackToggleTask` — request body. */
export type TrackToggleTaskBody = {
  done: boolean;
  evidence?: string | null | undefined;
};

/** `TrackToggleTask` — response `data`. */
export type TrackToggleTaskResponse = {
  taskId: string;
  done: boolean;
};

/** `TrackCreateTaskEdge` — path parameters. */
export type TrackCreateTaskEdgePathVars = TrackUpdateCurrentStepPathVars;

/** `TrackCreateTaskEdge` — request body. */
export type TrackCreateTaskEdgeBody = {
  blockerTaskId: string;
  blockedTaskId: string;
};

/** `TrackCreateTaskEdge` — response `data`. */
export type TrackCreateTaskEdgeResponse = TrackCreateDependencyEdgeResponse;

/** `TrackListTaskEdges` — path parameters. */
export type TrackListTaskEdgesPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackListTaskEdges` — response `data`. */
export type TrackListTaskEdgesResponse = {
  edges: {
    id: string;
    blockerTaskId: string;
    blockedTaskId: string;
  }[];
};

/** `TrackImportPlan` — path parameters. */
export type TrackImportPlanPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackImportPlan` — request body. */
export type TrackImportPlanBody = {
  parentTaskId?: string | null | undefined;
  tasks: {
    title: string;
    shortTitle?: string | null | undefined;
    acceptance?: string | null | undefined;
    gate?: boolean | undefined;
    kind?: "STEP" | "DECISION" | "DEFINITION" | undefined;
    nextOwner?: "CUE" | "USER" | "EVENT" | undefined;
    children?: {
      title: string;
      shortTitle?: string | null | undefined;
      acceptance?: string | null | undefined;
      gate?: boolean | undefined;
      kind?: "STEP" | "DECISION" | "DEFINITION" | undefined;
      nextOwner?: "CUE" | "USER" | "EVENT" | undefined;
      children?: {
        title: string;
        shortTitle?: string | null | undefined;
        acceptance?: string | null | undefined;
        gate?: boolean | undefined;
        kind?: "STEP" | "DECISION" | "DEFINITION" | undefined;
        nextOwner?: "CUE" | "USER" | "EVENT" | undefined;
        children?: {
          title: string;
          shortTitle?: string | null | undefined;
          acceptance?: string | null | undefined;
          gate?: boolean | undefined;
          kind?: "STEP" | "DECISION" | "DEFINITION" | undefined;
          nextOwner?: "CUE" | "USER" | "EVENT" | undefined;
        }[] | undefined;
      }[] | undefined;
    }[] | undefined;
  }[];
  edges?: {
    blockerIndex: number;
    blockedIndex: number;
  }[] | undefined;
};

/** `TrackImportPlan` — response `data`. */
export type TrackImportPlanResponse = {
  taskIdsByIndex: string[];
  edgeIds: string[];
};

/** `TrackListAgents` — path parameters. */
export type TrackListAgentsPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackListAgents` — query parameters. */
export type TrackListAgentsParams = {
  state?: "OPEN" | "CLOSED" | "DEAD" | "RETIRED" | undefined;
};

/** `TrackListAgents` — response `data`. */
export type TrackListAgentsResponse = {
  agents: {
    id: string;
    trackId: string;
    name: string;
    state: "OPEN" | "CLOSED" | "DEAD" | "RETIRED";
    dependsOn: string[];
    acceptance: string | null;
    inputs: unknown;
    outputPath: string | null;
    model: string | null;
    reason: string | null;
    openedAt: string;
    lastHeardAt: string;
    closedAt: string | null;
  }[];
};

/** `TrackOpenAgent` — path parameters. */
export type TrackOpenAgentPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackOpenAgent` — request body. */
export type TrackOpenAgentBody = {
  name: string;
  dependsOn?: string[] | undefined;
  acceptance?: string | null | undefined;
  inputs?: { [key: string]: unknown } | null | undefined;
  outputPath?: string | null | undefined;
  model?: string | null | undefined;
};

/** `TrackOpenAgent` — response `data`. */
export type TrackOpenAgentResponse = {
  id: string;
  trackId: string;
  name: string;
  state: "OPEN" | "CLOSED" | "DEAD" | "RETIRED";
  dependsOn: string[];
  acceptance: string | null;
  inputs: unknown;
  outputPath: string | null;
  model: string | null;
  reason: string | null;
  openedAt: string;
  lastHeardAt: string;
  closedAt: string | null;
};

/** `TrackBeatAgent` — path parameters. */
export type TrackBeatAgentPathVars = {
  trackId: string;
  agentId: string;
};

/** `TrackBeatAgent` — response `data`. */
export type TrackBeatAgentResponse = TrackOpenAgentResponse;

/** `TrackCloseAgent` — path parameters. */
export type TrackCloseAgentPathVars = TrackBeatAgentPathVars;

/** `TrackCloseAgent` — request body. */
export type TrackCloseAgentBody = {
  state: "CLOSED" | "DEAD" | "RETIRED";
  reason?: string | null | undefined;
};

/** `TrackCloseAgent` — response `data`. */
export type TrackCloseAgentResponse = TrackOpenAgentResponse;

/** `TrackListDiaryEntries` — path parameters. */
export type TrackListDiaryEntriesPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackListDiaryEntries` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type TrackListDiaryEntriesParams = {
  kind?: "PROGRESS" | "FINDING" | "DECISION" | "PROOF" | "BLOCKER" | "QUESTION" | "KILLED" | "NOTE" | undefined;
  limit?: number | undefined;
};

/** `TrackListDiaryEntries` — response `data`. */
export type TrackListDiaryEntriesResponse = {
  entries: {
    id: string;
    trackId: string;
    kind: "PROGRESS" | "FINDING" | "DECISION" | "PROOF" | "BLOCKER" | "QUESTION" | "KILLED" | "NOTE";
    body: string;
    taskId: string | null;
    agentId: string | null;
    workspaceId: string | null;
    artifactPath: string | null;
    authorUserId: string | null;
    createdAt: string;
  }[];
};

/** `TrackAppendDiaryEntry` — path parameters. */
export type TrackAppendDiaryEntryPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackAppendDiaryEntry` — request body. */
export type TrackAppendDiaryEntryBody = {
  kind: "PROGRESS" | "FINDING" | "DECISION" | "PROOF" | "BLOCKER" | "QUESTION" | "KILLED" | "NOTE";
  body: string;
  taskId?: string | null | undefined;
  agentId?: string | null | undefined;
  workspaceId?: string | null | undefined;
  artifactPath?: string | null | undefined;
};

/** `TrackAppendDiaryEntry` — response `data`. */
export type TrackAppendDiaryEntryResponse = {
  id: string;
  trackId: string;
  kind: "PROGRESS" | "FINDING" | "DECISION" | "PROOF" | "BLOCKER" | "QUESTION" | "KILLED" | "NOTE";
  body: string;
  taskId: string | null;
  agentId: string | null;
  workspaceId: string | null;
  artifactPath: string | null;
  authorUserId: string | null;
  createdAt: string;
};

/** `TrackListMemoryEntries` — path parameters. */
export type TrackListMemoryEntriesPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackListMemoryEntries` — response `data`. */
export type TrackListMemoryEntriesResponse = {
  entries: {
    id: string;
    trackId: string;
    key: string;
    value: string;
    valueBytes: number;
    createdAt: string;
    updatedAt: string;
  }[];
  trackMemoryBytes: number;
  budgetBytes: number;
};

/** `TrackPutMemoryEntry` — path parameters. */
export type TrackPutMemoryEntryPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackPutMemoryEntry` — request body. */
export type TrackPutMemoryEntryBody = {
  key: string;
  value: string;
};

/** `TrackPutMemoryEntry` — response `data`. */
export type TrackPutMemoryEntryResponse = {
  entry: {
    id: string;
    trackId: string;
    key: string;
    value: string;
    valueBytes: number;
    createdAt: string;
    updatedAt: string;
  };
  trackMemoryBytes: number;
};

/** `TrackDeleteMemoryEntry` — path parameters. */
export type TrackDeleteMemoryEntryPathVars = {
  trackId: string;
  key: string;
};

/** `TrackDeleteMemoryEntry` — response `data`. */
export type TrackDeleteMemoryEntryResponse = {
  deleted: boolean;
  trackMemoryBytes: number;
};

/** `TrackListOrganizationEvents` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type TrackListOrganizationEventsParams = {
  limit?: number | undefined;
  cursor?: string | undefined;
  since?: string | undefined;
  type?: string | undefined;
};

/** `TrackListOrganizationEvents` — response `data`. */
export type TrackListOrganizationEventsResponse = {
  events: {
    id: string;
    trackId: string | null;
    type: string;
    payload: unknown;
    actorUserId: string | null;
    actorAgentId: string | null;
    createdAt: string;
  }[];
  nextCursor: string | null;
};

/** `TrackListEvents` — path parameters. */
export type TrackListEventsPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackListEvents` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type TrackListEventsParams = {
  limit?: number | undefined;
};

/** `TrackListEvents` — response `data`. */
export type TrackListEventsResponse = {
  events: {
    id: string;
    trackId: string | null;
    type: string;
    payload: unknown;
    actorUserId: string | null;
    actorAgentId: string | null;
    createdAt: string;
  }[];
};

/** `TrackAppendEvent` — path parameters. */
export type TrackAppendEventPathVars = TrackUpdateCurrentStepPathVars;

/** `TrackAppendEvent` — request body. */
export type TrackAppendEventBody = {
  type: string;
  payload?: { [key: string]: unknown } | null | undefined;
  actorAgentId: string;
};

/** `TrackAppendEvent` — response `data`. */
export type TrackAppendEventResponse = {
  id: string;
  trackId: string | null;
  type: string;
  payload: unknown;
  actorUserId: string | null;
  actorAgentId: string | null;
  createdAt: string;
};

/** `UserGroupsList` — response `data`. */
export type UserGroupsListResponse = {
  userGroups: {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
    memberUserIds: string[];
    memberCount: number;
  }[];
};

/** `UserGroupsCreate` — request body. */
export type UserGroupsCreateBody = {
  name: string;
  userIds?: string[] | undefined;
};

/** `UserGroupsCreate` — response `data`. */
export type UserGroupsCreateResponse = {
  userGroup: {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
    memberUserIds: string[];
    memberCount: number;
  };
};

/** `UserGroupsUpdate` — path parameters. */
export type UserGroupsUpdatePathVars = {
  userGroupId: string;
};

/** `UserGroupsUpdate` — request body. */
export type UserGroupsUpdateBody = UserGroupsCreateBody;

/** `UserGroupsUpdate` — response `data`. */
export type UserGroupsUpdateResponse = UserGroupsCreateResponse;

/** `UserGroupsDelete` — path parameters. */
export type UserGroupsDeletePathVars = UserGroupsUpdatePathVars;

/** `UserGroupsDelete` — response `data`. */
export type UserGroupsDeleteResponse = {
  deleted: true;
  revokedPermissionCount: number;
};

/** `UserGroupsAddMember` — path parameters. */
export type UserGroupsAddMemberPathVars = UserGroupsUpdatePathVars;

/** `UserGroupsAddMember` — request body. */
export type UserGroupsAddMemberBody = {
  userId: string;
};

/** `UserGroupsAddMember` — response `data`. */
export type UserGroupsAddMemberResponse = UserGroupsCreateResponse;

/** `UserGroupsRemoveMember` — path parameters. */
export type UserGroupsRemoveMemberPathVars = UserGroupsUpdatePathVars;

/** `UserGroupsRemoveMember` — request body. */
export type UserGroupsRemoveMemberBody = UserGroupsAddMemberBody;

/** `UserGroupsRemoveMember` — response `data`. */
export type UserGroupsRemoveMemberResponse = UserGroupsCreateResponse;

/** `VaultProviderList` — response `data`. */
export type VaultProviderListResponse = {
  providers: {
    id: string;
    category: "ai_model" | "browser_automation" | "oauth" | "webhook" | "custom";
    displayName: string;
    requiredSecrets: string[];
    optionalSecrets: string[];
    description: string | null;
    docsUrl: string | null;
  }[];
};

/** `VaultSecretList` — response `data`. */
export type VaultSecretListResponse = {
  secrets: {
    provider: string;
    category: "ai_model" | "browser_automation" | "oauth" | "webhook" | "custom";
    source: "pool" | "byok";
    label: string | null;
    createdAt: string;
    updatedAt: string;
  }[];
};

/** `VaultSecretPut` — path parameters. */
export type VaultSecretPutPathVars = {
  provider: string;
};

/** `VaultSecretPut` — request body. */
export type VaultSecretPutBody = {
  secrets: { [key: string]: string };
  label?: string | undefined;
};

/** `VaultSecretPut` — response `data`. */
export type VaultSecretPutResponse = {
  provider: string;
  category: "ai_model" | "browser_automation" | "oauth" | "webhook" | "custom";
  source: "pool" | "byok";
  label: string | null;
  createdAt: string;
  updatedAt: string;
};

/** `VaultSecretDelete` — path parameters. */
export type VaultSecretDeletePathVars = VaultSecretPutPathVars;

/** `VaultSecretDelete` — response `data`. */
export type VaultSecretDeleteResponse = {
  provider: string;
  deleted: true;
};

/** `VibeRegisterAppAsTool` — path parameters. */
export type VibeRegisterAppAsToolPathVars = {
  appId: string;
};

/** `VibeRegisterAppAsTool` — request body. */
export type VibeRegisterAppAsToolBody = {
  openApiSpec: string;
  auth?: {
    type: "none";
  } | {
    type: "service_http";
    apiKey: string;
    authorization_type: "basic" | "bearer" | "custom";
    custom_header_name?: string | undefined;
    custom_header_prefix?: string | undefined;
  } | {
    type: "user_http";
    authorization_type: "basic" | "bearer" | "custom";
    custom_header_name?: string | undefined;
    custom_header_prefix?: string | undefined;
  } | {
    type: "oauth";
    grant_type: string;
    client_id: string;
    client_secret: string;
    client_url: string;
    authorization_url: string;
    scope?: string | undefined;
    extra_body_params?: { [key: string]: string } | undefined;
    tokenExchangeMethod?: "post" | "basicAuthHeader" | undefined;
  } | {
    type: "user_oauth";
    grant_type: string;
    authorization_type?: "basic" | "bearer" | "custom" | undefined;
    custom_header_name?: string | undefined;
    custom_header_prefix?: string | undefined;
  } | {
    type: "keys";
  } | undefined;
  name?: string | undefined;
  description?: string | undefined;
};

/** `VibeRegisterAppAsTool` — response `data`. */
export type VibeRegisterAppAsToolResponse = SkillsGetExternalToolResponse;

/** `VibeListApps` — query parameters. */
export type VibeListAppsParams = {
  archived?: "include" | "exclude" | "only" | undefined;
};

/** `VibeListApps` — response `data`. */
export type VibeListAppsResponse = {
  apps: {
    id: string;
    organizationId: string;
    name: string;
    displayName: string | null;
    description: string | null;
    requireApprovals: boolean;
    sessionAffinity: boolean;
    shipGateMode: "OFF" | "WARN" | "ENFORCE" | string;
    requireVerification: boolean;
    deployBranch: string;
    resourceQuotas: {
      cpuMhz: number;
      memoryMiB: number;
      maxInstances: number;
      minInstances?: number | undefined;
    };
    buildComputeSize: "MEDIUM" | "LARGE" | string;
    healthCheckConfig: {
      path: string;
      port: number | null;
      initialDelaySeconds: number;
      timeoutSeconds: number;
      intervalSeconds: number;
      healthyThreshold: number;
      unhealthyThreshold: number;
      smokeRoutes?: {
        name: string;
        path: string;
        expectStatus: number;
        auth: "none" | "edge_token" | string;
        assert: {
          kind: "json_path_absent";
          path: string;
        } | {
          kind: "json_path_present";
          path: string;
        } | {
          kind: "json_path_equals";
          path: string;
          value: string | number | boolean | null;
        } | {
          kind: string;
          [key: string]: unknown;
        } | null;
      }[] | undefined;
      smokeFailureThreshold?: number | undefined;
    };
    publicUrl: string | null;
    linkedToolId: string | null;
    visibility: "PRIVATE" | "PUBLIC" | string;
    edgeReachability: "ROUTED" | "UNROUTED" | "UNAVAILABLE" | "NO_SUCH_APP" | "UNKNOWN" | string | null;
    edgeReachabilityAt: string | null;
    edgeReachabilityDetail: string | null;
    icon?: {
      url: string;
      source: "UPLOAD" | "FAVICON" | string;
    } | null | undefined;
    archivedAt?: string | null | undefined;
    createdByUserId: string | null;
    createdAt: string;
    updatedAt: string;
    latestDeployment: {
      id: string;
      versionNumber: number;
      status: "BUILDING" | "AWAITING_APPROVAL" | "DEPLOYING" | "HEALTHY" | "FAILED" | "ROLLED_BACK" | "SUPERSEDED" | "DISPLACED" | "CANCELLED" | "RETIRED" | "ARCHIVED";
      triggerSha: string;
      triggerSource?: "GIT_PUSH" | "CLI" | "CONSOLE" | string | undefined;
      detectedPort?: number | null | undefined;
      errorReason: string | null;
      reasonCode: "BUILD_DISPATCH_FAILED" | "BUILD_TIMED_OUT" | "BUILD_PLACEMENT_TIMED_OUT" | "BUILD_LEASE_EXPIRED" | "BUILD_NODE_LOST" | "BUILD_LOST_BY_EXECUTOR" | "BUILD_EXECUTOR_FAULT" | "BUILD_EXECUTOR_QUEUE_TIMED_OUT" | "BUILD_EXECUTOR_TIMED_OUT" | "BUILD_EXECUTOR_STOPPED" | "BUILD_EXECUTOR_FAILED" | "IMAGE_PUSH_DENIED" | "LEGACY_DOCKER_BUILDER" | "GIT_CREDENTIAL_REFUSED" | "GIT_REPOSITORY_NOT_FOUND" | "GIT_HOST_REFUSED_COMMIT" | "GIT_HOST_UNREACHABLE" | "SUBMODULE_FETCH_FAILED" | "SUBMODULE_FETCH_TIMED_OUT" | "GIT_LFS_UNAVAILABLE" | "COMMIT_NOT_IN_REPOSITORY" | "COMMIT_AMBIGUOUS" | "NPM_PACKAGE_NOT_FOUND" | "BUILD_HEAP_OUT_OF_MEMORY" | "BUILD_STEP_OOM_KILLED" | "BUILD_STEP_FAILED" | "IMAGE_TAG_UNREADABLE" | "BUILD_RUNNER_FAILED" | "SUBMODULE_PRIVATE_ADDRESS" | "SUBMODULE_URL_NOT_FETCHABLE" | "SUBMODULE_HOST_UNRESOLVED" | "GIT_LFS_FOREIGN_SERVER" | "GIT_HOST_ADDRESS_REFUSED" | "BUILDER_GIT_TOO_OLD" | "BASE_IMAGE_REGISTRY_REFUSED" | "BASE_IMAGE_NOT_FOUND" | "BASE_IMAGE_CACHE_UNAVAILABLE" | "DEPLOY_DISPATCH_FAILED" | "DEPLOY_EDGE_AUTH_TOKEN_MISSING" | "DEPLOY_TIMED_OUT" | "DEPLOY_FAILED_TO_START" | "DEPLOY_HEALTH_CHECK_FAILED" | "DEPLOY_CRASH_LOOPED_DURING_ROLLOUT" | "DEPLOY_CRASH_LOOPED_WHILE_SERVING_RESTORED" | "DEPLOY_CRASH_LOOPED_WHILE_SERVING_APP_DOWN" | "DEPLOY_SMOKE_FAILED_RESTORED" | "DEPLOY_SMOKE_FAILED_APP_DOWN" | "IMAGE_PULL_AUTH_FAILED" | "IMAGE_PULL_AUTH_FAILED_APP_DOWN" | "COST_SAFETY_ROLLBACK" | null;
      createdAt: string;
      screenshot: {
        url: string;
        versionNumber: number;
        capturedAt: string;
      } | null;
    } | null;
    servingDeployment: {
      id: string;
      versionNumber: number;
      status: "BUILDING" | "AWAITING_APPROVAL" | "DEPLOYING" | "HEALTHY" | "FAILED" | "ROLLED_BACK" | "SUPERSEDED" | "DISPLACED" | "CANCELLED" | "RETIRED" | "ARCHIVED";
      triggerSha: string;
      triggerSource?: "GIT_PUSH" | "CLI" | "CONSOLE" | string | undefined;
      detectedPort?: number | null | undefined;
      errorReason: string | null;
      reasonCode: "BUILD_DISPATCH_FAILED" | "BUILD_TIMED_OUT" | "BUILD_PLACEMENT_TIMED_OUT" | "BUILD_LEASE_EXPIRED" | "BUILD_NODE_LOST" | "BUILD_LOST_BY_EXECUTOR" | "BUILD_EXECUTOR_FAULT" | "BUILD_EXECUTOR_QUEUE_TIMED_OUT" | "BUILD_EXECUTOR_TIMED_OUT" | "BUILD_EXECUTOR_STOPPED" | "BUILD_EXECUTOR_FAILED" | "IMAGE_PUSH_DENIED" | "LEGACY_DOCKER_BUILDER" | "GIT_CREDENTIAL_REFUSED" | "GIT_REPOSITORY_NOT_FOUND" | "GIT_HOST_REFUSED_COMMIT" | "GIT_HOST_UNREACHABLE" | "SUBMODULE_FETCH_FAILED" | "SUBMODULE_FETCH_TIMED_OUT" | "GIT_LFS_UNAVAILABLE" | "COMMIT_NOT_IN_REPOSITORY" | "COMMIT_AMBIGUOUS" | "NPM_PACKAGE_NOT_FOUND" | "BUILD_HEAP_OUT_OF_MEMORY" | "BUILD_STEP_OOM_KILLED" | "BUILD_STEP_FAILED" | "IMAGE_TAG_UNREADABLE" | "BUILD_RUNNER_FAILED" | "SUBMODULE_PRIVATE_ADDRESS" | "SUBMODULE_URL_NOT_FETCHABLE" | "SUBMODULE_HOST_UNRESOLVED" | "GIT_LFS_FOREIGN_SERVER" | "GIT_HOST_ADDRESS_REFUSED" | "BUILDER_GIT_TOO_OLD" | "BASE_IMAGE_REGISTRY_REFUSED" | "BASE_IMAGE_NOT_FOUND" | "BASE_IMAGE_CACHE_UNAVAILABLE" | "DEPLOY_DISPATCH_FAILED" | "DEPLOY_EDGE_AUTH_TOKEN_MISSING" | "DEPLOY_TIMED_OUT" | "DEPLOY_FAILED_TO_START" | "DEPLOY_HEALTH_CHECK_FAILED" | "DEPLOY_CRASH_LOOPED_DURING_ROLLOUT" | "DEPLOY_CRASH_LOOPED_WHILE_SERVING_RESTORED" | "DEPLOY_CRASH_LOOPED_WHILE_SERVING_APP_DOWN" | "DEPLOY_SMOKE_FAILED_RESTORED" | "DEPLOY_SMOKE_FAILED_APP_DOWN" | "IMAGE_PULL_AUTH_FAILED" | "IMAGE_PULL_AUTH_FAILED_APP_DOWN" | "COST_SAFETY_ROLLBACK" | null;
      createdAt: string;
      screenshot: {
        url: string;
        versionNumber: number;
        capturedAt: string;
      } | null;
    } | null;
    deployability: "DEPLOYABLE" | "NO_SOURCE_ATTACHED" | "SOURCE_NOT_READY" | string;
    gitProject: {
      id: string;
      name: string;
      status: "PENDING" | "READY" | "FAILED" | "ARCHIVED";
    } | null;
    createdBy?: {
      id: string;
      firstName: string | null;
      lastName: string | null;
    } | null | undefined;
    deploymentHistory?: {
      recent: {
        versionNumber: number;
        status: "BUILDING" | "AWAITING_APPROVAL" | "DEPLOYING" | "HEALTHY" | "FAILED" | "ROLLED_BACK" | "SUPERSEDED" | "DISPLACED" | "CANCELLED" | "RETIRED" | "ARCHIVED";
      }[];
      total: number;
      succeeded: number;
      failed: number;
      inFlight: number;
    } | null | undefined;
    archivedBy?: {
      id: string;
      firstName: string | null;
      lastName: string | null;
    } | null | undefined;
    parkedDeployment?: {
      id: string;
      versionNumber: number;
      status: "BUILDING" | "AWAITING_APPROVAL" | "DEPLOYING" | "HEALTHY" | "FAILED" | "ROLLED_BACK" | "SUPERSEDED" | "DISPLACED" | "CANCELLED" | "RETIRED" | "ARCHIVED";
      triggerSha: string;
      triggerSource?: "GIT_PUSH" | "CLI" | "CONSOLE" | string | undefined;
      detectedPort?: number | null | undefined;
      errorReason: string | null;
      reasonCode: "BUILD_DISPATCH_FAILED" | "BUILD_TIMED_OUT" | "BUILD_PLACEMENT_TIMED_OUT" | "BUILD_LEASE_EXPIRED" | "BUILD_NODE_LOST" | "BUILD_LOST_BY_EXECUTOR" | "BUILD_EXECUTOR_FAULT" | "BUILD_EXECUTOR_QUEUE_TIMED_OUT" | "BUILD_EXECUTOR_TIMED_OUT" | "BUILD_EXECUTOR_STOPPED" | "BUILD_EXECUTOR_FAILED" | "IMAGE_PUSH_DENIED" | "LEGACY_DOCKER_BUILDER" | "GIT_CREDENTIAL_REFUSED" | "GIT_REPOSITORY_NOT_FOUND" | "GIT_HOST_REFUSED_COMMIT" | "GIT_HOST_UNREACHABLE" | "SUBMODULE_FETCH_FAILED" | "SUBMODULE_FETCH_TIMED_OUT" | "GIT_LFS_UNAVAILABLE" | "COMMIT_NOT_IN_REPOSITORY" | "COMMIT_AMBIGUOUS" | "NPM_PACKAGE_NOT_FOUND" | "BUILD_HEAP_OUT_OF_MEMORY" | "BUILD_STEP_OOM_KILLED" | "BUILD_STEP_FAILED" | "IMAGE_TAG_UNREADABLE" | "BUILD_RUNNER_FAILED" | "SUBMODULE_PRIVATE_ADDRESS" | "SUBMODULE_URL_NOT_FETCHABLE" | "SUBMODULE_HOST_UNRESOLVED" | "GIT_LFS_FOREIGN_SERVER" | "GIT_HOST_ADDRESS_REFUSED" | "BUILDER_GIT_TOO_OLD" | "BASE_IMAGE_REGISTRY_REFUSED" | "BASE_IMAGE_NOT_FOUND" | "BASE_IMAGE_CACHE_UNAVAILABLE" | "DEPLOY_DISPATCH_FAILED" | "DEPLOY_EDGE_AUTH_TOKEN_MISSING" | "DEPLOY_TIMED_OUT" | "DEPLOY_FAILED_TO_START" | "DEPLOY_HEALTH_CHECK_FAILED" | "DEPLOY_CRASH_LOOPED_DURING_ROLLOUT" | "DEPLOY_CRASH_LOOPED_WHILE_SERVING_RESTORED" | "DEPLOY_CRASH_LOOPED_WHILE_SERVING_APP_DOWN" | "DEPLOY_SMOKE_FAILED_RESTORED" | "DEPLOY_SMOKE_FAILED_APP_DOWN" | "IMAGE_PULL_AUTH_FAILED" | "IMAGE_PULL_AUTH_FAILED_APP_DOWN" | "COST_SAFETY_ROLLBACK" | null;
      createdAt: string;
      screenshot: {
        url: string;
        versionNumber: number;
        capturedAt: string;
      } | null;
    } | null | undefined;
  }[];
};

/** `VibeGetApp` — path parameters. */
export type VibeGetAppPathVars = {
  appId: string;
};

/** `VibeGetApp` — response `data`. */
export type VibeGetAppResponse = {
  app: {
    id: string;
    organizationId: string;
    name: string;
    displayName: string | null;
    description: string | null;
    requireApprovals: boolean;
    sessionAffinity: boolean;
    shipGateMode: "OFF" | "WARN" | "ENFORCE" | string;
    requireVerification: boolean;
    deployBranch: string;
    resourceQuotas: {
      cpuMhz: number;
      memoryMiB: number;
      maxInstances: number;
      minInstances?: number | undefined;
    };
    buildComputeSize: "MEDIUM" | "LARGE" | string;
    healthCheckConfig: {
      path: string;
      port: number | null;
      initialDelaySeconds: number;
      timeoutSeconds: number;
      intervalSeconds: number;
      healthyThreshold: number;
      unhealthyThreshold: number;
      smokeRoutes?: {
        name: string;
        path: string;
        expectStatus: number;
        auth: "none" | "edge_token" | string;
        assert: {
          kind: "json_path_absent";
          path: string;
        } | {
          kind: "json_path_present";
          path: string;
        } | {
          kind: "json_path_equals";
          path: string;
          value: string | number | boolean | null;
        } | {
          kind: string;
          [key: string]: unknown;
        } | null;
      }[] | undefined;
      smokeFailureThreshold?: number | undefined;
    };
    publicUrl: string | null;
    linkedToolId: string | null;
    visibility: "PRIVATE" | "PUBLIC" | string;
    edgeReachability: "ROUTED" | "UNROUTED" | "UNAVAILABLE" | "NO_SUCH_APP" | "UNKNOWN" | string | null;
    edgeReachabilityAt: string | null;
    edgeReachabilityDetail: string | null;
    icon?: {
      url: string;
      source: "UPLOAD" | "FAVICON" | string;
    } | null | undefined;
    archivedAt?: string | null | undefined;
    createdByUserId: string | null;
    createdAt: string;
    updatedAt: string;
  };
  deployability: "DEPLOYABLE" | "NO_SOURCE_ATTACHED" | "SOURCE_NOT_READY" | string;
  gitProject: {
    id: string;
    name: string;
    status: "PENDING" | "READY" | "FAILED" | "ARCHIVED";
  } | null;
  runningCopies?: number | null | undefined;
  archivedBy?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null | undefined;
  parkedDeployment?: {
    id: string;
    versionNumber: number;
    status: "BUILDING" | "AWAITING_APPROVAL" | "DEPLOYING" | "HEALTHY" | "FAILED" | "ROLLED_BACK" | "SUPERSEDED" | "DISPLACED" | "CANCELLED" | "RETIRED" | "ARCHIVED";
    triggerSha: string;
    triggerSource?: "GIT_PUSH" | "CLI" | "CONSOLE" | string | undefined;
    detectedPort?: number | null | undefined;
    errorReason: string | null;
    reasonCode: "BUILD_DISPATCH_FAILED" | "BUILD_TIMED_OUT" | "BUILD_PLACEMENT_TIMED_OUT" | "BUILD_LEASE_EXPIRED" | "BUILD_NODE_LOST" | "BUILD_LOST_BY_EXECUTOR" | "BUILD_EXECUTOR_FAULT" | "BUILD_EXECUTOR_QUEUE_TIMED_OUT" | "BUILD_EXECUTOR_TIMED_OUT" | "BUILD_EXECUTOR_STOPPED" | "BUILD_EXECUTOR_FAILED" | "IMAGE_PUSH_DENIED" | "LEGACY_DOCKER_BUILDER" | "GIT_CREDENTIAL_REFUSED" | "GIT_REPOSITORY_NOT_FOUND" | "GIT_HOST_REFUSED_COMMIT" | "GIT_HOST_UNREACHABLE" | "SUBMODULE_FETCH_FAILED" | "SUBMODULE_FETCH_TIMED_OUT" | "GIT_LFS_UNAVAILABLE" | "COMMIT_NOT_IN_REPOSITORY" | "COMMIT_AMBIGUOUS" | "NPM_PACKAGE_NOT_FOUND" | "BUILD_HEAP_OUT_OF_MEMORY" | "BUILD_STEP_OOM_KILLED" | "BUILD_STEP_FAILED" | "IMAGE_TAG_UNREADABLE" | "BUILD_RUNNER_FAILED" | "SUBMODULE_PRIVATE_ADDRESS" | "SUBMODULE_URL_NOT_FETCHABLE" | "SUBMODULE_HOST_UNRESOLVED" | "GIT_LFS_FOREIGN_SERVER" | "GIT_HOST_ADDRESS_REFUSED" | "BUILDER_GIT_TOO_OLD" | "BASE_IMAGE_REGISTRY_REFUSED" | "BASE_IMAGE_NOT_FOUND" | "BASE_IMAGE_CACHE_UNAVAILABLE" | "DEPLOY_DISPATCH_FAILED" | "DEPLOY_EDGE_AUTH_TOKEN_MISSING" | "DEPLOY_TIMED_OUT" | "DEPLOY_FAILED_TO_START" | "DEPLOY_HEALTH_CHECK_FAILED" | "DEPLOY_CRASH_LOOPED_DURING_ROLLOUT" | "DEPLOY_CRASH_LOOPED_WHILE_SERVING_RESTORED" | "DEPLOY_CRASH_LOOPED_WHILE_SERVING_APP_DOWN" | "DEPLOY_SMOKE_FAILED_RESTORED" | "DEPLOY_SMOKE_FAILED_APP_DOWN" | "IMAGE_PULL_AUTH_FAILED" | "IMAGE_PULL_AUTH_FAILED_APP_DOWN" | "COST_SAFETY_ROLLBACK" | null;
    createdAt: string;
    screenshot: {
      url: string;
      versionNumber: number;
      capturedAt: string;
    } | null;
  } | null | undefined;
};

/** `VibeGetGitProjectCopyAccess` — path parameters. */
export type VibeGetGitProjectCopyAccessPathVars = {
  gitProjectId: string;
};

/** `VibeGetGitProjectCopyAccess` — response `data`. */
export type VibeGetGitProjectCopyAccessResponse = {
  gitProjectId: string;
  gitProjectName: string;
  copyUrl: string;
  username: string;
  token: string;
  cloneUrl: string;
  defaultBranch?: string | undefined;
  expiresAt: string;
};

/** `VibeQuoteAppSize` — path parameters. */
export type VibeQuoteAppSizePathVars = VibeGetAppPathVars;

/** `VibeQuoteAppSize` — query parameters.
 *
 * Narrower than the contract's inference at `$.cpuMhz` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.memoryMiB` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.maxInstances` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.minInstances` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type VibeQuoteAppSizeParams = {
  cpuMhz?: number | undefined;
  memoryMiB?: number | undefined;
  maxInstances?: number | undefined;
  minInstances?: number | undefined;
};

/** `VibeQuoteAppSize` — response `data`. */
export type VibeQuoteAppSizeResponse = {
  minutesPerMonth: number;
  current: {
    resourceQuotas: {
      cpuMhz: number;
      memoryMiB: number;
      maxInstances: number;
      minInstances?: number | undefined;
    };
    monthly: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    };
    monthlyAtMinInstances?: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    } | undefined;
    lines: {
      usageType: "VIBE_COMPUTE_MIN" | "VIBE_BUILD_MIN" | "VIBE_EGRESS_MB" | "VIBE_BACKUP_MIN" | "VIBE_MEMORY_GIB_MIN" | "VIBE_VCPU_MIN" | string;
      quantity: number;
      amount: {
        currency: "USD" | "EUR" | "GBP" | string;
        amountTenThousandths: number;
      };
    }[];
  };
  proposed: {
    resourceQuotas: {
      cpuMhz: number;
      memoryMiB: number;
      maxInstances: number;
      minInstances?: number | undefined;
    };
    monthly: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    };
    monthlyAtMinInstances?: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    } | undefined;
    lines: {
      usageType: "VIBE_COMPUTE_MIN" | "VIBE_BUILD_MIN" | "VIBE_EGRESS_MB" | "VIBE_BACKUP_MIN" | "VIBE_MEMORY_GIB_MIN" | "VIBE_VCPU_MIN" | string;
      quantity: number;
      amount: {
        currency: "USD" | "EUR" | "GBP" | string;
        amountTenThousandths: number;
      };
    }[];
  };
  monthlyChange: {
    currency: "USD" | "EUR" | "GBP" | string;
    amountTenThousandths: number;
  };
  raisesMonthlyEstimate: boolean;
  spendCeiling: {
    monthly: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    };
    forecastWithChange: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    };
    headroom: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    };
    withinCeiling: boolean;
  } | null;
};

/** `VibeResizeApp` — path parameters. */
export type VibeResizeAppPathVars = VibeGetAppPathVars;

/** `VibeResizeApp` — request body. */
export type VibeResizeAppBody = {
  resourceQuotas: {
    cpuMhz: number;
    memoryMiB: number;
    maxInstances: number;
    minInstances?: number | undefined;
  };
  confirmPrice?: boolean | undefined;
};

/** `VibeResizeApp` — response `data`. */
export type VibeResizeAppResponse = {
  status: "updated";
  app: {
    id: string;
    organizationId: string;
    name: string;
    displayName: string | null;
    description: string | null;
    requireApprovals: boolean;
    sessionAffinity: boolean;
    shipGateMode: "OFF" | "WARN" | "ENFORCE" | string;
    requireVerification: boolean;
    deployBranch: string;
    resourceQuotas: {
      cpuMhz: number;
      memoryMiB: number;
      maxInstances: number;
      minInstances?: number | undefined;
    };
    buildComputeSize: "MEDIUM" | "LARGE" | string;
    healthCheckConfig: {
      path: string;
      port: number | null;
      initialDelaySeconds: number;
      timeoutSeconds: number;
      intervalSeconds: number;
      healthyThreshold: number;
      unhealthyThreshold: number;
      smokeRoutes?: {
        name: string;
        path: string;
        expectStatus: number;
        auth: "none" | "edge_token" | string;
        assert: {
          kind: "json_path_absent";
          path: string;
        } | {
          kind: "json_path_present";
          path: string;
        } | {
          kind: "json_path_equals";
          path: string;
          value: string | number | boolean | null;
        } | {
          kind: string;
          [key: string]: unknown;
        } | null;
      }[] | undefined;
      smokeFailureThreshold?: number | undefined;
    };
    publicUrl: string | null;
    linkedToolId: string | null;
    visibility: "PRIVATE" | "PUBLIC" | string;
    edgeReachability: "ROUTED" | "UNROUTED" | "UNAVAILABLE" | "NO_SUCH_APP" | "UNKNOWN" | string | null;
    edgeReachabilityAt: string | null;
    edgeReachabilityDetail: string | null;
    icon?: {
      url: string;
      source: "UPLOAD" | "FAVICON" | string;
    } | null | undefined;
    archivedAt?: string | null | undefined;
    createdByUserId: string | null;
    createdAt: string;
    updatedAt: string;
  };
} | {
  status: "price_confirmation_required";
  quote: {
    minutesPerMonth: number;
    current: {
      resourceQuotas: {
        cpuMhz: number;
        memoryMiB: number;
        maxInstances: number;
        minInstances?: number | undefined;
      };
      monthly: {
        currency: "USD" | "EUR" | "GBP" | string;
        amountTenThousandths: number;
      };
      monthlyAtMinInstances?: {
        currency: "USD" | "EUR" | "GBP" | string;
        amountTenThousandths: number;
      } | undefined;
      lines: {
        usageType: "VIBE_COMPUTE_MIN" | "VIBE_BUILD_MIN" | "VIBE_EGRESS_MB" | "VIBE_BACKUP_MIN" | "VIBE_MEMORY_GIB_MIN" | "VIBE_VCPU_MIN" | string;
        quantity: number;
        amount: {
          currency: "USD" | "EUR" | "GBP" | string;
          amountTenThousandths: number;
        };
      }[];
    };
    proposed: {
      resourceQuotas: {
        cpuMhz: number;
        memoryMiB: number;
        maxInstances: number;
        minInstances?: number | undefined;
      };
      monthly: {
        currency: "USD" | "EUR" | "GBP" | string;
        amountTenThousandths: number;
      };
      monthlyAtMinInstances?: {
        currency: "USD" | "EUR" | "GBP" | string;
        amountTenThousandths: number;
      } | undefined;
      lines: {
        usageType: "VIBE_COMPUTE_MIN" | "VIBE_BUILD_MIN" | "VIBE_EGRESS_MB" | "VIBE_BACKUP_MIN" | "VIBE_MEMORY_GIB_MIN" | "VIBE_VCPU_MIN" | string;
        quantity: number;
        amount: {
          currency: "USD" | "EUR" | "GBP" | string;
          amountTenThousandths: number;
        };
      }[];
    };
    monthlyChange: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    };
    raisesMonthlyEstimate: boolean;
    spendCeiling: {
      monthly: {
        currency: "USD" | "EUR" | "GBP" | string;
        amountTenThousandths: number;
      };
      forecastWithChange: {
        currency: "USD" | "EUR" | "GBP" | string;
        amountTenThousandths: number;
      };
      headroom: {
        currency: "USD" | "EUR" | "GBP" | string;
        amountTenThousandths: number;
      };
      withinCeiling: boolean;
    } | null;
  };
  message: string;
} | {
  status: string;
  [key: string]: unknown;
};

/** `VibeGetSpendCeiling` — response `data`. */
export type VibeGetSpendCeilingResponse = {
  monthly: {
    currency: "USD" | "EUR" | "GBP" | string;
    amountTenThousandths: number;
  } | null;
  reached: boolean;
  month: {
    billingPeriod: string;
    actual: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    };
    forecast: {
      currency: "USD" | "EUR" | "GBP" | string;
      amountTenThousandths: number;
    };
  };
};

/** `VibeSetSpendCeiling` — request body. */
export type VibeSetSpendCeilingBody = {
  monthly: {
    currency: "USD" | "EUR" | "GBP";
    amountTenThousandths: number;
  };
};

/** `VibeSetSpendCeiling` — response `data`. */
export type VibeSetSpendCeilingResponse = VibeGetSpendCeilingResponse;

/** `VibeClearSpendCeiling` — response `data`. */
export type VibeClearSpendCeilingResponse = {
  cleared: boolean;
};

/** `VoiceList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type VoiceListParams = {
  provider: "openai" | "gemini" | "gpt-live";
  model: string;
  search?: string | undefined;
  language?: string | undefined;
  page?: number | undefined;
  limit?: number | undefined;
};

/** `VoiceList` — response `data`. */
export type VoiceListResponse = {
  provider: "openai" | "gemini" | "gpt-live";
  model: string;
  voices: {
    id: string;
    name: string;
    language: string | null;
    accent: string | null;
    gender: "female" | "male" | "neutral" | null;
    description: string | null;
    preview: "available" | "unavailable";
  }[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  source: "static" | "live" | "stale" | "builtin";
};

/** `VoicePreview` — request body. */
export type VoicePreviewBody = {
  provider: "openai" | "gemini" | "gpt-live";
  model: string;
  voiceId: string;
};

/** `WebhookEventTypeList` — response `data`.
 *
 * Not asserted equal to the contract at `$.eventTypes[].sample{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.eventTypes[].sample{value}[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.eventTypes[].sample{value}{value}`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type WebhookEventTypeListResponse = {
  eventTypes: {
    name: string;
    description: string;
    sample: { [key: string]: V1RecursiveOutput4 };
  }[];
};

/** `WebhookEndpointCreate` — request body. */
export type WebhookEndpointCreateBody = {
  externalId: string;
  url: string;
  eventTypes: string[];
};

/** `WebhookEndpointCreate` — response `data`. */
export type WebhookEndpointCreateResponse = {
  id: string;
  externalId: string | null;
  url: string;
  eventTypes: string[] | null;
  status: "ACTIVE" | "DISABLED";
  createdAt: string;
  failingSince: string | null;
  lastStatusChange: {
    status: "ACTIVE" | "DISABLED";
    reason: string | null;
    at: string;
    automatic: boolean;
  } | null;
  created: boolean;
  secret: string | null;
};

/** `WebhookEndpointList` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type WebhookEndpointListParams = {
  status?: "ACTIVE" | "DISABLED" | undefined;
  limit?: number | undefined;
  cursor?: string | undefined;
};

/** `WebhookEndpointList` — response `data`. */
export type WebhookEndpointListResponse = {
  items: {
    id: string;
    externalId: string | null;
    url: string;
    eventTypes: string[] | null;
    status: "ACTIVE" | "DISABLED";
    createdAt: string;
    failingSince: string | null;
    lastStatusChange: {
      status: "ACTIVE" | "DISABLED";
      reason: string | null;
      at: string;
      automatic: boolean;
    } | null;
  }[];
  nextCursor: string | null;
};

/** `WebhookEndpointGet` — path parameters. */
export type WebhookEndpointGetPathVars = {
  endpointId: string;
};

/** `WebhookEndpointGet` — response `data`. */
export type WebhookEndpointGetResponse = {
  id: string;
  externalId: string | null;
  url: string;
  eventTypes: string[] | null;
  status: "ACTIVE" | "DISABLED";
  createdAt: string;
  failingSince: string | null;
  lastStatusChange: {
    status: "ACTIVE" | "DISABLED";
    reason: string | null;
    at: string;
    automatic: boolean;
  } | null;
};

/** `WebhookEndpointUpdate` — path parameters. */
export type WebhookEndpointUpdatePathVars = WebhookEndpointGetPathVars;

/** `WebhookEndpointUpdate` — request body. */
export type WebhookEndpointUpdateBody = {
  url?: string | undefined;
  eventTypes?: string[] | undefined;
};

/** `WebhookEndpointUpdate` — response `data`. */
export type WebhookEndpointUpdateResponse = WebhookEndpointGetResponse;

/** `WebhookEndpointDelete` — path parameters. */
export type WebhookEndpointDeletePathVars = WebhookEndpointGetPathVars;

/** `WebhookEndpointDelete` — response `data`. */
export type WebhookEndpointDeleteResponse = {
  id: string;
  deleted: true;
};

/** `WebhookEndpointEnable` — path parameters. */
export type WebhookEndpointEnablePathVars = WebhookEndpointGetPathVars;

/** `WebhookEndpointEnable` — request body. */
export type WebhookEndpointEnableBody = {
  reason?: string | undefined;
};

/** `WebhookEndpointEnable` — response `data`. */
export type WebhookEndpointEnableResponse = WebhookEndpointGetResponse;

/** `WebhookEndpointDisable` — path parameters. */
export type WebhookEndpointDisablePathVars = WebhookEndpointGetPathVars;

/** `WebhookEndpointDisable` — request body. */
export type WebhookEndpointDisableBody = WebhookEndpointEnableBody;

/** `WebhookEndpointDisable` — response `data`. */
export type WebhookEndpointDisableResponse = WebhookEndpointGetResponse;

/** `WebhookEndpointRotateSecret` — path parameters. */
export type WebhookEndpointRotateSecretPathVars = WebhookEndpointGetPathVars;

/** `WebhookEndpointRotateSecret` — request body. */
export type WebhookEndpointRotateSecretBody = {
  overlapSeconds?: number | undefined;
};

/** `WebhookEndpointRotateSecret` — response `data`. */
export type WebhookEndpointRotateSecretResponse = {
  secret: string;
  previousSecretExpiresAt: string | null;
};

/** `WebhookDeliveryList` — path parameters. */
export type WebhookDeliveryListPathVars = WebhookEndpointGetPathVars;

/** `WebhookDeliveryList` — query parameters.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type WebhookDeliveryListParams = {
  status?: "PENDING" | "DELIVERED" | "DEAD" | undefined;
  from?: string | undefined;
  to?: string | undefined;
  limit?: number | undefined;
  cursor?: string | undefined;
};

/** `WebhookDeliveryList` — response `data`. */
export type WebhookDeliveryListResponse = {
  items: {
    id: string;
    messageId: string;
    eventType: string;
    status: "PENDING" | "DELIVERED" | "DEAD";
    deadReason: "EXHAUSTED" | "ENDPOINT_DISABLED" | "BODY_EXPIRED" | null;
    createdAt: string;
    replayable: boolean;
    lastAttempt: {
      attempt: number;
      succeeded: boolean;
      statusCode: number | null;
      errorClass: string | null;
      durationMs: number;
      attemptedAt: string;
    } | null;
  }[];
  nextCursor: string | null;
};

/** `WebhookDeliveryGet` — path parameters. */
export type WebhookDeliveryGetPathVars = {
  endpointId: string;
  deliveryId: string;
};

/** `WebhookDeliveryGet` — response `data`. */
export type WebhookDeliveryGetResponse = {
  id: string;
  messageId: string;
  eventType: string;
  status: "PENDING" | "DELIVERED" | "DEAD";
  deadReason: "EXHAUSTED" | "ENDPOINT_DISABLED" | "BODY_EXPIRED" | null;
  createdAt: string;
  replayable: boolean;
  lastAttempt: {
    attempt: number;
    succeeded: boolean;
    statusCode: number | null;
    errorClass: string | null;
    durationMs: number;
    attemptedAt: string;
  } | null;
  runCount: number;
  runs: {
    id: string;
    createdAt: string;
    publishedAt: string | null;
    attempts: {
      attempt: number;
      succeeded: boolean;
      statusCode: number | null;
      errorClass: string | null;
      durationMs: number;
      attemptedAt: string;
    }[];
  }[];
};

/** `WebhookDeliveryReplay` — path parameters. */
export type WebhookDeliveryReplayPathVars = WebhookDeliveryGetPathVars;

/** `WebhookDeliveryReplay` — response `data`. */
export type WebhookDeliveryReplayResponse = {
  runId: string;
};

/** `WebhookEndpointReplay` — path parameters. */
export type WebhookEndpointReplayPathVars = WebhookEndpointGetPathVars;

/** `WebhookEndpointReplay` — request body. */
export type WebhookEndpointReplayBody = {
  from: string;
  to: string;
};

/** `WebhookEndpointReplay` — response `data`. */
export type WebhookEndpointReplayResponse = {
  replayed: number;
  expired: number;
};

/** `WebhookEndpointTest` — path parameters. */
export type WebhookEndpointTestPathVars = WebhookEndpointGetPathVars;

/** `WebhookEndpointTest` — request body. */
export type WebhookEndpointTestBody = {
  eventType: string;
};

/** `WebhookEndpointTest` — response `data`. */
export type WebhookEndpointTestResponse = {
  messageId: string;
  deliveryId: string;
};

/** `WorkflowBatchExecute` — path parameters. */
export type WorkflowBatchExecutePathVars = SkillsGetWorkflowPathVars;

/** `WorkflowBatchExecute` — request body. */
export type WorkflowBatchExecuteBody = {
  nodes?: {
    ref: string;
    type: string;
    label?: string | undefined;
    data?: { [key: string]: unknown } | undefined;
    parentId?: string | undefined;
    branches?: {
      ref: string;
      name: string;
      description?: string | undefined;
    }[] | undefined;
  }[] | undefined;
  edges?: {
    source: string;
    target: string;
    sourceHandle?: string | undefined;
    type?: "main" | "rewind" | undefined;
  }[] | undefined;
  deleteEdges?: string[] | undefined;
  triggerType?: "webhookTrigger" | "agentInputTrigger" | "scheduleTrigger" | "pluginTrigger" | "manualTrigger" | "platformListenerTrigger" | undefined;
};

/** `WorkflowBatchExecute` — response `data`. */
export type WorkflowBatchExecuteResponse = {
  created: {
    nodes: { [key: string]: string };
    edges: string[];
    branches: { [key: string]: string };
  };
};

/** `WorkflowBuilderListNodeTypes` — response `data`. */
export type WorkflowBuilderListNodeTypesResponse = {
  type: string;
  label: string;
  description: string;
  category: string;
}[];

/** `WorkflowBuilderGetNodeTypeSchema` — path parameters. */
export type WorkflowBuilderGetNodeTypeSchemaPathVars = {
  nodeType: string;
};

/** `WorkflowBuilderGetNodeTypeSchema` — response `data`. */
export type WorkflowBuilderGetNodeTypeSchemaResponse = {
  type: string;
  label: string;
  description: string;
  category: string;
  fields: {
    required: {
      name: string;
      type: string;
      description: string;
      default?: unknown;
      values?: string[] | undefined;
    }[];
    optional: {
      name: string;
      type: string;
      description: string;
      default?: unknown;
      values?: string[] | undefined;
    }[];
    readOnly: string[];
    parametersSetup?: {
      description: string;
      entrySchema?: { [key: string]: string } | undefined;
    } | undefined;
  };
  defaultData: { [key: string]: unknown };
  connectionRules: {
    inputs: {
      min: number;
      max: number;
    };
    outputs: {
      min: number;
      max: number;
      note?: string | undefined;
    };
    canBeInsideLoop: boolean;
    canBeMasked: boolean;
    children?: string | undefined;
  };
  configurationSteps: {
    step: number;
    action: string;
    field: string;
    endpoint?: string | undefined;
    trigger?: string | undefined;
    description: string;
  }[];
  branchSchema?: { [key: string]: string } | undefined;
  logicSchema?: { [key: string]: unknown } | undefined;
  actionCatalog?: {
    description: string;
    categories: {
      category: "agents" | "tasks" | "collections" | "documents" | "documentTemplates" | "deployments" | "emulator" | "inbox" | "workflows" | "executions" | "workspace" | "memory";
      label: string;
      actions: {
        action: string;
        label: string;
        description: string;
        inputSchema: { [key: string]: {
          type: "string" | "number" | "boolean" | "object" | "array";
          description: string;
          constraints?: {
            allowedValues: (string | number)[];
            allowedOptions: {
              label: string;
              value: string | number;
            }[];
          } | undefined;
        } };
        outputFormat: {
          type: string;
          [key: string]: unknown;
        };
      }[];
    }[];
  } | undefined;
  runOutputSchema?: {
    description: string;
    fields: {
      name: string;
      type: string;
      description: string;
      default?: unknown;
      values?: string[] | undefined;
    }[];
  } | undefined;
  guide?: string | undefined;
  nonExecutable?: {
    reason: string;
  } | undefined;
};

/** `WorkflowBuilderListPlatformListenerEvents` — response `data`. */
export type WorkflowBuilderListPlatformListenerEventsResponse = {
  events: {
    eventType: string;
    label: string;
    category: string;
    description: string;
    filterFields: {
      key: string;
      label: string;
      fieldType: "agent-select" | "deployment-select" | "enum-select" | "number" | "text";
      options?: {
        value: string;
        label: string;
      }[] | undefined;
      dataSource?: "agents" | "deployments" | undefined;
      operators: ("eq" | "neq" | "in" | "nin" | "gt" | "gte" | "lt" | "lte")[];
    }[];
    samplePayload: { [key: string]: unknown };
  }[];
};

/** `WorkflowEdgeCreate` — path parameters. */
export type WorkflowEdgeCreatePathVars = SkillsGetWorkflowPathVars;

/** `WorkflowEdgeCreate` — request body. */
export type WorkflowEdgeCreateBody = {
  source: string;
  target: string;
  sourceHandle?: string | undefined;
  type?: "main" | "rewind" | undefined;
};

/** `WorkflowEdgeCreate` — response `data`. */
export type WorkflowEdgeCreateResponse = {
  id: string;
  source: string;
  target: string;
  type: string;
  sourceHandle?: string | undefined;
  targetHandle?: string | undefined;
};

/** `WorkflowEdgeDelete` — path parameters. */
export type WorkflowEdgeDeletePathVars = {
  workflowId: string;
  edgeId: string;
};

/** `WorkflowExecutionList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.workflowId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.includeChildExecutions` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.includeTestRuns` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type WorkflowExecutionListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  workflowId?: string | undefined;
  status?: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED" | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
  sortBy?: "createdAt" | "status" | undefined;
  order?: "asc" | "desc" | undefined;
  includeChildExecutions?: boolean | "0" | "1" | "true" | "false" | undefined;
  includeTestRuns?: boolean | "0" | "1" | "true" | "false" | undefined;
};

/** `WorkflowExecutionList` — response `data`. */
export type WorkflowExecutionListResponse = {
  id: string;
  workflowId: string;
  workflowName: string | null;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  startedAt: string | null;
  completedAt: string | null;
  duration: number | null;
  executionType: "run" | "loop_iteration" | "node_test";
  parentNodeId: string | null;
  nodeStatusCounts: {
    completed: number;
    failed: number;
    pending: number;
    running: number;
    skipped: number;
  };
  nodeExecutionStatusCounts: {
    completed: number;
    failed: number;
    pending: number;
    running: number;
    skipped: number;
  };
}[];

/** `WorkflowExecutionList` — one element of the page. */
export type WorkflowExecutionListItem = {
  id: string;
  workflowId: string;
  workflowName: string | null;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  startedAt: string | null;
  completedAt: string | null;
  duration: number | null;
  executionType: "run" | "loop_iteration" | "node_test";
  parentNodeId: string | null;
  nodeStatusCounts: {
    completed: number;
    failed: number;
    pending: number;
    running: number;
    skipped: number;
  };
  nodeExecutionStatusCounts: {
    completed: number;
    failed: number;
    pending: number;
    running: number;
    skipped: number;
  };
};

/** `WorkflowExecutionListForWorkflow` — path parameters. */
export type WorkflowExecutionListForWorkflowPathVars = SkillsGetWorkflowPathVars;

/** `WorkflowExecutionListForWorkflow` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.workflowId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.includeChildExecutions` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.includeTestRuns` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type WorkflowExecutionListForWorkflowParams = WorkflowExecutionListParams;

/** `WorkflowExecutionListForWorkflow` — response `data`. */
export type WorkflowExecutionListForWorkflowResponse = WorkflowExecutionListResponse;

/** `WorkflowExecutionListForWorkflow` — one element of the page. */
export type WorkflowExecutionListForWorkflowItem = WorkflowExecutionListItem;

/** `WorkflowExecutionPollByToken` — path parameters. */
export type WorkflowExecutionPollByTokenPathVars = {
  pollingToken: string;
};

/** `WorkflowExecutionPollByToken` — response `data`. */
export type WorkflowExecutionPollByTokenResponse = {
  executionId: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  outputData: unknown;
  createdAt: string;
  finishedAt: string | null;
};

/** `WorkflowExecutionPoll` — path parameters. */
export type WorkflowExecutionPollPathVars = {
  executionId: string;
};

/** `WorkflowExecutionPoll` — response `data`. */
export type WorkflowExecutionPollResponse = WorkflowExecutionPollByTokenResponse;

/** `WorkflowExecutionDiagnose` — path parameters. */
export type WorkflowExecutionDiagnosePathVars = WorkflowExecutionPollPathVars;

/** `WorkflowExecutionDiagnose` — query parameters.
 *
 * Narrower than the contract's inference at `$.verbose` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type WorkflowExecutionDiagnoseParams = {
  verbose?: boolean | "0" | "1" | "true" | "false" | undefined;
};

/** `WorkflowExecutionDiagnose` — response `data`.
 *
 * Not asserted equal to the contract at `$.nodes[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.nodes[].loopIterations[].nodes[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type WorkflowExecutionDiagnoseResponse = {
  executionId: string;
  workflowName: string | null;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  executionType: "run" | "loop_iteration" | "node_test";
  parentNodeId?: string | null | undefined;
  duration: number | null;
  startedAt: string | null;
  completedAt: string | null;
  error: string | null;
  nodeStatusCounts: {
    completed: number;
    failed: number;
    pending: number;
    running: number;
    skipped: number;
  };
  nodeExecutionStatusCounts: {
    completed: number;
    failed: number;
    pending: number;
    running: number;
    skipped: number;
  };
  nodes: V1RecursiveOutput5[];
};

/** `WorkflowExecutionGet` — path parameters. */
export type WorkflowExecutionGetPathVars = WorkflowExecutionPollPathVars;

/** `WorkflowExecutionGet` — response `data`. */
export type WorkflowExecutionGetResponse = {
  id: string;
  workflowId: string;
  workflowName: string | null;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  startedAt: string | null;
  completedAt: string | null;
  duration: number | null;
  executionType: "run" | "loop_iteration" | "node_test";
  parentNodeId: string | null;
  nodeStatusCounts: {
    completed: number;
    failed: number;
    pending: number;
    running: number;
    skipped: number;
  };
  nodeExecutionStatusCounts: {
    completed: number;
    failed: number;
    pending: number;
    running: number;
    skipped: number;
  };
  triggerType: "WEBHOOK" | "SCHEDULE" | "PLATFORM_EVENT" | "AGENT_INPUT" | "RETRIGGER" | "WORKFLOW_TEST" | "NODE_TEST" | "UNKNOWN" | null;
  triggerData: unknown;
  error: string | null;
  outputData: unknown;
  pollingToken: string | null;
};

/** `WorkflowExecutionGetNodeResult` — path parameters. */
export type WorkflowExecutionGetNodeResultPathVars = {
  executionId: string;
  nodeId: string;
};

/** `WorkflowExecutionGetNodeResult` — response `data`. */
export type WorkflowExecutionGetNodeResultResponse = {
  nodeId: string;
  nodeType: string | null;
  status: "PENDING" | "READY" | "RUNNING" | "COMPLETED" | "SKIPPED" | "WAITING" | "ERROR";
  input: unknown;
  output: unknown;
  duration: number | null;
  startedAt: string | null;
  completedAt: string | null;
  error: string | null;
  terminationReason: "condition_not_met" | "max_iterations_reached" | "condition_error" | "cancelled" | null;
  metadata: unknown;
};

/** `WorkflowExecutionGetOutput` — path parameters. */
export type WorkflowExecutionGetOutputPathVars = WorkflowExecutionPollPathVars;

/** `WorkflowExecutionGetOutput` — response `data`. */
export type WorkflowExecutionGetOutputResponse = {
  output: unknown;
};

/** `WorkflowExecutionRetryNode` — path parameters. */
export type WorkflowExecutionRetryNodePathVars = WorkflowExecutionGetNodeResultPathVars;

/** `WorkflowExecutionRetryNode` — response `data`. */
export type WorkflowExecutionRetryNodeResponse = {
  executionId: string;
  nodeId: string;
  status: "RETRYING";
};

/** `WorkflowExecutionCancel` — path parameters. */
export type WorkflowExecutionCancelPathVars = WorkflowExecutionPollPathVars;

/** `WorkflowExecutionCancel` — response `data`. */
export type WorkflowExecutionCancelResponse = {
  success: boolean;
  message: string;
  cancelledExecutions: number;
};

/** `WorkflowExecutionExport` — path parameters. */
export type WorkflowExecutionExportPathVars = WorkflowExecutionPollPathVars;

/** `WorkflowExecutionExport` — response `data`. */
export type WorkflowExecutionExportResponse = {
  url: string;
  expiresAt?: string | undefined;
};

/** `WorkflowNodeCreate` — path parameters. */
export type WorkflowNodeCreatePathVars = SkillsGetWorkflowPathVars;

/** `WorkflowNodeCreate` — request body. */
export type WorkflowNodeCreateBody = {
  type: string;
  position?: {
    x: number;
    y: number;
  } | undefined;
  data?: { [key: string]: unknown } | undefined;
  parentId?: string | undefined;
};

/** `WorkflowNodeCreate` — response `data`. */
export type WorkflowNodeCreateResponse = {
  id: string;
  type: string;
  data: { [key: string]: unknown };
  deletable?: boolean | undefined;
  parentId?: string | undefined;
  configStatus: "complete" | "incomplete" | "error";
  missingFields: string[];
  errors: string[];
  children?: {
    id: string;
    type: string;
    data: { [key: string]: unknown };
    parentId: string;
  }[] | undefined;
};

/** `WorkflowNodeGet` — path parameters. */
export type WorkflowNodeGetPathVars = {
  workflowId: string;
  nodeId: string;
};

/** `WorkflowNodeGet` — response `data`. */
export type WorkflowNodeGetResponse = WorkflowNodeCreateResponse;

/** `WorkflowNodeUpdate` — path parameters. */
export type WorkflowNodeUpdatePathVars = WorkflowNodeGetPathVars;

/** `WorkflowNodeUpdate` — request body. */
export type WorkflowNodeUpdateBody = {
  data?: { [key: string]: unknown } | undefined;
  parentId?: string | null | undefined;
  type?: undefined;
};

/** `WorkflowNodeUpdate` — response `data`. */
export type WorkflowNodeUpdateResponse = WorkflowNodeCreateResponse;

/** `WorkflowNodeDelete` — path parameters. */
export type WorkflowNodeDeletePathVars = WorkflowNodeGetPathVars;

/** `WorkflowNodeDelete` — response `data`. */
export type WorkflowNodeDeleteResponse = {
  deletedNodeIds: string[];
  deletedEdgeIds: string[];
  severedNodeIds: string[];
};

/** `WorkflowNodeReloadProps` — path parameters. */
export type WorkflowNodeReloadPropsPathVars = WorkflowNodeGetPathVars;

/** `WorkflowNodeReloadProps` — request body. */
export type WorkflowNodeReloadPropsBody = {
  configuredProps?: { [key: string]: unknown } | undefined;
  dynamicPropsId?: string | undefined;
};

/** `WorkflowNodeReloadProps` — response `data`. */
export type WorkflowNodeReloadPropsResponse = {
  parametersSetup: { [key: string]: unknown };
  dynamicPropsId: string | null;
  errors: unknown[];
};

/** `WorkflowNodeReplaceTrigger` — path parameters. */
export type WorkflowNodeReplaceTriggerPathVars = SkillsGetWorkflowPathVars;

/** `WorkflowNodeReplaceTrigger` — request body. */
export type WorkflowNodeReplaceTriggerBody = {
  type: "webhookTrigger" | "agentInputTrigger" | "scheduleTrigger" | "pluginTrigger" | "manualTrigger" | "platformListenerTrigger";
};

/** `WorkflowNodeReplaceTrigger` — response `data`. */
export type WorkflowNodeReplaceTriggerResponse = {
  node: {
    id: string;
    type: string;
    data: { [key: string]: unknown };
    deletable?: boolean | undefined;
    parentId?: string | undefined;
    configStatus: "complete" | "incomplete" | "error";
    missingFields: string[];
    errors: string[];
    children?: {
      id: string;
      type: string;
      data: { [key: string]: unknown };
      parentId: string;
    }[] | undefined;
  };
  reconnectedEdges: {
    id: string;
    source: string;
    target: string;
  }[];
};

/** `WorkflowNodeListBranches` — path parameters. */
export type WorkflowNodeListBranchesPathVars = WorkflowNodeGetPathVars;

/** `WorkflowNodeListBranches` — response `data`. */
export type WorkflowNodeListBranchesResponse = {
  branches: {
    id: string;
    name: string;
    description: string;
    nextStep: "next" | "previous" | null;
    overrideConfig?: unknown;
    privateName?: string | undefined;
  }[];
  availableHandles: {
    outputs: string[];
  };
};

/** `WorkflowNodeCreateBranch` — path parameters. */
export type WorkflowNodeCreateBranchPathVars = WorkflowNodeGetPathVars;

/** `WorkflowNodeCreateBranch` — request body. */
export type WorkflowNodeCreateBranchBody = {
  name: string;
  description?: string | undefined;
};

/** `WorkflowNodeCreateBranch` — response `data`. */
export type WorkflowNodeCreateBranchResponse = {
  id: string;
  name: string;
  description: string;
  nextStep: "next" | "previous" | null;
  overrideConfig?: unknown;
  privateName?: string | undefined;
};

/** `WorkflowNodeUpdateBranch` — path parameters. */
export type WorkflowNodeUpdateBranchPathVars = {
  workflowId: string;
  nodeId: string;
  branchId: string;
};

/** `WorkflowNodeUpdateBranch` — request body. */
export type WorkflowNodeUpdateBranchBody = {
  name?: string | undefined;
  description?: string | undefined;
};

/** `WorkflowNodeUpdateBranch` — response `data`. */
export type WorkflowNodeUpdateBranchResponse = WorkflowNodeCreateBranchResponse;

/** `WorkflowNodeDeleteBranch` — path parameters. */
export type WorkflowNodeDeleteBranchPathVars = WorkflowNodeUpdateBranchPathVars;

/** `WorkflowOverviewGet` — path parameters. */
export type WorkflowOverviewGetPathVars = SkillsGetWorkflowPathVars;

/** `WorkflowOverviewGet` — response `data`. */
export type WorkflowOverviewGetResponse = {
  id: string;
  name: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "PAUSED";
  nodeCount: number;
  edgeCount: number;
  nodes: {
    id: string;
    type: string;
    label: string;
    configStatus: "complete" | "incomplete" | "error";
    missingFields: string[];
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    type: string;
    sourceHandle?: string | undefined;
    targetHandle?: string | undefined;
  }[];
  readyToTest: boolean;
  readyToPublish: boolean;
};

/** `WorkflowOverviewLayout` — path parameters. */
export type WorkflowOverviewLayoutPathVars = SkillsGetWorkflowPathVars;

/** `WorkflowOverviewLayout` — response `data`. */
export type WorkflowOverviewLayoutResponse = WorkflowOverviewGetResponse;

/** `WorkflowOverviewGetAvailableVariables` — path parameters. */
export type WorkflowOverviewGetAvailableVariablesPathVars = WorkflowNodeGetPathVars;

/** `WorkflowOverviewGetAvailableVariables` — response `data`.
 *
 * Not asserted equal to the contract at `$.variables[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 *
 * Not asserted equal to the contract at `$.variables[].children[]`: a z.lazy() schema infers whatever type ANNOTATES it (often a wider one), and the runtime does not carry the annotation — rendered from its runtime shape.
 */
export type WorkflowOverviewGetAvailableVariablesResponse = {
  variables: V1RecursiveOutput6[];
};

/** `WorkflowOverviewGetOutputFormat` — path parameters. */
export type WorkflowOverviewGetOutputFormatPathVars = WorkflowNodeGetPathVars;

/** `WorkflowOverviewGetOutputFormat` — response `data`. */
export type WorkflowOverviewGetOutputFormatResponse = {
  source: "manual";
  schema: { [key: string]: unknown };
} | {
  source: "nodeType";
  schema: { [key: string]: unknown } | null;
};

/** `WorkflowOverviewValidateNodeVariables` — path parameters. */
export type WorkflowOverviewValidateNodeVariablesPathVars = WorkflowNodeGetPathVars;

/** `WorkflowOverviewValidateNodeVariables` — response `data`. */
export type WorkflowOverviewValidateNodeVariablesResponse = {
  nodeId: string;
  valid: boolean;
  references: {
    reference: string;
    valid: boolean;
    strictValid: boolean;
    reason?: string | undefined;
  }[];
  invalidReferences: {
    reference: string;
    valid: boolean;
    strictValid: boolean;
    reason?: string | undefined;
  }[];
  strictInvalidReferences: {
    reference: string;
    valid: boolean;
    strictValid: boolean;
    reason?: string | undefined;
  }[];
};

/** `WorkflowOverviewValidate` — path parameters. */
export type WorkflowOverviewValidatePathVars = SkillsGetWorkflowPathVars;

/** `WorkflowOverviewValidate` — response `data`. */
export type WorkflowOverviewValidateResponse = {
  isValid: boolean;
  readyToTest: boolean;
  readyToPublish: boolean;
  hasCriticalErrors: boolean;
  errors: {
    nodeId: string;
    nodeType: string;
    nodeLabel: string;
    field: string;
    message: string;
    severity: "critical" | "error";
  }[];
  warnings: {
    nodeId: string;
    nodeType: string;
    nodeLabel?: string | undefined;
    message: string;
  }[];
  nodeStatuses: { [key: string]: {
    status: "ok" | "warning" | "error";
    errors?: string[] | undefined;
    warnings?: string[] | undefined;
    variableErrors?: {
      reference: string;
      reason: string;
    }[] | undefined;
  } };
  graphIssues: {
    type: "MULTIPLE_TRIGGERS" | "DISCONNECTED_NODE" | "ORPHANED_NODE" | "INVALID_EDGE";
    nodeId: string;
    message: string;
  }[];
  variableIssues: {
    nodeId: string;
    nodeType: string;
    nodeLabel: string;
    invalidReferences: {
      reference: string;
      reason: string;
    }[];
  }[];
  strictVariableIssues: {
    nodeId: string;
    nodeType: string;
    nodeLabel: string;
    invalidReferences: {
      reference: string;
      reason: string;
    }[];
  }[];
};

/** `WorkflowTestingTestNode` — path parameters. */
export type WorkflowTestingTestNodePathVars = WorkflowNodeGetPathVars;

/** `WorkflowTestingTestNode` — request body. */
export type WorkflowTestingTestNodeBody = {
  input?: { [key: string]: unknown } | undefined;
} | undefined;

/** `WorkflowTestingTestNode` — response `data`. */
export type WorkflowTestingTestNodeResponse = {
  executionId: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  data: unknown;
  metadata: { [key: string]: unknown } | null;
};

/** `WorkflowTestingGetWebhookTestPayload` — path parameters. */
export type WorkflowTestingGetWebhookTestPayloadPathVars = WorkflowNodeGetPathVars;

/** `WorkflowTestingGetWebhookTestPayload` — response `data`. */
export type WorkflowTestingGetWebhookTestPayloadResponse = {
  webhookUrl: string;
  testWebhookUrl: string;
  received: true;
  source: "test_event" | "example_data";
  payload: { [key: string]: unknown } | unknown[];
  message?: undefined;
} | {
  webhookUrl: string;
  testWebhookUrl: string;
  received: false;
  source: null;
  payload: null;
  message: string;
};

/** `WorkflowTestingTestWorkflow` — path parameters. */
export type WorkflowTestingTestWorkflowPathVars = SkillsGetWorkflowPathVars;

/** `WorkflowTestingTestWorkflow` — request body. */
export type WorkflowTestingTestWorkflowBody = {
  triggerData?: { [key: string]: unknown } | undefined;
  sampleConfig?: { [key: string]: number } | undefined;
} | undefined;

/** `WorkflowTestingTestWorkflow` — response `data`. */
export type WorkflowTestingTestWorkflowResponse = {
  executionId: string;
  status: "RUNNING";
};

/** `WorkflowTestingGetExecutionStatus` — path parameters. */
export type WorkflowTestingGetExecutionStatusPathVars = {
  workflowId: string;
  executionId: string;
};

/** `WorkflowTestingGetExecutionStatus` — response `data`. */
export type WorkflowTestingGetExecutionStatusResponse = {
  id: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  startedAt: string;
  completedAt: string | null;
  nodeResults: { [key: string]: {
    status: string;
    startedAt: string | null;
    completedAt: string | null;
  } };
};

/** `WorkflowTestingGetNodeExecutionResult` — path parameters. */
export type WorkflowTestingGetNodeExecutionResultPathVars = {
  workflowId: string;
  executionId: string;
  nodeId: string;
};

/** `WorkflowTestingGetNodeExecutionResult` — response `data`. */
export type WorkflowTestingGetNodeExecutionResultResponse = {
  nodeId: string;
  status: string;
  input: unknown;
  output: unknown;
  metadata: unknown;
  duration: number | null;
  startedAt: string | null;
  completedAt: string | null;
  error: {
    message: string;
  } | null;
};

/** `WorkflowTestingStopExecution` — path parameters. */
export type WorkflowTestingStopExecutionPathVars = WorkflowTestingGetExecutionStatusPathVars;

/** `WorkflowTestingStopExecution` — response `data`. */
export type WorkflowTestingStopExecutionResponse = WorkflowExecutionCancelResponse;

/** `WorkflowList` — query parameters.
 *
 * Narrower than the contract's inference at `$.page` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type WorkflowListParams = {
  page?: number | undefined;
  limit?: number | undefined;
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "PAUSED" | undefined;
  search?: string | undefined;
  folder?: string | undefined;
};

/** `WorkflowList` — response `data`. */
export type WorkflowListResponse = {
  id: string;
  name: string;
  description: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "PAUSED";
  triggerType: string | null;
  iconUrl: string | null;
  nodeCount: number;
  folder: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}[];

/** `WorkflowList` — one element of the page. */
export type WorkflowListItem = {
  id: string;
  name: string;
  description: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "PAUSED";
  triggerType: string | null;
  iconUrl: string | null;
  nodeCount: number;
  folder: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
  updatedAt: string;
};

/** `WorkflowCreate` — request body. */
export type WorkflowCreateBody = {
  name: string;
  description?: string | undefined;
};

/** `WorkflowCreate` — response `data`. */
export type WorkflowCreateResponse = {
  id: string;
  name: string;
  description: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | "PAUSED";
  triggerType: "UNDETERMINED" | "SCHEDULE" | "WEBHOOK" | "AGENT" | "MANUAL" | null;
  iconUrl: string | null;
  agentInputSchema: unknown;
  nodes: {
    id: string;
    type: string;
    data: { [key: string]: unknown };
    deletable?: boolean | undefined;
    parentId?: string | undefined;
  }[];
  edges: {
    id: string;
    source: string;
    target: string;
    type: string;
    sourceHandle?: string | undefined;
    targetHandle?: string | undefined;
  }[];
  publishedNodes: {
    id: string;
    type: string;
    data: { [key: string]: unknown };
    deletable?: boolean | undefined;
    parentId?: string | undefined;
  }[] | null;
  publishedEdges: {
    id: string;
    source: string;
    target: string;
    type: string;
    sourceHandle?: string | undefined;
    targetHandle?: string | undefined;
  }[] | null;
  data: unknown;
  createdAt: string;
  updatedAt: string;
};

/** `WorkflowGet` — path parameters. */
export type WorkflowGetPathVars = SkillsGetWorkflowPathVars;

/** `WorkflowGet` — response `data`. */
export type WorkflowGetResponse = WorkflowCreateResponse;

/** `WorkflowUsage` — path parameters. */
export type WorkflowUsagePathVars = SkillsGetWorkflowPathVars;

/** `WorkflowUsage` — response `data`. */
export type WorkflowUsageResponse = {
  isUsed: boolean;
  usageCount: number;
  agents: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
    profilePicture: string;
  }[];
};

/** `WorkflowUpdate` — path parameters. */
export type WorkflowUpdatePathVars = SkillsGetWorkflowPathVars;

/** `WorkflowUpdate` — request body. */
export type WorkflowUpdateBody = {
  name?: string | undefined;
  description?: string | undefined;
};

/** `WorkflowUpdate` — response `data`. */
export type WorkflowUpdateResponse = WorkflowCreateResponse;

/** `WorkflowDelete` — path parameters. */
export type WorkflowDeletePathVars = SkillsGetWorkflowPathVars;

/** `WorkflowDelete` — response `data`. */
export type WorkflowDeleteResponse = {
  id: string;
  status: "ARCHIVED";
  archivedAt: string;
};

/** `WorkflowUploadIcon` — path parameters. */
export type WorkflowUploadIconPathVars = SkillsGetWorkflowPathVars;

/** `WorkflowUploadIcon` — response `data`. */
export type WorkflowUploadIconResponse = {
  iconUrl: string;
};

/** `WorkflowPublish` — path parameters. */
export type WorkflowPublishPathVars = SkillsGetWorkflowPathVars;

/** `WorkflowPublish` — response `data`. */
export type WorkflowPublishResponse = {
  id: string;
  status: "PUBLISHED";
  publishedNodes: {
    id: string;
    type: string;
    data: { [key: string]: unknown };
    deletable?: boolean | undefined;
    parentId?: string | undefined;
  }[];
  publishedEdges: {
    id: string;
    source: string;
    target: string;
    type: string;
    sourceHandle?: string | undefined;
    targetHandle?: string | undefined;
  }[];
  updatedAt: string;
};

/** `WorkflowUnpublish` — path parameters. */
export type WorkflowUnpublishPathVars = SkillsGetWorkflowPathVars;

/** `WorkflowUnpublish` — response `data`. */
export type WorkflowUnpublishResponse = {
  message: string;
};

/** `WorkflowDuplicate` — path parameters. */
export type WorkflowDuplicatePathVars = SkillsGetWorkflowPathVars;

/** `WorkflowDuplicate` — response `data`. */
export type WorkflowDuplicateResponse = WorkflowCreateResponse;

/** `WorkflowGetWebhookSecret` — path parameters. */
export type WorkflowGetWebhookSecretPathVars = WorkflowNodeGetPathVars;

/** `WorkflowGetWebhookSecret` — response `data`. */
export type WorkflowGetWebhookSecretResponse = {
  secret: string | null;
  enforced: boolean;
  issuedAt: string | null;
  headerName: "x-nexus-webhook-secret";
  signatureHeaderName: "x-nexus-signature";
  signatureToleranceSeconds: 300;
};

/** `WorkspaceList` — query parameters. */
export type WorkspaceListParams = {
  include?: string | undefined;
};

/** `WorkspaceList` — response `data`. */
export type WorkspaceListResponse = {
  workspaces: {
    id: string;
    name: string;
    slug: string;
    isShared: boolean;
    kind: "DRIVE" | "CODE";
    vibeGitProjectId: string | null;
    createdAt: string;
    updatedAt: string;
    stats: {
      fileCount: number;
      totalBytes: number;
      lastModifiedAt: string | null;
      folders?: {
        path: string;
        fileCount: number;
        totalBytes: number;
        lastModifiedAt: string | null;
      }[] | undefined;
    };
  }[];
};

/** `WorkspaceCreate` — request body. */
export type WorkspaceCreateBody = {
  name: string;
};

/** `WorkspaceCreate` — response `data`. */
export type WorkspaceCreateResponse = {
  id: string;
  name: string;
  slug: string;
  isShared: boolean;
  kind: "DRIVE" | "CODE";
  vibeGitProjectId: string | null;
  createdAt: string;
  updatedAt: string;
};

/** `WorkspaceRename` — path parameters. */
export type WorkspaceRenamePathVars = {
  slug: string;
};

/** `WorkspaceRename` — request body. */
export type WorkspaceRenameBody = {
  name: string;
};

/** `WorkspaceRename` — response `data`. */
export type WorkspaceRenameResponse = WorkspaceCreateResponse;

/** `WorkspaceDelete` — path parameters. */
export type WorkspaceDeletePathVars = WorkspaceRenamePathVars;

/** `WorkspaceDelete` — response `data`. */
export type WorkspaceDeleteResponse = ChannelWhatsappTemplateDeleteResponse;

/** `WorkspaceListFolder` — path parameters. */
export type WorkspaceListFolderPathVars = WorkspaceRenamePathVars;

/** `WorkspaceListFolder` — query parameters.
 *
 * Narrower than the contract's inference at `$.workspaceId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type WorkspaceListFolderParams = {
  workspaceId?: string | undefined;
  path?: string | undefined;
  continuationToken?: string | undefined;
};

/** `WorkspaceListFolder` — response `data`. */
export type WorkspaceListFolderResponse = {
  folders: {
    name: string;
    modifiedAt?: string | null | undefined;
    size?: number | null | undefined;
  }[];
  files: {
    path: string;
    size: number;
    modifiedAt: string;
    etag?: string | undefined;
  }[];
  references: {
    name: string;
    path: string;
    modifiedAt: string;
  }[];
  hasMore: boolean;
  nextToken?: string | undefined;
};

/** `WorkspaceGetFile` — path parameters. */
export type WorkspaceGetFilePathVars = WorkspaceRenamePathVars;

/** `WorkspaceGetFile` — query parameters.
 *
 * Narrower than the contract's inference at `$.workspaceId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type WorkspaceGetFileParams = {
  workspaceId?: string | undefined;
  path: string;
};

/** `WorkspaceGetFile` — response `data`. */
export type WorkspaceGetFileResponse = {
  url: string;
};

/** `WorkspaceFolderArchive` — path parameters. */
export type WorkspaceFolderArchivePathVars = WorkspaceRenamePathVars;

/** `WorkspaceFolderArchive` — query parameters.
 *
 * Narrower than the contract's inference at `$.workspaceId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type WorkspaceFolderArchiveParams = {
  workspaceId?: string | undefined;
  path?: string | undefined;
};

/** `WorkspaceSearch` — path parameters. */
export type WorkspaceSearchPathVars = WorkspaceRenamePathVars;

/** `WorkspaceSearch` — query parameters.
 *
 * Narrower than the contract's inference at `$.workspaceId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 *
 * Narrower than the contract's inference at `$.limit` (z.coerce.number() — zod infers its input as unknown): the type it parses to.
 */
export type WorkspaceSearchParams = {
  workspaceId?: string | undefined;
  query?: string | undefined;
  frontmatter?: string | string[] | undefined;
  path?: string | undefined;
  limit?: number | undefined;
};

/** `WorkspaceSearch` — response `data`. */
export type WorkspaceSearchResponse = {
  results: {
    path: string;
    size: number;
    modifiedAt: string;
    snippet: string | null;
    frontmatter: { [key: string]: string } | null;
    matchedIn: ("content" | "frontmatter" | "path")[];
  }[];
  scanned: number;
  truncated: boolean;
};

/** `WorkspaceRestore` — path parameters. */
export type WorkspaceRestorePathVars = WorkspaceRenamePathVars;

/** `WorkspaceRestore` — request body. */
export type WorkspaceRestoreBody = {
  path: string;
  workspaceId?: string | undefined;
};

/** `WorkspaceRestore` — response `data`. */
export type WorkspaceRestoreResponse = {
  restored: string[];
  count: number;
};

/** `WorkspaceFileHistory` — path parameters. */
export type WorkspaceFileHistoryPathVars = WorkspaceRenamePathVars;

/** `WorkspaceFileHistory` — query parameters.
 *
 * Narrower than the contract's inference at `$.workspaceId` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type WorkspaceFileHistoryParams = {
  workspaceId?: string | undefined;
  path: string;
};

/** `WorkspaceFileHistory` — response `data`. */
export type WorkspaceFileHistoryResponse = {
  versions: ({
    kind: "file";
    versionId: string;
    isLatest: boolean;
    size: number;
    modifiedAt: string;
    etag: string;
  } | {
    kind: "delete-marker";
    versionId: string;
    isLatest: boolean;
    modifiedAt: string;
  })[];
};

/** `WorkspaceRevert` — path parameters. */
export type WorkspaceRevertPathVars = WorkspaceRenamePathVars;

/** `WorkspaceRevert` — request body. */
export type WorkspaceRevertBody = {
  path: string;
  versionId: string;
  workspaceId?: string | undefined;
};

/** `WorkspaceRevert` — response `data`. */
export type WorkspaceRevertResponse = {
  outcome: "written";
  path: string;
  revertedTo: string;
  newVersionId: string;
} | {
  outcome: "already-live";
  path: string;
  revertedTo: string;
};

/** `WorkspaceUploadBatch` — path parameters. */
export type WorkspaceUploadBatchPathVars = WorkspaceRenamePathVars;

/** `WorkspaceUploadBatch` — request body.
 *
 * Narrower than the contract's inference at `$.noClobber` (z.preprocess() — zod infers its input as unknown): the type it parses to.
 */
export type WorkspaceUploadBatchBody = {
  paths: string;
  workspaceId?: string | undefined;
  noClobber?: boolean | undefined;
};

/** `WorkspaceUploadBatch` — response `data`. */
export type WorkspaceUploadBatchResponse = {
  results: ({
    path: string;
    success: true;
    size: number;
    modifiedAt: string;
  } | {
    path: string;
    success: false;
    skipped: false;
    error: string;
  } | {
    path: string;
    success: false;
    skipped: true;
    error: string;
  })[];
  successCount: number;
  failureCount: number;
  skippedCount: number;
};

/** `WorkspaceMintMountCredentials` — path parameters. */
export type WorkspaceMintMountCredentialsPathVars = WorkspaceRenamePathVars;

/** `WorkspaceMintMountCredentials` — request body. */
export type WorkspaceMintMountCredentialsBody = {
  workspaceId?: string | undefined;
  access?: "read" | "read-write" | undefined;
};

/** `WorkspaceMintMountCredentials` — response `data`. */
export type WorkspaceMintMountCredentialsResponse = {
  workspace: {
    id: string;
    slug: string;
    name: string;
    kind: "DRIVE" | "CODE";
    isShared: boolean;
  };
  organization: {
    id: string;
    name: string | null;
  };
  access: "read" | "read-write";
  storage: {
    bucket: string;
    prefix: string;
    region: string;
  };
  credentials: {
    accessKeyId: string;
    secretAccessKey: string;
    sessionToken: string;
  };
  expiresAt: string;
};
