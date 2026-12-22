import type {
  CreateCustomModelBody,
  CustomModelReferences,
  CustomModelSummary,
  ReplaceAndDeleteCustomModelBody,
  UpdateCustomModelBody
} from "../types/custom-models";
import { V1CustomModels } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * Custom Models resource. Accessed via `client.customModels`.
 *
 * Manage organization-specific AI models with OpenAI-compatible endpoints.
 */
export class CustomModelsResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1CustomModels(this.http);

  /**
   * List all custom models for the organization.
   */
  async list(): Promise<CustomModelSummary[]> {
    return this.v1.customModelList();
  }

  /**
   * Get a custom model by ID.
   */
  async get(customModelId: string): Promise<CustomModelSummary> {
    return this.v1.customModelGet(customModelId);
  }

  /**
   * Create a new custom model.
   */
  async create(body: CreateCustomModelBody): Promise<CustomModelSummary> {
    return this.v1.customModelCreate(body);
  }

  /**
   * Update a custom model.
   */
  async update(customModelId: string, body: UpdateCustomModelBody): Promise<CustomModelSummary> {
    return this.v1.customModelUpdate(customModelId, body);
  }

  /**
   * Delete a custom model.
   */
  async delete(customModelId: string): Promise<{ id: string }> {
    return this.v1.customModelDelete(customModelId);
  }

  /**
   * Count the agents, AI tasks and agent tasks that still run on a custom model. A delete is
   * refused with 409 while `total` is above zero; `replaceAndDelete` moves them first.
   */
  async references(customModelId: string): Promise<CustomModelReferences> {
    return this.v1.customModelReferences(customModelId);
  }

  /**
   * Move every reference to `body.replacementModelConfig`, then delete the custom model.
   */
  async replaceAndDelete(
    customModelId: string,
    body: ReplaceAndDeleteCustomModelBody
  ): Promise<{ id: string }> {
    return this.v1.customModelReplaceAndDelete(customModelId, body);
  }
}
