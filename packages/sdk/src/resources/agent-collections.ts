import type {
  AgentCollection,
  AttachAgentCollectionsBody,
  AttachAgentCollectionsResponse
} from "../types/agent-collections";
import { V1AgentCollections } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * Agent knowledge-collection resource. Accessed via `client.agentCollections`.
 *
 * Controls which collections are linked to an agent. The collections themselves are
 * created and filled through `client.skills`.
 */
export class AgentCollectionsResource extends BaseResource {
  private readonly v1 = new V1AgentCollections(this.http);

  /**
   * List the collections attached to an agent.
   *
   * @param agentId - Agent UUID.
   * @returns The attached collections. Not paginated — the whole list comes back.
   */
  async list(agentId: string): Promise<AgentCollection[]> {
    return this.v1.agentCollectionList(agentId);
  }

  /**
   * Link collections to an agent. On a call the agent can search them; in a text chat it
   * also needs a mention in its prompt or a COLLECTION tool.
   *
   * @param agentId - Agent UUID.
   * @param body - Collection UUIDs to attach.
   * @returns The deduplicated ids and how many there were. Attaching an already
   *   attached collection succeeds and still counts.
   */
  async attach(
    agentId: string,
    body: AttachAgentCollectionsBody
  ): Promise<AttachAgentCollectionsResponse> {
    return this.v1.agentCollectionAttach(agentId, body);
  }

  /**
   * Detach collections from an agent. The collections themselves are not deleted.
   *
   * @param agentId - Agent UUID.
   * @param body - Collection UUIDs to detach.
   * @returns The deduplicated ids and how many there were.
   */
  async detach(
    agentId: string,
    body: AttachAgentCollectionsBody
  ): Promise<AttachAgentCollectionsResponse> {
    return this.v1.agentCollectionDetach(agentId, body);
  }
}
