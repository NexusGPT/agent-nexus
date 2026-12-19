import type { AvatarSession, EndAvatarSessionResponse } from "../types/avatars";
import type {
  AttachedWhatsAppTemplateMessage,
  AttachWhatsAppTemplateBody,
  DetachDeploymentTemplateResponse,
  UpdateDeploymentTemplateBody,
  UpdateDeploymentTemplateSettingsResponse,
  UpdatedWhatsAppTemplateMessage,
  WhatsAppTemplateMessage
} from "../types/channels";
import type { PageResponse } from "../types/common";
import type {
  CreateDeploymentBody,
  DeleteDeploymentResponse,
  DeploymentDetail,
  DeploymentStats,
  DeploymentSummary,
  EmbedConfig,
  ListDeploymentsParams,
  UpdateDeploymentBody,
  UpdateEmbedConfigBody
} from "../types/deployments";
import { V1Deployments } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * Deployment resource. Accessed via `client.deployments`.
 *
 * A deployment publishes one agent to one channel. The WhatsApp template
 * methods at the bottom apply only to `type: "WHATSAPP"` deployments.
 */
export class DeploymentsResource extends BaseResource {
  // `create` and `update` stay hand-written: their body types and the contract's
  // disagree, so the parity census cannot prove a caller safe across the switch.
  // `duplicate` stays because its route does not exist and it always throws.
  private readonly v1 = new V1Deployments(this.http);

  /**
   * List deployments with optional filtering and pagination.
   *
   * @param params - Optional filters and pagination.
   * @returns Paginated list of deployment summaries.
   */
  async list(params?: ListDeploymentsParams): Promise<PageResponse<DeploymentSummary>> {
    return this.v1.deploymentList(params);
  }

  /**
   * Create a deployment.
   *
   * @param body - Deployment properties. `name` and `type` are required.
   * @returns The created deployment.
   */
  async create(body: CreateDeploymentBody): Promise<DeploymentDetail> {
    return this.http.request<DeploymentDetail>("POST", "/deployments", { body });
  }

  /**
   * Get one deployment, including its channel settings.
   *
   * @param deploymentId - Deployment UUID.
   * @returns The deployment.
   */
  async get(deploymentId: string): Promise<DeploymentDetail> {
    return this.v1.deploymentGet(deploymentId);
  }

  /**
   * Update a deployment.
   *
   * @param deploymentId - Deployment UUID.
   * @param body - Fields to update.
   * @returns The updated deployment.
   */
  async update(deploymentId: string, body: UpdateDeploymentBody): Promise<DeploymentDetail> {
    return this.http.request<DeploymentDetail>("PATCH", `/deployments/${deploymentId}`, { body });
  }

  /**
   * Delete a deployment.
   *
   * @param deploymentId - Deployment UUID.
   * @returns The deleted deployment's id. This endpoint sends no `deleted` flag,
   *   so it is deliberately not the shared `DeleteResponse`.
   */
  async delete(deploymentId: string): Promise<DeleteDeploymentResponse> {
    return this.v1.deploymentDelete(deploymentId);
  }

  /**
   * Duplicate a deployment.
   *
   * @deprecated The Public API v1 serves NO `POST /deployments/:id/duplicate`
   *   route — `V1DeploymentsController` declares no such handler and the v1
   *   contract carries no descriptor for it. Every call rejects with a 404,
   *   which is why the return type is `never`: this method cannot resolve.
   *   Agents and workflows do have a working `duplicate()`; deployments do not.
   *
   * @param deploymentId - Deployment UUID.
   * @throws {NexusApiError} Always — the route does not exist.
   */
  async duplicate(deploymentId: string): Promise<never> {
    return this.http.request<never>("POST", `/deployments/${deploymentId}/duplicate`);
  }

  /**
   * Session and message counts for a deployment.
   *
   * @param deploymentId - Deployment UUID.
   * @returns Totals plus the sessions they were computed from. The server reads
   *   at most 500 sessions, so the totals describe that window, not all time.
   */
  async getStatistics(deploymentId: string): Promise<DeploymentStats> {
    return this.v1.deploymentStatistics(deploymentId);
  }

  /**
   * Get the embedded-widget configuration for a deployment.
   *
   * @param deploymentId - Deployment UUID.
   * @returns The widget config. Unset fields are `null`, never absent.
   */
  async getEmbedConfig(deploymentId: string): Promise<EmbedConfig> {
    return this.v1.deploymentGetEmbedConfig(deploymentId);
  }

