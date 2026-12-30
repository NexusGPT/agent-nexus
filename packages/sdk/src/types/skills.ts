import type { ModelConfig, TextModelProvider, ThinkingDisplay } from "./common";
import type { DocumentSourceType, DocumentStatus, DocumentType } from "./documents";
import type { FolderRef, WorkflowStatus, WorkflowTriggerType } from "./workflows";

/** What an AI task does — `AITask.category`, restated from the Postgres enum. */
export type AgentTaskCategory =
  "GENERATION" | "CLASSIFICATION" | "EXTRACTION" | "TRANSLATION" | "SUMMARISATION";

/** `AITask.inputFormat`, restated from the Postgres enum. */
export type AITaskInputFormat = "JSON" | "TEXT";

/** `AITask.outputFormat`, restated from the Postgres enum. */
export type AITaskOutputFormat = "JSON" | "TEXT" | "TEMPLATE";

/** An external tool's `status`, restated from the Postgres `ToolPublicationStatus` enum. */
export type ToolPublicationStatus =
  "DRAFT" | "IN_REVIEW" | "PUBLISHED_ORG" | "PUBLISHED" | "ARCHIVED" | "DISABLED";

/** `DocumentTemplate.type`, restated from the Postgres enum. */
export type DocumentTemplateType =
  | "WORD_FORMAT"
  | "WORD_TEMPLATE"
  | "WORD_CONTENT"
  | "POWERPOINT_TEMPLATE"
  | "POWERPOINT_SPLIT"
  | "EXCEL_TEMPLATE";

/** `DocumentTemplate.status`, restated from the Postgres enum. */
export type DocumentTemplateStatus = "DRAFT" | "SAVED";

// ============================================================================
// SHARED
// ============================================================================

/**
 * The hosted reranking models a collection may name in `reranker`:
 * `"cohere-rerank-4-fast"` (the model a search uses when the collection names
 * none), `"bge-reranker-v2-m3"` and `"pinecone-rerank-v0"`. The API refuses any
 * other name with a 400 that lists these three.
 *
 * Hand-mirrored from `RERANKER_MODELS` in the API's shared domain types, because
 * this package never imports `@nexusgpt/types` at runtime.
 */
export type RerankerModel = "cohere-rerank-4-fast" | "bge-reranker-v2-m3" | "pinecone-rerank-v0";

/** Common query parameters for all skills list endpoints. */
export interface ListSkillsCommonParams {
  /** Free-text search within names and descriptions. */
  search?: string;
  /** Max results to return (default 20, max 100). */
  limit?: number;
  /** Offset for pagination (default 0). */
  offset?: number;
  /**
   * Filter to skills in a folder, by folder id or name (case-insensitive).
   * Applies to list endpoints that support folders (workflows, AI tasks).
   */
  folder?: string;
}

// ============================================================================
// WORKFLOW
// ============================================================================

/** A workflow (automation) that can be attached to an agent as a WORKFLOW tool. */
export interface WorkflowSummary {
  /** Unique workflow ID. */
  id: string;
  /** Display name. */
  name: string;
  /** Description of what the workflow does. */
  description: string | null;
  /** Workflow status. */
  status: WorkflowStatus;
  /** Trigger type; `UNDETERMINED` when none is configured. */
  triggerType: WorkflowTriggerType;
  /** URL to the workflow's icon, if any. */
  iconUrl: string | null;
  /**
   * The parameters the agent must provide when triggering this workflow — copy
   * it into `agentInputSchema` on `agentTools.create()`.
   *
   * On a PUBLISHED workflow this is the LIVE contract, read off the published
   * graph a WORKFLOW skill is invoked against, so whatever it reports is
   * accepted at attach time; on a DRAFT it is the draft trigger. `null` if the
   * workflow takes no structured input.
   */
  agentInputSchema: unknown | null;
  /** Folder the workflow belongs to, or `null` if unassigned. */
  folder: FolderRef | null;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
  /** ISO 8601 last-updated timestamp. */
  updatedAt: string;
}

/** Response from `client.skills.listWorkflows()`. */
export interface ListWorkflowsResponse {
  /** Matching workflows (paginated). */
  items: WorkflowSummary[];
  /** Total number of matching workflows. */
  total: number;
}

