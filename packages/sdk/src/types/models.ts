import type { ModelProvider } from "./common";

// ============================================================================
// Model Summary (list endpoint)
// ============================================================================

/**
 * Thinking / reasoning dialect supported by a model.
 *
 * Each dialect maps to a single provider request shape — see the platform
 * documentation for the full taxonomy.
 */
export type ThinkingDialect =
  | "anthropic-legacy"
  | "anthropic-adaptive"
  | "openai-reasoning"
  | "gemini-budget"
  | "gemini-level"
  | "kimi-effort";

/** The provider label a custom model is listed under, one per `CustomModel.protocol`. */
export type CustomModelProvider = "CUSTOM_OPENAI" | "CUSTOM_ANTHROPIC" | "CUSTOM_GOOGLE";

/** Model summary returned by `client.models.list()`. */
export interface ModelSummary {
  /** Unique model UUID. */
  id: string;
  /** Model identifier used in agent create/update (e.g. "GPT_4_1"). */
  modelId: string;
  /**
   * A platform model's provider, or `CUSTOM_<PROTOCOL>` for one of your own
   * custom models.
   */
  provider: ModelProvider | CustomModelProvider;
  /** Human-readable display name (e.g. "GPT-4.1"). */
  displayName: string;
  /** API model name sent to the provider. */
  modelName: string;
  /** Context window size in tokens, or null if unknown. */
  contextSize: number | null;
  /** Whether the model supports streaming responses. */
  streaming: boolean;
  /**
   * Thinking / reasoning dialect for this model.
   *
   * Absent or `null` ⇒ the model does not support any form of thinking.
   * Replaces the legacy boolean flags `supportsThinking` and `supportsReasoning`,
   * which are still emitted (derived from this field) for backward compatibility.
   */
  thinkingDialect?: ThinkingDialect | null;
  /**
   * @deprecated Use `thinkingDialect` instead. Derived as
   * `thinkingDialect?.startsWith("anthropic-")`. Will be removed in the next major SDK release.
   */
  supportsThinking: boolean;
  /**
   * @deprecated Use `thinkingDialect` instead. Derived as
   * `thinkingDialect === "openai-reasoning" || thinkingDialect === "kimi-effort"`. Will be
   * removed in the next major SDK release.
   */
  supportsReasoning: boolean;
  /** Whether the model is deprecated. */
  deprecated: boolean;
  /** Whether this is a system-provided or custom model. */
  source: "system" | "custom";
}
