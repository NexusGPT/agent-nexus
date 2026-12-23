import type { FeatureFlags } from "../types/feature-flags";
import { V1FeatureFlags } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * The feature flags in force for the caller — the record a client reads to show and hide
 * features. Needs the `platform:read` scope.
 */
export class FeatureFlagsResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1FeatureFlags(this.http);

  /** Every flag's state for the caller: flag key → enabled. */
  async read(): Promise<FeatureFlags> {
    return this.v1.featureFlagsRead();
  }
}