// ============================================================================
// AI TASK
// ============================================================================

/**
 * What answers an AI task. `GENERATIVE` runs on a model that writes; `DECISION`
 * runs on a decision model (such as `jev-1.13.0`) and answers typed questions.
 * Set at create and never changed.
 */
export type TaskKind = "GENERATIVE" | "DECISION";

/** An AI task summary (list view). */
export interface TaskSummary {
  /** Unique task ID. */
  id: string;
  /** Display name. */
  name: string;
  /** Description of what the task does. */
  description: string | null;
  /** Task category. */
  category: AgentTaskCategory;
  /**
   * What answers the task, fixed at create: `GENERATIVE` (a model that writes)
   * or `DECISION` (a decision model that answers typed questions).
   */
  kind: TaskKind;
  /** Input format: "TEXT" or "JSON". */
  inputFormat: AITaskInputFormat;
  /** Output format: "TEXT", "JSON", or "TEMPLATE". */
  outputFormat: AITaskOutputFormat;
  /** Model provider (e.g. "openai", "anthropic"). */
  modelProvider: string;
  /** Model name (e.g. "gpt-4o"). */
  modelName: string;
  /** Folder the task belongs to, or `null` if unassigned. */
  folder: FolderRef | null;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
  /** ISO 8601 last-updated timestamp. */
  updatedAt: string;
}

/**
 * Provider tuning stored alongside the model choice on an AI task.
 *
 * Each knob belongs to one provider, so a task carries at most the ones its
 * provider understands and the rest are absent. A field you never set on
 * create or update is absent here too — with one exception: `temperature`
 * carries a server-side default of `0.7`, so a task created without one still
 * reports it.
 */
export interface TaskModelTuning {
  /** Sampling temperature, 0–1. Defaults to 0.7 at create time. */
  temperature?: number;
  /**
   * How hard the model thinks — ONE field for every provider.
   *
   * Typed as the exact union the contract publishes rather than as `string`.
   * The four provider-prefixed names it replaced are refused with a 400 that
   * names `reasoningLevel`.
   *
   * Which values a given model accepts depends on its thinking dialect — read
   * `supportedReasoningLevels` off `GET /models`.
   */
  reasoningLevel?:
    | "low"
    | "medium"
    | "high"
    | "xhigh"
    | "max"
    | "fast"
    | "detailed"
    | "extended"
    | "dynamic"
    | "minimal"
    | "none";
  /** Anthropic adaptive thinking display mode. */
  thinkingDisplay?: ThinkingDisplay;
  /**
   * Id of the custom model (BYOM) this task runs on, when one is attached.
   *
   * Not provider tuning — it SELECTS the endpoint, and it is read in preference
   * to `modelName` / `modelProvider`, which stay populated as the platform
   * fallback. Absent when the task runs a platform model.
   */
  customModelId?: string;
}

/**
 * One stored few-shot demonstration on an AI task.
 *
 * Not part of the prompt: the platform replays each pair as a user/assistant
 * exchange ahead of the real input, so demonstrations stay structured data
 * instead of text concatenated into `prompt`.
 */
export interface TaskFewShot {
  /** Unique demonstration ID. */
  id: string;
  /** The example input. */
  input: string;
  /** The output the model should produce for it. */
  output: string;
}

/** One few-shot demonstration as a create/update body carries it (no `id`). */
export interface TaskFewShotInput {
  /** The example input. Required and non-empty. */
  input: string;
  /** The output the model should produce for it. Required and non-empty. */
  output: string;
}

/** Full AI task detail (extends summary with schemas and model tuning). */
export interface TaskDetail extends TaskSummary, TaskModelTuning {
  /** Task prompt template. `null` if not set. */
  prompt: string | null;
  /**
   * JSON Schema describing the structured input when `inputFormat === "JSON"`.
   * `null` for text-only input tasks.
   */
  jsonInputSchema: unknown | null;
  /**
   * JSON Schema describing the structured output when `outputFormat === "JSON"`.
   * `null` for text/template output tasks.
   */
  jsonOutputSchema: unknown | null;
  /** Whether the task supports multimodal (image) input. */
  multimodal: boolean;
  /**
   * Document template ID when `outputFormat === "TEMPLATE"`.
   * `null` otherwise.
   */
  documentTemplateId: string | null;
  /**
   * Few-shot demonstrations, oldest first — the order the model is shown them
   * in. Empty when the task has none.
   */
  fewShots: TaskFewShot[];
}