  /**
   * Update the embedded-widget configuration.
   *
   * @param deploymentId - Deployment UUID.
   * @param body - Fields to change.
   * @returns The whole merged config, not just the patch.
   */
  async updateEmbedConfig(deploymentId: string, body: UpdateEmbedConfigBody): Promise<EmbedConfig> {
    return this.v1.deploymentUpdateEmbedConfig(deploymentId, body);
  }

  // ===========================================================================
  // Live video avatar sessions
  // ===========================================================================

  /**
   * Open a streaming voice session that is shown with a live video avatar.
   *
   * Requires the `voice_sessions:execute` scope.
   *
   * 🔴 EVERY CALL THAT RESOLVES STARTS A VIDEO SESSION BILLED BY THE SECOND, on
   * the organization's own video provider account, until the call ends or
   * reaches the deployment's `avatarSettings.maxCallSeconds`. If you give up
   * before opening the voice WebSocket, call {@link endAvatarSession}.
   *
   * There is no body: which avatar, how long and how many at once are the
   * deployment's `avatarSettings`, never the caller's to choose per call. The
   * deployment must be `API` or `EMBED`, active, with `voiceSettings.enabled`,
   * `avatarSettings.enabled` and an avatar chosen.
   *
   * The result is a pair of realtime credentials for YOUR client, not something
   * this SDK consumes: join `avatar.serverUrl` with `avatar.token`, wait for the
   * participant `avatar.avatarIdentity` to publish its video, open the voice
   * WebSocket at `websocketPath` with `token`, forward the audio that socket
   * sends to the avatar as PCM16 mono at `avatar.audioSampleRate`, and play the
   * avatar participant's audio and video tracks.
   *
   * @param deploymentId - Deployment UUID.
   * @returns The voice relay token and the avatar's room.
   * @throws {NexusApiError} 403 `FORBIDDEN` (inactive, voice off, wrong type,
   *   avatar off or none chosen); 404 `NOT_FOUND`; 409 `HTTP_409` (every
   *   concurrent call is in use, or the video provider is at capacity); 503
   *   `HTTP_503` (the organization has no usable Runway or LiveKit key); 502
   *   `HTTP_502` (the video provider did not start the session).
   */
  async createAvatarSession(deploymentId: string): Promise<AvatarSession> {
    return this.v1.deploymentAvatarSessionCreate(deploymentId);
  }

  /**
   * End a live video avatar session: cancel the video provider's session, which
   * stops its billing, and free the deployment's concurrency slot.
   *
   * Requires the `voice_sessions:execute` scope.
   *
   * Idempotent. It resolves the same for a session that is running, already
   * over, or that never existed in this organization, so a resolved call is not
   * proof the id named anything. Closing the voice WebSocket ends the avatar as
   * well; call this for a session whose WebSocket was never opened, or to drop
   * the face first.
   *
   * Rejects with `HTTP_502` when the video provider could not be told to cancel.
   * The session is then NOT ended and may still be billing: call again.
   *
   * @param deploymentId - Deployment UUID.
   * @param sessionId - The `sessionId` {@link createAvatarSession} returned.
   * @returns `{ sessionId, ended: true }`.
   */
  async endAvatarSession(
    deploymentId: string,
    sessionId: string
  ): Promise<EndAvatarSessionResponse> {
    return this.v1.deploymentAvatarSessionEnd(deploymentId, sessionId);
  }

  // ===========================================================================
  // WhatsApp Deployment Templates
  // ===========================================================================

  async listDeploymentTemplates(deploymentId: string): Promise<WhatsAppTemplateMessage[]> {
    return this.v1.deploymentWhatsappTemplateList(deploymentId);
  }

  async attachDeploymentTemplate(
    deploymentId: string,
    body: AttachWhatsAppTemplateBody
  ): Promise<AttachedWhatsAppTemplateMessage> {
    return this.v1.deploymentWhatsappTemplateAttach(deploymentId, body);
  }

  async updateDeploymentTemplate(
    deploymentId: string,
    templateId: string,
    body: UpdateDeploymentTemplateBody
  ): Promise<UpdatedWhatsAppTemplateMessage> {
    return this.v1.deploymentWhatsappTemplateUpdate(deploymentId, templateId, body);
  }

  async detachDeploymentTemplate(
    deploymentId: string,
    templateId: string
  ): Promise<DetachDeploymentTemplateResponse> {
    return this.v1.deploymentWhatsappTemplateDetach(deploymentId, templateId);
  }

  async updateDeploymentTemplateSettings(
    deploymentId: string,
    body: { allowAgentToCreateAndSendTemplates?: boolean }
  ): Promise<UpdateDeploymentTemplateSettingsResponse> {
    return this.v1.deploymentWhatsappTemplateSettingsUpdate(deploymentId, body);
  }
}
