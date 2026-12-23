// ============================================================================
// Execution guard — the organization's AI kill switch
// ============================================================================

/**
 * Whether AI execution is switched on for the organization. While `enabled` is false no agent,
 * workflow or AI task runs a model call; `disabledAt` and `disabledBy` say when it was switched
 * off and by whom, and are absent while it is on.
 */
export interface ExecutionSettings {
  enabled: boolean;
  disabledAt?: string;
  disabledBy?: string;
}

export interface UpdateExecutionSettingsBody {
  /** `false` switches every model call off; `true` switches it back on. */
  enabled: boolean;
}