/**
 * Result of `client.skills.updateTask()`. The task detail plus the version
 * snapshot taken alongside the edit, so the caller can surface it or roll back
 * to it. Both fields are `null` for a no-op update, which creates no version.
 */
export interface UpdateTaskResult extends TaskDetail {
  /** Id of the version snapshotted by this update. `null` if nothing changed. */
  versionId: string | null;
  /** ISO 8601 timestamp of that snapshot. `null` if nothing changed. */
  versionCreatedAt: string | null;
}

/** Response from `client.skills.listTasks()`. */
export interface ListTasksResponse {
  /** Matching AI tasks (paginated). */
  items: TaskSummary[];
  /** Total number of matching tasks. */
  total: number;
}

// ============================================================================
// COLLECTION
// ============================================================================

/** A knowledge collection summary (list view). */
export interface CollectionSummary {
  /** Unique collection ID. */
  id: string;
  /** Internal name. */
  name: string;
  /** Human-readable display name. */
  displayName: string | null;
  /** Description of the collection's contents. */
  description: string | null;
  /**
   * Documents in the collection, read from the STORED `Collection.documentCount`
   * counter rather than counted live on this request. It excludes soft-deleted
   * documents and folders, and it can read high until the collection's next
   * attach or remove when a recount after a delete fails. Use
   * `skills.getCollectionStatistics()` for a count taken live.
   */
  documentCount: number;
  /** Whether the collection is active. */
  isActive: boolean;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
  /** ISO 8601 last-updated timestamp. */
  updatedAt: string;
}

/** Full collection detail (extends summary with retrieval settings). */
export interface CollectionDetail extends CollectionSummary {
  /** Number of chunks to retrieve per query. */
  k: number;
  /** Reranker model name, if configured. */
  reranker: string | null;
  /** Whether to use precise (exact) responses vs. generative answers. */
  preciseResponses: boolean;
  /** Whether to include document metadata in retrieval results. */
  includeMetadata: boolean;
}

/** Response from `client.skills.listCollections()`. */
export interface ListCollectionsResponse {
  /** Matching collections (paginated). */
  items: CollectionSummary[];
  /** Total number of matching collections. */
  total: number;
}

// ============================================================================
// DOCUMENT TEMPLATE
// ============================================================================

/** A document template summary (list view). */
export interface DocumentTemplateSummary {
  /** Unique template ID. */
  id: string;
  /** Display name. */
  name: string;
  /** Description of the template. */
  description: string | null;
  /** Template type. */
  type: DocumentTemplateType;
  /** Template status. */
  status: DocumentTemplateStatus;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
  /** ISO 8601 last-updated timestamp. */
  updatedAt: string;
}

/** Full document template detail (extends summary with input schema). */
export interface DocumentTemplateDetail extends DocumentTemplateSummary {
  /** JSON schema describing the inputs needed to generate a document. */
  inputFormat: unknown | null;
  /** Per-slide input formats (for presentation templates). */
  slidesInputFormat: unknown[];
  /** URL to download the template file. */
  fileUrl: string | null;
  /** URL to preview the template. */
  previewFileUrl: string | null;
}

/** Response from `client.skills.listDocumentTemplates()`. */
export interface ListDocumentTemplatesResponse {
  /** Matching document templates (paginated). */
  items: DocumentTemplateSummary[];
  /** Total number of matching templates. */
  total: number;
}

// ============================================================================
// CREATE BODIES
// ============================================================================

/** Body for `client.skills.createDocumentTemplate()`. */
export interface CreateDocumentTemplateBody {
  /** Display name. */
  name: string;
  /** Description of the template. */
  description?: string;
  /** Template type. */
  type: "WORD_FORMAT" | "WORD_TEMPLATE" | "WORD_CONTENT" | "POWERPOINT_TEMPLATE" | "EXCEL_TEMPLATE";
}

