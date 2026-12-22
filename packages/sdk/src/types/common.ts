// ============================================================================
// Pagination
// ============================================================================

/** Pagination query parameters accepted by list endpoints. */
export interface PaginationParams {
  /** Page number (1-based). */
  page?: number;
  /** Items per page. */
  limit?: number;
}

/**
 * Whether a further page exists — including the case where nobody knows.
 *
 * A boolean cannot carry three answers, and the third one is real: several v1
 * list routes publish no `hasMore` at all. Collapsing that absence to `false`
 * tells a paging loop it is finished when the server merely declined to say, so
 * the loop stops on page one and the caller reads a truncated collection as a
 * complete one. Nothing in the payload distinguishes the two.
 *
 * The three states are a union rather than an optional boolean because
 * `meta.hasMore ?? false` compiles, reads as prudence, and reinstates exactly
 * the collapse this type exists to prevent. A caller must name `"did-not-say"`
 * to act on it, and `Record<PagingState, T>` gives exhaustiveness for free.
 *
 * - `"has-more"`   — a further page exists.
 * - `"exhausted"`  — this is the last page.
 * - `"did-not-say"` — the server published nothing about further pages. NOT a
 *   synonym for `"exhausted"`: page against `total`, or request the next page
 *   and see, but do not conclude the walk is over.
 */
export type PagingState = "has-more" | "exhausted" | "did-not-say";

/** Every {@link PagingState}, for exhaustive iteration. */
export const PAGING_STATES = ["has-more", "exhausted", "did-not-say"] as const;

/**
 * Pagination metadata returned alongside list results.
 *
 * EVERY COUNT HERE IS OPTIONAL AND ABSENCE IS THE POINT. A field is present
 * when the server published it and missing when it did not — never filled in
 * from the page the SDK happens to be holding. `total: data.length` is the page
 * size wearing a population's name, and `page: 1` on a payload that carried no
 * page number claims a position the SDK cannot know.
 *
 * `paging` is the one required field, because a caller that pages MUST confront
 * whether the walk is over. See {@link PagingState}.
 */
export interface PaginationMeta {
  /**
   * Items across all pages — present ONLY when the server published one.
   * Absent means unknown; it never means zero and never means `data.length`.
   */
  total?: number;
  /** Current page number (1-based), when the server reports it. */
  page?: number;
  /** Whether a further page exists, or that the server did not say. */
  paging: PagingState;
  /** Items requested per page, when the endpoint reports it. */
  limit?: number;
  /** Total number of pages, when the endpoint reports it. */
  totalPages?: number;
}

/**
 * Pagination metadata exactly as the server sent it, before normalization.
 *
 * This is what comes off the wire, and every field is optional because every
 * one of them is omitted by some v1 route. {@link PaginationMeta} — the
 * normalized shape — is what {@link PageResponse} carries, and
 * `HttpClient.requestPage` is what turns one into the other.
 *
 * The two types stay separate so the normalizer has somewhere to put an
 * absence. Declaring them as one is what let a field the server never sends be
 * typed as always present.
 */
export interface WirePaginationMeta {
  /** Items across all pages. Absent where the server publishes no count. */
  total?: number;
  /** Current page number (1-based), where the server echoes it. */
  page?: number;
  /** Whether more pages exist. Absent on several v1 list endpoints. */
  hasMore?: boolean;
  /** Items requested per page, when the endpoint reports it. */
  limit?: number;
  /** Total number of pages, when the endpoint reports it. */
  totalPages?: number;
}

/** Paginated response wrapper returned by list methods. */
export interface PageResponse<T> {
  /** Items on the current page. */
  data: T[];
  /** Pagination metadata. */
  meta: PaginationMeta;
}

// ============================================================================
// Delete response
// ============================================================================

/** Response returned after successfully deleting a resource. */
export interface DeleteResponse {
  /** ID of the deleted resource. */
  id: string;
  /** Always `true` on successful deletion. */
  deleted: true;
}

// ============================================================================
// Enums (as union types)
// ============================================================================

/** Agent lifecycle status. `"ACTIVE"` agents are deployed; `"DRAFT"` agents are in development. */
export type AgentStatus = "ACTIVE" | "DRAFT" | "PAUSED";

