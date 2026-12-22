// ============================================================================
// Deployment profile — what this Nexus deployment offers, identical for every org
// ============================================================================

/** One vendor slot and the vendor it selected — a route word such as `direct` or `off`. */
export interface DeploymentSlot {
  slot: string;
  vendor: string;
}

/** One feature a slot governs. */
export interface DeploymentFeature {
  /** The capability registry's machine name for the feature. */
  name: string;
  /** The slot whose selection decides whether the feature is offered. */
  slot: string;
  /** `false` when this deployment turned the feature off — hide it rather than call it. */
  offered: boolean;
  /**
   * `unavailable` whenever `offered` is false. Otherwise the capability registry's reading,
   * or `null` when the feature is offered and no registry row reports on it.
   */
  readiness: "ready" | "degraded" | "unavailable" | null;
}

export interface DeploymentProfile {
  profile: "eu" | "us";
  slots: DeploymentSlot[];
  features: DeploymentFeature[];
}