/** Body for `client.skills.createTask()`. */
export interface CreateTaskBody {
  /**
   * What answers the task, fixed for its lifetime. Default `GENERATIVE`. A
   * `DECISION` task needs a decision model, `outputFormat: "json"` and a
   * `jsonOutputSchema` of boolean, string-enum and bounded-integer fields.
   */
  kind?: TaskKind;
  /** Display name. */
  name: string;
  /** Description of the task. */
  description?: string;
  /** Model name (must be a valid AI_MODELS key). */
  modelName: string;
  /** Model provider. */
  modelProvider: TextModelProvider;
  /**
   * Id of a custom model this organization owns (BYOM). An id that is not this
   * organization's is a 404 on this call, never a 403.
   *
   * `modelName` / `modelProvider` stay REQUIRED beside it and are not
   * redundant: they are the platform fallback, and a stored config missing
   * either is discarded whole at inference — the custom model with it.
   */
  customModelId?: string;
  /** Prompt template. */
  prompt?: string;
  /** Temperature (0-1, default 0.7). A value above 1 is refused with `VALIDATION_ERROR`. */
  temperature?: number;
  /**
   * How hard the model thinks — the same field, with the same values, as an
   * agent's `modelConfig.reasoningLevel`. A level the model does not offer is a
   * 400; read `supportedReasoningLevels` off `GET /models`.
   */
  reasoningLevel?: ModelConfig["reasoningLevel"];
  /** Input format (default "text"). */
  inputFormat?: "text" | "json";
  /** Output format (default "text"). */
  outputFormat?: "text" | "json" | "template";
  /**
   * Few-shot demonstrations, stored beside the prompt rather than inside it and
   * replayed as user/assistant message pairs at inference. Persisted in the
   * order given.
   */
  fewShots?: TaskFewShotInput[];
  /** Generation-specific settings (required). */
  generation: {
    /** Whether the task supports multimodal input. */
    multimodal?: boolean;
    /** Expected input description (required when inputFormat is "text"). */
    expectedInput?: string;
    /** JSON input schema (required when inputFormat is "json"). */
    jsonInputSchema?: Record<string, unknown> | null;
    /** Expected output description (required when outputFormat is "text"). */
    expectedOutput?: string;
    /** JSON output schema (required when outputFormat is "json"). */
    jsonOutputSchema?: Record<string, unknown> | null;
    /** Document template ID (required when outputFormat is "template"). */
    documentTemplateId?: string;
  };
}

/** Body for `client.skills.updateTask()`. All fields are optional. */
export interface UpdateTaskBody {
  name?: string;
  description?: string;
  modelName?: string;
  modelProvider?: TextModelProvider;
  /**
   * Attach a custom model (BYOM). Sending `modelName` or `modelProvider`
   * WITHOUT this field detaches the one already stored — that is how a task is
   * put back on a platform model.
   */
  customModelId?: string;
  prompt?: string;
  temperature?: number;
  /**
   * The level the task's model is asked for. Omitted, the stored level is kept —
   * unless `modelProvider` is sent, which clears it; send one beside the switch to
   * keep a level. A level the model does not offer is a 400.
   */
  reasoningLevel?: ModelConfig["reasoningLevel"];
  inputFormat?: "text" | "json";
  outputFormat?: "text" | "json" | "template";
  /**
   * REPLACES the stored demonstrations with exactly this list — it does not
   * append. `[]` removes them all; omitting the field leaves them untouched.
   */
  fewShots?: TaskFewShotInput[];
  generation?: {
    multimodal?: boolean;
    expectedInput?: string;
    jsonInputSchema?: Record<string, unknown> | null;
    expectedOutput?: string;
    jsonOutputSchema?: Record<string, unknown> | null;
    documentTemplateId?: string;
  };
}

// ============================================================================
// EXECUTION BODIES & RESPONSES
// ============================================================================

/** Body for `client.skills.generateDocumentTemplate()`. */
export interface GenerateDocumentTemplateBody {
  /** Template variables to fill in. */
  variables: Record<string, unknown>;
}

/** Response from `client.skills.generateDocumentTemplate()`. */
export interface GenerateDocumentTemplateResponse {
  /** URL to the generated document. */
  url: string;
}