/**
 * Model provider, as a response or a filter names it — every provider a stored row may carry,
 * including `"ELEVENLABS"` and `"GROQ"`, the vendors of voice models.
 */
export type ModelProvider =
  | "OPEN_AI"
  | "ANTHROPIC"
  | "GOOGLE_AI"
  | "KIMI"
  | "JEV"
  | "ELEVENLABS"
  | "GROQ";

/**
 * The providers a write may pick for a text call — `ModelProvider` without the voice vendors.
 * The API answers 400 on `"ELEVENLABS"` or `"GROQ"` wherever a text model is chosen.
 */
export type TextModelProvider = "OPEN_AI" | "ANTHROPIC" | "GOOGLE_AI" | "KIMI" | "JEV";

/** Anthropic adaptive thinking display mode — whether thinking is summarized back or withheld. */
export type ThinkingDisplay = "summarized" | "omitted";

/** Any value JSON can carry. */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

/**
 * Model configuration as a READ returns it — `AgentDetail.modelConfig`. Its
 * `modelProvider` may name any stored provider, voice vendors included. A write
 * takes {@link ModelConfigInput}.
 *
 * Use `client.models.list()` to get available models. The `modelId` from the
 * response goes into `modelName`, and `provider` goes into `modelProvider`.
 */
export interface ModelConfig {
  /** Model ID from the catalog (e.g. "claude-sonnet-4-6", "gpt-4.1"). */
  modelName: string;
  /** Provider — any `ModelProvider` a stored config names. */
  modelProvider: ModelProvider;
  /**
   * How hard the model thinks for a turn — ONE field for every provider.
   *
   * Which values are valid depends on the model's thinking DIALECT, not on this
   * type: the six vocabularies overlap, so a value never says which dialect it
   * belongs to, and this union is their sum. Read `supportedReasoningLevels` off
   * `GET /models` for the set a given model accepts. Only a level a write
   * CHANGES has to be one the model offers; a level already stored is kept.
   *
   * `"none"` turns thinking off on a model that can stop thinking. A write
   * carrying it is refused until the platform enables it.
   *
   * It is the only level field. The four provider-prefixed names it replaced
   * (`thinkingLevel`, `reasoningEffort`, `geminiThinkingLevel`,
   * `kimiReasoningEffort`) are refused with a 400 that names `reasoningLevel`.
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
  /**
   * Anthropic adaptive thinking display mode — whether the model's thinking is
   * summarized back to you or withheld. Anthropic-only; ignored elsewhere.
   */
  thinkingDisplay?: ThinkingDisplay;
  /** Sampling temperature (0-1). */
  temperature?: number;
  /**
   * Id of a custom model this organization owns (BYOM), from
   * `client.customModels.list()`.
   *
   * A custom model is selected by THIS id. `modelProvider` admits the
   * platform values only — `client.models.list()` reports `CUSTOM_<PROTOCOL>`
   * on a custom row to say where it came from, not as a value to send back.
   * Keep `modelName` / `modelProvider` set to the platform model to fall back
   * to; they are required and are what runs when no custom model is attached.
   */
  customModelId?: string;
}

/**
 * Model configuration as a WRITE sends it — the `modelConfig` of an agent update, and
 * what {@link CreateModelConfigInput} loosens for a create. Identical to {@link ModelConfig} except that `modelProvider` is a
 * {@link TextModelProvider}: a voice vendor is refused by the compiler here, as the
 * API refuses it with a 400.
 */
export interface ModelConfigInput extends Omit<ModelConfig, "modelProvider"> {
  /** Provider: "OPEN_AI", "ANTHROPIC", "GOOGLE_AI", "KIMI", or "JEV". */
  modelProvider: TextModelProvider;
}

/**
 * Model configuration as a CREATE sends it. Beside a `customModelId`, the platform model it
 * falls back to may be left out, whole or in half, and the API names it from the default the
 * deployment offers. Without one both halves are required, and leaving one out is a 400.
 */
export interface CreateModelConfigInput
  extends Omit<ModelConfigInput, "modelName" | "modelProvider"> {
  /** Model name. Required unless `customModelId` is set. */
  modelName?: string;
  /** Provider. Required unless `customModelId` is set. */
  modelProvider?: TextModelProvider;
}

