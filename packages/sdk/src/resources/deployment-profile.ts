import type { DeploymentProfile } from "../types/deployment-profile";
import { V1DeploymentProfile } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * What this Nexus deployment offers — its profile, the vendor each slot selected, and per
 * feature whether it is offered and how ready it is. Identical for every organization.
 * Needs the `platform:read` scope.
 */
export class DeploymentProfileResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1DeploymentProfile(this.http);

  /** This deployment's profile, vendor selection and feature state. */
  async read(): Promise<DeploymentProfile> {
    return this.v1.deploymentProfileRead();
  }
}