/**
 * The model ONE call runs on, overriding the task's stored binding.
 *
 * A task binds a prompt to a model, and the same prompt is invoked in
 * economically different contexts: over every new record in a nightly sweep,
 * where cheap and good-enough wins, and on the one record a human is about to
 * act on, where the frontier model is worth many times more. Without this the
 * only way to express that was a second task — which means a second copy of the
 * prompt, and the copies drift.
 *
 * Nothing is persisted. The task, its versions, and every other caller are
 * unaffected.
 *
 * - `modelName` and `modelProvider` are BOTH required. Half a pair is how a task
 *   ends up addressing an Anthropic endpoint with an OpenAI model id.
 * - `temperature` is deliberately absent: it is part of the reasoning rather
 *   than the routing, and is ALWAYS inherited from the task.
 * - `customModelId` is NOT inherited from the task. A BYOM endpoint replaces the
 *   routing outright, so carrying one over would silently ignore the model just
 *   named. Set it here to override onto a custom endpoint.
 * - The provider knobs are NOT inherited from the task, not even on the same
 *   provider. An override that names none runs with none — name the one you
 *   want here. (A level is specific to a model's thinking dialect, so carrying
 *   one across a model change is not the safe default it looks like.)
 */
export interface AiTaskModelOverride {
  /** Model id from the catalog, e.g. "claude-haiku-4-5". */
  modelName: string;
  /** Provider of `modelName`. */
  modelProvider: TextModelProvider;
  /** Run this call on a custom (BYOM) endpoint instead of the platform one. */
  customModelId?: string;
  /**
   * How hard the model thinks — ONE field for every provider.
   *
   * Typed as the exact union the contract publishes rather than as `string`.
   * The four provider-prefixed names it replaced are refused with a 400 that
   * names `reasoningLevel`.
   *
   * Which values a given model accepts depends on its thinking dialect — read
   * `supportedReasoningLevels` off `GET /models`.
   */
  reasoningLevel?:
    | "low"
    | "medium"
    | "high"
    | "xhigh"
    | "max"
    | "fast"
    | "detailed"
    | "extended"
    | "dynamic"
    | "minimal";
  /** Anthropic adaptive thinking display mode. */
  thinkingDisplay?: ThinkingDisplay;
}

/** Body for `client.skills.executeTask()`. */
export interface ExecuteTaskBody {
  /** Input to the task — text string or structured JSON object. */
  input: string | Record<string, unknown>;
  /**
   * Run THIS call on another model, leaving the task's stored binding alone.
   * Omit it to use the task's own model. See {@link AiTaskModelOverride}.
   */
  modelOverride?: AiTaskModelOverride;
}

/**
 * Body for `client.skills.duplicateTask()`. Every field is optional — an empty
 * body is a plain copy.
 *
 * The copy is the source task field for field: prompt, schemas, few-shots,
 * folder and model config. That is the difference from re-creating the variant
 * through `createTask()`, where a field you do not send takes THAT route's
 * default — which is how a "model-only" fork silently changes the temperature.
 *
 * One exception: a task's knowledge `collections` are NOT bound to the copy.
 * Binding them is a permission decision (Role grants narrow which collections a
 * member may attach) and the duplicate path does not carry that authority yet.
 *
 * When only the model differs, prefer `modelOverride` on `executeTask()`: it
 * needs no second copy of the prompt to keep in step.
 */
export interface DuplicateTaskBody {
  /** Defaults to the source task's name suffixed with " (Copy)". */
  name?: string;
  /** Defaults to the source task's description. */
  description?: string;
  /**
   * Re-point the copy at another model. `modelName` and `modelProvider` travel
   * together — sending one without the other is a 400, because completing the
   * pair from the source task is the silent inheritance this route removes.
   *
   * Naming a model rebuilds the routing: temperature and the rest of the
   * non-routing config carry over from the source, but the provider tuning
   * (`reasoningLevel`, `thinkingDisplay`) is cleared, as it is on
   * `updateTask()` when `modelProvider` is sent. Omit the model fields entirely and
   * the copy keeps the source's model configuration whole.
   */
  modelName?: string;
  modelProvider?: TextModelProvider;
  /**
   * Run the copy on a custom (BYOM) endpoint. Not inherited from the source when
   * a model is named — a custom endpoint replaces the routing outright.
   */
  customModelId?: string;
}