/**
 * Valid agent model identifiers. These map to the `AgentModel` Prisma enum.
 *
 * Use `client.models.list()` to retrieve all enabled models from the database
 * with their display names, providers, and capabilities.
 */
export type AgentModel =
  | "DEFAULT"
  | "GPT_4_TURBO"
  | "GPT_4"
  | "GPT_4_5"
  | "GPT_4_1"
  | "GPT_4_1_MINI"
  | "GPT_4_1_NANO"
  | "GPT_3_5_TURBO"
  | "GPT_3_5_TURBO_16K"
  | "MISTRAL_LARGE"
  | "OPENAI_O1"
  | "OPENAI_O1_MINI"
  | "OPENAI_O3_MINI"
  | "OPENAI_O3"
  | "OPENAI_O3_PRO"
  | "OPENAI_O4_MINI";

/**
 * The type of tool configuration attached to an agent, as READ back.
 *
 * - `"PLUGIN"` — Pipedream marketplace tool (external API integration).
 * - `"WORKFLOW"` — An organization-owned automation workflow.
 * - `"TASK"` — An organization-owned AI task.
 * - `"COLLECTION"` — A knowledge collection the agent can query.
 * - `"DOCUMENT_TEMPLATE"` — A document generation template.
 * - `"MEMORY"` — An agent memory store. **Readable, never creatable through v1** —
 *   see {@link WritableAgentToolConfigType}.
 * - `"INTEGRATION_ACTION"` — An action of a connected app. **Readable, never creatable through
 *   v1**: it is set up on the dashboard, with the action's own form.
 *
 * 🔴 THIS IS THE WIDE, READ-SIDE SET AND IT MUST STAY WIDE. A stored row of any
 * type has to be readable, so narrowing this to match what a caller may WRITE
 * would type an existing row out of existence — the response would carry a value
 * the type says cannot occur, and every consumer's exhaustive switch would miss it
 * silently. The write narrowing is a separate type, derived below.
 */
export type AgentToolConfigType =
  | "WORKFLOW"
  | "PLUGIN"
  | "TASK"
  | "COLLECTION"
  | "DOCUMENT_TEMPLATE"
  | "MEMORY"
  | "MCP"
  | "INTEGRATION_ACTION";

/**
 * The subset of {@link AgentToolConfigType} a caller may SEND on a create or update
 * body.
 *
 * 🔴 DERIVED BY EXCLUSION, NEVER RESTATED AS A SECOND LIST, AND THAT MIRRORS THE
 * CONTRACT: `WritableAgentToolConfigTypeSchema = AgentToolConfigTypeSchema.exclude(...)`.
 * A hand-written second list is a copy that drifts from the first the day a member is
 * added; deriving it means a new READ member flows here automatically, and only a change
 * to the EXCLUSION is a decision anyone has to make.
 *
 * Every exclusion is the same shape: the row's `config` has a part v1's strict tool-config
 * schema cannot spell, so a create through that surface could only ever store a broken row.
 *
 * `MEMORY`'s unspellable part is the pad grant `{ pads: [...] }`, so a create could only store
 * a grant of nothing. The tool itself is callable — publishing that create is what would
 * advertise a capability the API does not have.
 *
 * `MCP`'s is the PIN. An MCP skill is TWO rows: the config plus an `AgentToolConfigMcpToolPin`
 * naming the MCP tool and the contract hash it was attached against, written together in one
 * nested INSERT so they cannot exist separately. v1 has no key for the pin, so a create here
 * could only mint a config with no pin — a skill that holds the agent's label and refuses
 * every call. A real MCP tool id is refused outright by the attach validator. The pin table's
 * CHECK admits `MCP` alongside `PLUGIN`, so the pinned case IS representable in the database:
 * the exclusion rests on arity alone, and lifting it needs a key for the pin.
 *
 * `INTEGRATION_ACTION`'s is the whole `config`: the app, the action's Configuration and the
 * Connection it runs on, built with the action's own form.
 */
export type WritableAgentToolConfigType = Exclude<
  AgentToolConfigType,
  "MEMORY" | "MCP" | "INTEGRATION_ACTION"
>;

/** Prompt version type. `"AUTO"` versions are created automatically on prompt changes; `"CHECKPOINT"` versions are manually named snapshots. */
export type VersionType = "AUTO" | "CHECKPOINT";
