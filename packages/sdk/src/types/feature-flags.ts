// ============================================================================
// Feature flags — the flags in force for the caller's organization and user
// ============================================================================

/**
 * Every catalogued flag's state for the caller: flag key → `true` when the feature is on. The
 * caller's own user override wins over the organization's, which wins over the global default.
 * A flag reported `false` is a feature whose routes refuse the caller — hide it rather than call it.
 */
export interface FeatureFlags {
  flags: Record<string, boolean>;
}