/** Response from `client.skills.executeTask()`. */
export interface ExecuteTaskResponse {
  /** Task output. */
  output: unknown;
  /** Output type (e.g. "TEXT", "JSON", "TEMPLATE"). */
  outputType: AITaskOutputFormat;
  /**
   * Present only when the task's model is not on the live model list (unknown or
   * retired) and its provider's fallback answered: `requested` is the id the task
   * names, `servedBy` the id that ran and was billed.
   */
  modelNotice?: { requested: string; servedBy: string };
}

// ============================================================================
// EXTERNAL TOOL (CUSTOM_MANIFEST)
// ============================================================================

/** An external tool (CUSTOM_MANIFEST) detail. */
export interface ExternalToolDetail {
  /** Unique external tool ID. */
  id: string;
  /** Display name. */
  name: string;
  /** Description. */
  description: string | null;
  /** URL to the tool's logo/icon image. */
  imageUrl: string | null;
  /** Free-text usage notes shown alongside the tool. */
  documentation: string | null;
  /** Always "CUSTOM_MANIFEST". */
  type: "CUSTOM_MANIFEST";
  /** Base endpoint URL. */
  endpointUrl: string | null;
  /** Status (e.g. "PUBLISHED"). */
  status: ToolPublicationStatus;
  /** Number of actions extracted from the OpenAPI spec. */
  actionsCount: number;
  /** Auth type (e.g. "none", "service_http", "oauth"). */
  authType: string;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
}

/** Response from `client.skills.listExternalTools()`. */
export interface ListExternalToolsResponse {
  /** Matching external tools (paginated). */
  items: ExternalToolDetail[];
  /** Total number of matching external tools. */
  total: number;
}

/** Auth configuration for external tools (discriminated union on `type`). */
export type ExternalToolAuth =
  | { type: "none" }
  | {
      type: "service_http";
      apiKey: string;
      authorization_type: "basic" | "bearer" | "custom";
      custom_header_name?: string;
      custom_header_prefix?: string;
    }
  | {
      type: "user_http";
      authorization_type: "basic" | "bearer" | "custom";
      custom_header_name?: string;
      custom_header_prefix?: string;
    }
  | {
      type: "oauth";
      grant_type: string;
      client_id: string;
      client_secret: string;
      client_url: string;
      authorization_url: string;
      scope?: string;
      extra_body_params?: Record<string, string>;
      /** How the token request carries the client credentials; absent means the server default. */
      tokenExchangeMethod?: "basicAuthHeader" | "post";
    }
  | {
      type: "user_oauth";
      grant_type: string;
      authorization_type?: "basic" | "bearer" | "custom";
      custom_header_name?: string;
      custom_header_prefix?: string;
    }
  | { type: "keys" };

/** Body for `client.skills.createExternalTool()`. */
export interface CreateExternalToolBody {
  /** Display name. */
  name: string;
  /** Description. */
  description?: string;
  /** URL to the tool's logo/icon image (square PNG or SVG recommended). */
  imageUrl?: string;
  /** OpenAPI spec as a JSON or YAML string. */
  openApiSpec: string;
  /** Base endpoint URL. */
  endpointUrl: string;
  /** Auth configuration. */
  auth: ExternalToolAuth;
}

/** Body for `client.skills.updateExternalTool()`. All fields are optional. */
export interface UpdateExternalToolBody {
  name?: string;
  description?: string | null;
  documentation?: string | null;
  openApiSpec?: string;
  endpointUrl?: string;
  auth?: ExternalToolAuth;
}

/** Response from `client.skills.deleteExternalTool()`. */
export interface DeleteExternalToolResponse {
  deleted: true;
}

/** Response from `client.skills.deleteTask()`. */
export interface DeleteTaskResponse {
  id: string;
  deleted: true;
}

/** Response from `client.skills.deleteDocumentTemplate()`. */
export interface DeleteDocumentTemplateResponse {
  id: string;
  deleted: true;
}

// ============================================================================
// CREATE BODIES (continued)
// ============================================================================

// ============================================================================
// TEST EXTERNAL TOOL
// ============================================================================

/** Body for `client.skills.testExternalTool()`. */
export interface TestExternalToolBody {
  /** Which action (operationId) to call. */
  operationId: string;
  /** Flat key-value input parameters. */
  input: Record<string, unknown>;
  /** Optional stored credential ID for auth. */
  toolCredentialId?: string;
}

/** Response from `client.skills.initiateClientCredentials()`. */
export interface InitiateClientCredentialsResponse {
  /** Always `true`: a failed token fetch is thrown, never returned. */
  success: true;
  credentialId: string;
}

/** Response from `client.skills.testExternalTool()`. */
export interface TestExternalToolResponse {
  /** Whether the execution succeeded or failed. */
  status: "success" | "error";
  /** Execution output (null on error). */
  output: unknown;
  /** Error message when status is "error". */
  error?: string;
  /** How long the execution took in milliseconds. */
  executionTimeMs: number;
}

// ============================================================================
// CREATE BODIES (continued)
// ============================================================================

/** Body for `client.skills.createCollection()`. */
export interface CreateCollectionBody {
  /** Internal name (unique per org). */
  name: string;
  /** Human-readable display name. */
  displayName?: string;
  /** Description of the collection. */
  description?: string;
  /** Number of chunks to retrieve per query (default 10). */
  k?: number;
  /**
   * The reranking model this collection's searches use — one of
   * {@link RerankerModel}. Omitted, searches use `"cohere-rerank-4-fast"`. The
   * API refuses an unknown name with a 400.
   */
  reranker?: RerankerModel;
  /** Whether to use precise responses (default false). */
  preciseResponses?: boolean;
  /** Whether to include metadata (default false). */
  includeMetadata?: boolean;
}

// ============================================================================
// Collection documents
// ============================================================================

/** One row of `client.skills.listCollectionDocuments()`. */
export interface CollectionDocument {
  /** Document UUID. */
  id: string;
  /** Document name. */
  name: string;
  /** Document type. */
  type: DocumentType;
  /** Processing status. `READY` is terminal success. */
  status: DocumentStatus;
  /** Where the document's content came from. Always set. */
  sourceType: DocumentSourceType;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
}

/**
 * Response from `client.skills.listCollectionDocuments()`.
 *
 * This is NOT a `PageResponse`. Every other paginated v1 route hands
 * `createApiSuccess` the page and its meta as two arguments, so `meta` lands on
 * the envelope; this one hands over the whole `{ data, meta }` object, so the
 * page envelope arrives nested INSIDE `data` and the response carries no
 * top-level `meta` at all. Reading it with `requestPage` produced a
 * `PageResponse` whose `data` was an object and whose `meta.total` was
 * `undefined`. The type says what the wire says; flattening it is a public API
 * change, not an SDK one.
 */
export interface ListCollectionDocumentsResponse {
  /** The documents on this page. */
  data: CollectionDocument[];
  /** Pagination metadata, nested here rather than on the envelope. */
  meta: {
    /** Total documents in the collection. */
    total: number;
    /** Current page number (1-based). */
    page: number;
    /** Items per page. */
    limit: number;
    /** Total number of pages. */
    totalPages: number;
    /** Whether more pages exist after the current one. */
    hasMore: boolean;
  };
}

/**
 * Response from `client.skills.removeCollectionDocument()`.
 *
 * Idempotent: removing a document that is not in the collection still reports
 * `removed: true`.
 */
export interface RemoveCollectionDocumentResponse {
  /** Collection UUID. */
  collectionId: string;
  /** Document UUID. */
  documentId: string;
  /** Always `true`. */
  removed: true;
}

/** Response from `client.skills.getCollectionStatistics()`. */
export interface CollectionStatistics {
  /**
   * Documents in the collection, counted LIVE from the surviving links on this
   * request, excluding soft-deleted documents. This is the live counterpart of
   * the stored `documentCount` on `CollectionSummary` and `AgentCollection`, and
   * the two can disagree while a collection's stored counter is stale.
   */
  documentCount: number;
  /** Combined size of those documents, in bytes. */
  totalSizeBytes: number;
  /** Documents that finished embedding. */
  embeddedCount: number;
  /** Documents still waiting to embed. */
  pendingCount: number;
  /** ISO 8601 timestamp of the most recent change, or `null` when empty. */
  lastUpdatedAt: string | null;
}

/** Options for `client.skills.deleteCollection()`. */
export interface DeleteCollectionParams {
  /**
   * Also delete the documents that belong to this collection and to no other. A folder
   * goes only when every document below it does. Default: false, which keeps every
   * document. An API key needs `documents:delete` for it.
   */
  deleteExclusiveDocuments?: boolean;
}

/** Response from `client.skills.deleteCollection()`. */
export interface DeleteCollectionResponse {
  /** UUID of the deleted collection. */
  id: string;
  /** Always `true` on success. */
  deleted: true;
  /** Documents still in the knowledge base that this delete left in no collection. */
  documentsLeftWithoutCollection: number;
}

// ============================================================================
// Collection search and query
// ============================================================================

/**
 * One hit from `client.skills.searchCollection()` or `searchMultipleCollections()`.
 *
 * This searches document NAMES, not contents — `text` is the matched name and
 * `score` is the constant 1, not a relevance ranking. Use `queryCollection()`
 * for content retrieval with real scores.
 */
export interface CollectionSearchResult {
  /** The matched document name. */
  text: string;
  /** Always 1. This endpoint does not rank. */
  score: number;
  /** UUID of the matched document. */
  documentId: string;
  /** Name of the matched document. */
  documentName: string;
  /**
   * Search metadata stored on the document, or `null`.
   *
   * Always `null` from `searchMultipleCollections()`, which has no
   * `includeMetadata` option to turn it on.
   */
  metadata: unknown;
}

/** Response from `client.skills.searchCollection()` and `searchMultipleCollections()`. */
export interface CollectionSearchResponse {
  /** The matched documents. */
  results: CollectionSearchResult[];
}

/** One hit from `client.skills.queryCollection()`. */
export interface CollectionQueryResult {
  /** The matched content snippet. */
  content: string;
  /** Relevance score. */
  score: number;
  /** UUID of the source document, when the index carries one. */
  documentId?: string;
  /**
   * Search metadata, or `null`. Present when the request sets `includeMetadata`
   * or, with the field omitted, when the collection's own `includeMetadata` is on.
   */
  metadata: unknown;
}

/** Response from `client.skills.queryCollection()`. */
export interface CollectionQueryResponse {
  /** The matched snippets, most relevant first. */
  results: CollectionQueryResult[];
}

// ============================================================================
// Collection request bodies
// ============================================================================

/** Request body for `client.skills.searchCollection()`. */
export interface SearchCollectionBody {
  /** Text to match against document names. */
  query: string;
  /** Maximum hits to return. */
  limit?: number;
  /**
   * Include each document's stored search metadata. Omitted, the collection's
   * own `includeMetadata` decides; `true` or `false` overrides it for this call.
   */
  includeMetadata?: boolean;
}

/** Request body for `client.skills.queryCollection()`. */
export interface QueryCollectionBody {
  /** Text to match against document contents. */
  query: string;
  /** Maximum hits to return. */
  limit?: number;
  /**
   * Include each hit's stored search metadata. Omitted, the collection's own
   * `includeMetadata` decides; `true` or `false` overrides it for this call.
   */
  includeMetadata?: boolean;
  /** Restrict hits to documents whose metadata matches these values. */
  metadataFilter?: Record<string, string | string[]>;
}

/** Request body for `client.skills.searchMultipleCollections()`. */
export interface SearchMultipleCollectionsBody {
  /** Text to match against document names. */
  query: string;
  /** Collections to search. */
  collectionIds: string[];
  /** Maximum hits to return. */
  limit?: number;
}

/** Request body for `client.skills.updateCollection()`. All fields are optional. */
export interface UpdateCollectionBody {
  /** Name shown in the UI. */
  displayName?: string;
  /** Free-text description. */
  description?: string;
  /** Number of chunks to retrieve per query. */
  k?: number;
  /**
   * The reranking model this collection's searches use — one of
   * {@link RerankerModel}, the same values `createCollection` accepts. The API
   * refuses an unknown name with a 400.
   */
  reranker?: RerankerModel;
  /** Return fewer, higher-confidence chunks. */
  preciseResponses?: boolean;
  /** Attach document metadata to retrieved chunks. */
  includeMetadata?: boolean;
}
