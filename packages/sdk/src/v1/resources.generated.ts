// GENERATED FILE — DO NOT EDIT.
// Regenerate with: pnpm --filter @agent-nexus/sdk run gen:v1
//
// One method per Public API v1 route, 584 routes across 71 contract files,
// generated from the Zod contract in `@nexusgpt/types` by `scripts/v1-codegen/`.
// `scripts/v1-sdk.codegen.test.ts` refuses a stale copy.

import type { HttpClient } from "../http-client";
import type { PageResponse } from "../types/common";
import { toFormData, toQuery, type V1UploadFile } from "./runtime";
import type * as T from "./types.generated";
import { mergeRequestOptions, type V1RequestOptions, V1Resource } from "./v1-resource";

/** Generated from `ZAccessCards` (`contract/access-cards.ts`). Mounted at `client.v1.accessCards`. */
export class V1AccessCards extends V1Resource {
  /**
   * `GET /public/v1/credentials/:credentialId/cards` — contract route `AccessCardListByCredential`.
   */
  async accessCardListByCredential(credentialId: string): Promise<T.AccessCardListByCredentialResponse> {
    return this.http.request<T.AccessCardListByCredentialResponse>("GET", `/credentials/${encodeURIComponent(credentialId)}/cards`, this.with());
  }

  /**
   * `POST /public/v1/credentials/:credentialId/cards` — contract route `AccessCardCreate`.
   */
  async accessCardCreate(credentialId: string, body: T.AccessCardCreateBody): Promise<T.AccessCardCreateResponse> {
    return this.http.request<T.AccessCardCreateResponse>("POST", `/credentials/${encodeURIComponent(credentialId)}/cards`, this.with({ body }));
  }

  /**
   * `GET /public/v1/access-cards` — contract route `AccessCardList`.
   */
  async accessCardList(params?: T.AccessCardListParams): Promise<T.AccessCardListResponse> {
    return this.http.request<T.AccessCardListResponse>("GET", "/access-cards", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/access-cards/:accessCardId` — contract route `AccessCardGet`.
   */
  async accessCardGet(accessCardId: string): Promise<T.AccessCardGetResponse> {
    return this.http.request<T.AccessCardGetResponse>("GET", `/access-cards/${encodeURIComponent(accessCardId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/access-cards/:accessCardId` — contract route `AccessCardUpdate`.
   */
  async accessCardUpdate(accessCardId: string, body?: T.AccessCardUpdateBody): Promise<T.AccessCardUpdateResponse> {
    return this.http.request<T.AccessCardUpdateResponse>("PATCH", `/access-cards/${encodeURIComponent(accessCardId)}`, this.with({ body }));
  }

  /**
   * `POST /public/v1/access-cards/:accessCardId/duplicate` — contract route `AccessCardDuplicate`.
   */
  async accessCardDuplicate(accessCardId: string, body?: T.AccessCardDuplicateBody): Promise<T.AccessCardDuplicateResponse> {
    return this.http.request<T.AccessCardDuplicateResponse>("POST", `/access-cards/${encodeURIComponent(accessCardId)}/duplicate`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/access-cards/:accessCardId` — contract route `AccessCardDelete`.
   */
  async accessCardDelete(accessCardId: string): Promise<T.AccessCardDeleteResponse> {
    return this.http.request<T.AccessCardDeleteResponse>("DELETE", `/access-cards/${encodeURIComponent(accessCardId)}`, this.with());
  }

  /**
   * `GET /public/v1/access-cards/available-actions` — contract route `AccessCardAvailableActions`.
   */
  async accessCardAvailableActions(params: T.AccessCardAvailableActionsParams): Promise<T.AccessCardAvailableActionsResponse> {
    return this.http.request<T.AccessCardAvailableActionsResponse>("GET", "/access-cards/available-actions", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/access-cards/:accessCardId/requests` — contract route `AccessCardRequestList`.
   */
  async accessCardRequestList(accessCardId: string, params?: T.AccessCardRequestListParams): Promise<T.AccessCardRequestListResponse> {
    return this.http.request<T.AccessCardRequestListResponse>("GET", `/access-cards/${encodeURIComponent(accessCardId)}/requests`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/access-cards/:accessCardId/requests/:requestId/approve` — contract route `AccessCardRequestApprove`.
   */
  async accessCardRequestApprove(accessCardId: string, requestId: string): Promise<T.AccessCardRequestApproveResponse> {
    return this.http.request<T.AccessCardRequestApproveResponse>("POST", `/access-cards/${encodeURIComponent(accessCardId)}/requests/${encodeURIComponent(requestId)}/approve`, this.with());
  }

  /**
   * `POST /public/v1/access-cards/:accessCardId/requests/:requestId/decline` — contract route `AccessCardRequestDecline`.
   */
  async accessCardRequestDecline(accessCardId: string, requestId: string): Promise<T.AccessCardRequestDeclineResponse> {
    return this.http.request<T.AccessCardRequestDeclineResponse>("POST", `/access-cards/${encodeURIComponent(accessCardId)}/requests/${encodeURIComponent(requestId)}/decline`, this.with());
  }
}

/** Generated from `ZAgentCollections` (`contract/agent-collections.ts`). Mounted at `client.v1.agentCollections`. */
export class V1AgentCollections extends V1Resource {
  /**
   * `GET /public/v1/agents/:agentId/collections` — contract route `AgentCollectionList`.
   */
  async agentCollectionList(agentId: string): Promise<T.AgentCollectionListResponse> {
    return this.http.request<T.AgentCollectionListResponse>("GET", `/agents/${encodeURIComponent(agentId)}/collections`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/collections` — contract route `AgentCollectionAttach`.
   */
  async agentCollectionAttach(agentId: string, body: T.AgentCollectionAttachBody): Promise<T.AgentCollectionAttachResponse> {
    return this.http.request<T.AgentCollectionAttachResponse>("POST", `/agents/${encodeURIComponent(agentId)}/collections`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/agents/:agentId/collections` — contract route `AgentCollectionDetach`.
   */
  async agentCollectionDetach(agentId: string, body: T.AgentCollectionDetachBody): Promise<T.AgentCollectionDetachResponse> {
    return this.http.request<T.AgentCollectionDetachResponse>("DELETE", `/agents/${encodeURIComponent(agentId)}/collections`, this.with({ body }));
  }
}

/** Generated from `ZAgentFolders` (`contract/agent-folders.ts`). Mounted at `client.v1.agentFolders`. */
export class V1AgentFolders extends V1Resource {
  /**
   * `GET /public/v1/folders` — contract route `FolderList`.
   */
  async folderList(): Promise<T.FolderListResponse> {
    return this.http.request<T.FolderListResponse>("GET", "/folders", this.with());
  }

  /**
   * `POST /public/v1/folders` — contract route `FolderCreate`.
   */
  async folderCreate(body: T.FolderCreateBody): Promise<T.FolderCreateResponse> {
    return this.http.request<T.FolderCreateResponse>("POST", "/folders", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/folders/:folderId` — contract route `FolderUpdate`.
   */
  async folderUpdate(folderId: string, body?: T.FolderUpdateBody): Promise<T.FolderUpdateResponse> {
    return this.http.request<T.FolderUpdateResponse>("PATCH", `/folders/${encodeURIComponent(folderId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/folders/:folderId` — contract route `FolderDelete`.
   */
  async folderDelete(folderId: string): Promise<T.FolderDeleteResponse> {
    return this.http.request<T.FolderDeleteResponse>("DELETE", `/folders/${encodeURIComponent(folderId)}`, this.with());
  }

  /**
   * `POST /public/v1/folders/assign` — contract route `FolderAssignAgent`.
   */
  async folderAssignAgent(body: T.FolderAssignAgentBody): Promise<T.FolderAssignAgentResponse> {
    return this.http.request<T.FolderAssignAgentResponse>("POST", "/folders/assign", this.with({ body }));
  }

  /**
   * `POST /public/v1/folders/:folderId/icon` — contract route `FolderUpdateIcon`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async folderUpdateIcon(folderId: string, file: Blob, fileName?: string): Promise<T.FolderUpdateIconResponse> {
    return this.http.request<T.FolderUpdateIconResponse>("POST", `/folders/${encodeURIComponent(folderId)}/icon`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `DELETE /public/v1/folders/:folderId/icon` — contract route `FolderRemoveIcon`.
   */
  async folderRemoveIcon(folderId: string): Promise<T.FolderRemoveIconResponse> {
    return this.http.request<T.FolderRemoveIconResponse>("DELETE", `/folders/${encodeURIComponent(folderId)}/icon`, this.with());
  }
}

/** Generated from `ZPublicAgentMemory` (`contract/agent-memory.ts`). Mounted at `client.v1.agentMemory`. */
export class V1AgentMemory extends V1Resource {
  /**
   * `GET /public/v1/agent-memory/:scope/:subjectId` — contract route `AgentMemoryRead`.
   */
  async agentMemoryRead(scope: "chat" | "customer" | "agent", subjectId: string): Promise<T.AgentMemoryReadResponse> {
    return this.http.request<T.AgentMemoryReadResponse>("GET", `/agent-memory/${encodeURIComponent(String(scope))}/${encodeURIComponent(subjectId)}`, this.with());
  }

  /**
   * `GET /public/v1/agent-memory-schemas` — contract route `AgentMemorySchemaList`.
   */
  async agentMemorySchemaList(params: T.AgentMemorySchemaListParams): Promise<T.AgentMemorySchemaListResponse> {
    return this.http.request<T.AgentMemorySchemaListResponse>("GET", "/agent-memory-schemas", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/agent-memory-schemas` — contract route `AgentMemorySchemaDeclare`.
   */
  async agentMemorySchemaDeclare(body: T.AgentMemorySchemaDeclareBody): Promise<T.AgentMemorySchemaDeclareResponse> {
    return this.http.request<T.AgentMemorySchemaDeclareResponse>("POST", "/agent-memory-schemas", this.with({ body }));
  }

  /**
   * `POST /public/v1/agent-memory-schemas/:memorySchemaId/activate` — contract route `AgentMemorySchemaActivate`.
   */
  async agentMemorySchemaActivate(memorySchemaId: string): Promise<T.AgentMemorySchemaActivateResponse> {
    return this.http.request<T.AgentMemorySchemaActivateResponse>("POST", `/agent-memory-schemas/${encodeURIComponent(memorySchemaId)}/activate`, this.with());
  }

  /**
   * `POST /public/v1/agent-memory-schemas/:memorySchemaId/deactivate` — contract route `AgentMemorySchemaDeactivate`.
   */
  async agentMemorySchemaDeactivate(memorySchemaId: string): Promise<T.AgentMemorySchemaDeactivateResponse> {
    return this.http.request<T.AgentMemorySchemaDeactivateResponse>("POST", `/agent-memory-schemas/${encodeURIComponent(memorySchemaId)}/deactivate`, this.with());
  }
}

/** Generated from `ZAgentSkills` (`contract/agent-skills.ts`). Mounted at `client.v1.agentSkills`. */
export class V1AgentSkills extends V1Resource {
  /**
   * `GET /public/v1/agents/:agentId/skills` — contract route `AgentSkillList`.
   */
  async agentSkillList(agentId: string): Promise<T.AgentSkillListResponse> {
    return this.http.request<T.AgentSkillListResponse>("GET", `/agents/${encodeURIComponent(agentId)}/skills`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/skills` — contract route `AgentSkillCreate`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async agentSkillCreate(agentId: string, file: Blob, fields: T.AgentSkillCreateBody, fileName?: string): Promise<T.AgentSkillCreateResponse> {
    return this.http.request<T.AgentSkillCreateResponse>("POST", `/agents/${encodeURIComponent(agentId)}/skills`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], fields) }));
  }

  /**
   * `GET /public/v1/agents/:agentId/skills/:skillId` — contract route `AgentSkillGet`.
   */
  async agentSkillGet(agentId: string, skillId: string): Promise<T.AgentSkillGetResponse> {
    return this.http.request<T.AgentSkillGetResponse>("GET", `/agents/${encodeURIComponent(agentId)}/skills/${encodeURIComponent(skillId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/agents/:agentId/skills/:skillId` — contract route `AgentSkillUpdate`.
   */
  async agentSkillUpdate(agentId: string, skillId: string, body?: T.AgentSkillUpdateBody): Promise<T.AgentSkillUpdateResponse> {
    return this.http.request<T.AgentSkillUpdateResponse>("PATCH", `/agents/${encodeURIComponent(agentId)}/skills/${encodeURIComponent(skillId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/agents/:agentId/skills/:skillId` — contract route `AgentSkillDelete`.
   */
  async agentSkillDelete(agentId: string, skillId: string): Promise<T.AgentSkillDeleteResponse> {
    return this.http.request<T.AgentSkillDeleteResponse>("DELETE", `/agents/${encodeURIComponent(agentId)}/skills/${encodeURIComponent(skillId)}`, this.with());
  }

  /**
   * `GET /public/v1/agents/:agentId/first-party-skills` — contract route `AgentFirstPartySkillList`.
   */
  async agentFirstPartySkillList(agentId: string): Promise<T.AgentFirstPartySkillListResponse> {
    return this.http.request<T.AgentFirstPartySkillListResponse>("GET", `/agents/${encodeURIComponent(agentId)}/first-party-skills`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/skills/:skillId/upload` — contract route `AgentSkillUpload`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async agentSkillUpload(agentId: string, skillId: string, file: Blob, fileName?: string): Promise<T.AgentSkillUploadResponse> {
    return this.http.request<T.AgentSkillUploadResponse>("POST", `/agents/${encodeURIComponent(agentId)}/skills/${encodeURIComponent(skillId)}/upload`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `GET /public/v1/agents/:agentId/skills/:skillId/download` — contract route `AgentSkillDownloadUrl`.
   */
  async agentSkillDownloadUrl(agentId: string, skillId: string): Promise<T.AgentSkillDownloadUrlResponse> {
    return this.http.request<T.AgentSkillDownloadUrlResponse>("GET", `/agents/${encodeURIComponent(agentId)}/skills/${encodeURIComponent(skillId)}/download`, this.with());
  }
}

/** Generated from `ZAgentTools` (`contract/agent-tools.ts`). Mounted at `client.v1.agentTools`. */
export class V1AgentTools extends V1Resource {
  /**
   * `GET /public/v1/agents/:agentId/tools` — contract route `ToolList`.
   */
  async toolList(agentId: string): Promise<T.ToolListResponse> {
    return this.http.request<T.ToolListResponse>("GET", `/agents/${encodeURIComponent(agentId)}/tools`, this.with());
  }

  /**
   * `GET /public/v1/agents/:agentId/tools/:toolId` — contract route `ToolGet`.
   */
  async toolGet(agentId: string, toolId: string): Promise<T.ToolGetResponse> {
    return this.http.request<T.ToolGetResponse>("GET", `/agents/${encodeURIComponent(agentId)}/tools/${encodeURIComponent(toolId)}`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/tools` — contract route `ToolCreate`.
   */
  async toolCreate(agentId: string, body: T.ToolCreateBody): Promise<T.ToolCreateResponse> {
    return this.http.request<T.ToolCreateResponse>("POST", `/agents/${encodeURIComponent(agentId)}/tools`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/agents/:agentId/tools/:toolId` — contract route `ToolUpdate`.
   */
  async toolUpdate(agentId: string, toolId: string, body?: T.ToolUpdateBody): Promise<T.ToolUpdateResponse> {
    return this.http.request<T.ToolUpdateResponse>("PATCH", `/agents/${encodeURIComponent(agentId)}/tools/${encodeURIComponent(toolId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/agents/:agentId/tools/:toolId` — contract route `ToolDelete`.
   */
  async toolDelete(agentId: string, toolId: string): Promise<T.ToolDeleteResponse> {
    return this.http.request<T.ToolDeleteResponse>("DELETE", `/agents/${encodeURIComponent(agentId)}/tools/${encodeURIComponent(toolId)}`, this.with());
  }

  /**
   * `DELETE /public/v1/agents/:agentId/tools` — contract route `ToolDeleteAll`.
   */
  async toolDeleteAll(agentId: string): Promise<T.ToolDeleteAllResponse> {
    return this.http.request<T.ToolDeleteAllResponse>("DELETE", `/agents/${encodeURIComponent(agentId)}/tools`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/tools/attach-collection` — contract route `ToolAttachCollection`.
   */
  async toolAttachCollection(agentId: string, body: T.ToolAttachCollectionBody): Promise<T.ToolAttachCollectionResponse> {
    return this.http.request<T.ToolAttachCollectionResponse>("POST", `/agents/${encodeURIComponent(agentId)}/tools/attach-collection`, this.with({ body }));
  }
}

/** Generated from `ZAgentVersions` (`contract/agent-versions.ts`). Mounted at `client.v1.agentVersions`. */
export class V1AgentVersions extends V1Resource {
  /**
   * `GET /public/v1/agents/:agentId/versions` — contract route `VersionList`.
   */
  async versionList(agentId: string, params?: T.VersionListParams): Promise<PageResponse<T.VersionListItem>> {
    return this.http.requestPage<T.VersionListItem>("GET", `/agents/${encodeURIComponent(agentId)}/versions`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/agents/:agentId/versions/:versionId` — contract route `VersionGet`.
   */
  async versionGet(agentId: string, versionId: string): Promise<T.VersionGetResponse> {
    return this.http.request<T.VersionGetResponse>("GET", `/agents/${encodeURIComponent(agentId)}/versions/${encodeURIComponent(versionId)}`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/versions` — contract route `VersionCreateCheckpoint`.
   */
  async versionCreateCheckpoint(agentId: string, body?: T.VersionCreateCheckpointBody): Promise<T.VersionCreateCheckpointResponse> {
    return this.http.request<T.VersionCreateCheckpointResponse>("POST", `/agents/${encodeURIComponent(agentId)}/versions`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/agents/:agentId/versions/:versionId` — contract route `VersionUpdate`.
   */
  async versionUpdate(agentId: string, versionId: string, body?: T.VersionUpdateBody): Promise<T.VersionUpdateResponse> {
    return this.http.request<T.VersionUpdateResponse>("PATCH", `/agents/${encodeURIComponent(agentId)}/versions/${encodeURIComponent(versionId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/agents/:agentId/versions/:versionId` — contract route `VersionDelete`.
   */
  async versionDelete(agentId: string, versionId: string): Promise<T.VersionDeleteResponse> {
    return this.http.request<T.VersionDeleteResponse>("DELETE", `/agents/${encodeURIComponent(agentId)}/versions/${encodeURIComponent(versionId)}`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/versions/:versionId/restore` — contract route `VersionRestore`.
   */
  async versionRestore(agentId: string, versionId: string): Promise<T.VersionRestoreResponse> {
    return this.http.request<T.VersionRestoreResponse>("POST", `/agents/${encodeURIComponent(agentId)}/versions/${encodeURIComponent(versionId)}/restore`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/versions/:versionId/publish` — contract route `VersionPublish`.
   */
  async versionPublish(agentId: string, versionId: string): Promise<T.VersionPublishResponse> {
    return this.http.request<T.VersionPublishResponse>("POST", `/agents/${encodeURIComponent(agentId)}/versions/${encodeURIComponent(versionId)}/publish`, this.with());
  }
}

/** Generated from `ZAgentWorkspaces` (`contract/agent-workspaces.ts`). Mounted at `client.v1.agentWorkspaces`. */
export class V1AgentWorkspaces extends V1Resource {
  /**
   * `GET /public/v1/agents/:agentId/workspaces` — contract route `AgentWorkspaceList`.
   */
  async agentWorkspaceList(agentId: string): Promise<T.AgentWorkspaceListResponse> {
    return this.http.request<T.AgentWorkspaceListResponse>("GET", `/agents/${encodeURIComponent(agentId)}/workspaces`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/workspaces` — contract route `AgentWorkspaceAttach`.
   */
  async agentWorkspaceAttach(agentId: string, body: T.AgentWorkspaceAttachBody): Promise<T.AgentWorkspaceAttachResponse> {
    return this.http.request<T.AgentWorkspaceAttachResponse>("POST", `/agents/${encodeURIComponent(agentId)}/workspaces`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/agents/:agentId/workspaces` — contract route `AgentWorkspaceDetach`.
   */
  async agentWorkspaceDetach(agentId: string, body: T.AgentWorkspaceDetachBody): Promise<T.AgentWorkspaceDetachResponse> {
    return this.http.request<T.AgentWorkspaceDetachResponse>("DELETE", `/agents/${encodeURIComponent(agentId)}/workspaces`, this.with({ body }));
  }
}

/** Generated from `ZAgents` (`contract/agents.ts`). Mounted at `client.v1.agents`. */
export class V1Agents extends V1Resource {
  /**
   * `GET /public/v1/agents` — contract route `AgentList`.
   */
  async agentList(params?: T.AgentListParams): Promise<PageResponse<T.AgentListItem>> {
    return this.http.requestPage<T.AgentListItem>("GET", "/agents", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/agents/:agentId` — contract route `AgentGet`.
   */
  async agentGet(agentId: string): Promise<T.AgentGetResponse> {
    return this.http.request<T.AgentGetResponse>("GET", `/agents/${encodeURIComponent(agentId)}`, this.with());
  }

  /**
   * `POST /public/v1/agents` — contract route `AgentCreate`.
   */
  async agentCreate(body: T.AgentCreateBody): Promise<T.AgentCreateResponse> {
    return this.http.request<T.AgentCreateResponse>("POST", "/agents", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/agents/:agentId` — contract route `AgentUpdate`.
   */
  async agentUpdate(agentId: string, body?: T.AgentUpdateBody): Promise<T.AgentUpdateResponse> {
    return this.http.request<T.AgentUpdateResponse>("PATCH", `/agents/${encodeURIComponent(agentId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/agents/:agentId` — contract route `AgentDelete`.
   */
  async agentDelete(agentId: string): Promise<T.AgentDeleteResponse> {
    return this.http.request<T.AgentDeleteResponse>("DELETE", `/agents/${encodeURIComponent(agentId)}`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/duplicate` — contract route `AgentDuplicate`.
   */
  async agentDuplicate(agentId: string): Promise<T.AgentDuplicateResponse> {
    return this.http.request<T.AgentDuplicateResponse>("POST", `/agents/${encodeURIComponent(agentId)}/duplicate`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/pause` — contract route `AgentPause`.
   */
  async agentPause(agentId: string): Promise<T.AgentPauseResponse> {
    return this.http.request<T.AgentPauseResponse>("POST", `/agents/${encodeURIComponent(agentId)}/pause`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/resume` — contract route `AgentResume`.
   */
  async agentResume(agentId: string): Promise<T.AgentResumeResponse> {
    return this.http.request<T.AgentResumeResponse>("POST", `/agents/${encodeURIComponent(agentId)}/resume`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/favorite` — contract route `AgentFavorite`.
   */
  async agentFavorite(agentId: string): Promise<T.AgentFavoriteResponse> {
    return this.http.request<T.AgentFavoriteResponse>("POST", `/agents/${encodeURIComponent(agentId)}/favorite`, this.with());
  }

  /**
   * `DELETE /public/v1/agents/:agentId/favorite` — contract route `AgentUnfavorite`.
   */
  async agentUnfavorite(agentId: string): Promise<T.AgentUnfavoriteResponse> {
    return this.http.request<T.AgentUnfavoriteResponse>("DELETE", `/agents/${encodeURIComponent(agentId)}/favorite`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/profile-picture` — contract route `AgentUploadProfilePicture`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async agentUploadProfilePicture(agentId: string, file: Blob, fileName?: string): Promise<T.AgentUploadProfilePictureResponse> {
    return this.http.request<T.AgentUploadProfilePictureResponse>("POST", `/agents/${encodeURIComponent(agentId)}/profile-picture`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `POST /public/v1/agents/:agentId/generate-profile-picture` — contract route `AgentGenerateProfilePicture`.
   *
   * Waits up to `LONG_RUNNING_TIMEOUT_MS`: an image model draws the picture.
   */
  async agentGenerateProfilePicture(agentId: string, body?: T.AgentGenerateProfilePictureBody): Promise<T.AgentGenerateProfilePictureResponse> {
    return this.http.request<T.AgentGenerateProfilePictureResponse>("POST", `/agents/${encodeURIComponent(agentId)}/generate-profile-picture`, this.withLongDeadline({ body }));
  }
}

/** Generated from `ZAnalyticsReports` (`contract/analytics-reports.ts`). Mounted at `client.v1.analyticsReports`. */
export class V1AnalyticsReports extends V1Resource {
  /**
   * `POST /public/v1/analytics/reports` — contract route `AnalyticsReportCreate`.
   */
  async analyticsReportCreate(body: T.AnalyticsReportCreateBody): Promise<T.AnalyticsReportCreateResponse> {
    return this.http.request<T.AnalyticsReportCreateResponse>("POST", "/analytics/reports", this.with({ body }));
  }

  /**
   * `GET /public/v1/analytics/reports` — contract route `AnalyticsReportList`.
   */
  async analyticsReportList(): Promise<T.AnalyticsReportListResponse> {
    return this.http.request<T.AnalyticsReportListResponse>("GET", "/analytics/reports", this.with());
  }

  /**
   * `GET /public/v1/analytics/reports/slack-channels/:deploymentId` — contract route `AnalyticsReportListSlackChannels`.
   */
  async analyticsReportListSlackChannels(deploymentId: string): Promise<T.AnalyticsReportListSlackChannelsResponse> {
    return this.http.request<T.AnalyticsReportListSlackChannelsResponse>("GET", `/analytics/reports/slack-channels/${encodeURIComponent(deploymentId)}`, this.with());
  }

  /**
   * `GET /public/v1/analytics/reports/:id` — contract route `AnalyticsReportGet`.
   */
  async analyticsReportGet(id: string): Promise<T.AnalyticsReportGetResponse> {
    return this.http.request<T.AnalyticsReportGetResponse>("GET", `/analytics/reports/${encodeURIComponent(id)}`, this.with());
  }

  /**
   * `GET /public/v1/analytics/reports/:id/runs` — contract route `AnalyticsReportListRuns`.
   */
  async analyticsReportListRuns(id: string): Promise<T.AnalyticsReportListRunsResponse> {
    return this.http.request<T.AnalyticsReportListRunsResponse>("GET", `/analytics/reports/${encodeURIComponent(id)}/runs`, this.with());
  }

  /**
   * `POST /public/v1/analytics/reports/:id/run` — contract route `AnalyticsReportRunNow`.
   */
  async analyticsReportRunNow(id: string): Promise<T.AnalyticsReportRunNowResponse> {
    return this.http.request<T.AnalyticsReportRunNowResponse>("POST", `/analytics/reports/${encodeURIComponent(id)}/run`, this.with());
  }

  /**
   * `PATCH /public/v1/analytics/reports/:id` — contract route `AnalyticsReportUpdate`.
   */
  async analyticsReportUpdate(id: string, body?: T.AnalyticsReportUpdateBody): Promise<T.AnalyticsReportUpdateResponse> {
    return this.http.request<T.AnalyticsReportUpdateResponse>("PATCH", `/analytics/reports/${encodeURIComponent(id)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/analytics/reports/:id` — contract route `AnalyticsReportDelete`.
   */
  async analyticsReportDelete(id: string): Promise<T.AnalyticsReportDeleteResponse> {
    return this.http.request<T.AnalyticsReportDeleteResponse>("DELETE", `/analytics/reports/${encodeURIComponent(id)}`, this.with());
  }
}

/** Generated from `ZAnalytics` (`contract/analytics.ts`). Mounted at `client.v1.analytics`. */
export class V1Analytics extends V1Resource {
  /**
   * `GET /public/v1/analytics/overview` — contract route `AnalyticsOverview`.
   */
  async analyticsOverview(params?: T.AnalyticsOverviewParams): Promise<T.AnalyticsOverviewResponse> {
    return this.http.request<T.AnalyticsOverviewResponse>("GET", "/analytics/overview", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/analytics/export` — contract route `AnalyticsExport`.
   *
   * Returns the undecoded `Response` (text/csv); the caller owns its body.
   */
  async analyticsExport(params?: T.AnalyticsExportParams): Promise<Response> {
    return this.http.openStream("GET", "/analytics/export", this.with({ query: toQuery(params) }), "text/csv");
  }

  /**
   * `GET /public/v1/analytics/feedback` — contract route `AnalyticsFeedback`.
   */
  async analyticsFeedback(params?: T.AnalyticsFeedbackParams): Promise<PageResponse<T.AnalyticsFeedbackItem>> {
    return this.http.requestPage<T.AnalyticsFeedbackItem>("GET", "/analytics/feedback", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/analytics/query` — contract route `AnalyticsQuery`.
   */
  async analyticsQuery(body: T.AnalyticsQueryBody): Promise<T.AnalyticsQueryResponse> {
    return this.http.request<T.AnalyticsQueryResponse>("POST", "/analytics/query", this.with({ body }));
  }

  /**
   * `POST /public/v1/analytics/query/structured` — contract route `AnalyticsQueryStructured`.
   */
  async analyticsQueryStructured(body: T.AnalyticsQueryStructuredBody): Promise<T.AnalyticsQueryStructuredResponse> {
    return this.http.request<T.AnalyticsQueryStructuredResponse>("POST", "/analytics/query/structured", this.with({ body }));
  }
}

/** Generated from `ZApiKeyConnections` (`contract/api-key-connections.ts`). Mounted at `client.v1.apiKeyConnections`. */
export class V1ApiKeyConnections extends V1Resource {
  /**
   * `POST /public/v1/api-key-connections` — contract route `ApiKeyConnectionCreate`.
   */
  async apiKeyConnectionCreate(body: T.ApiKeyConnectionCreateBody): Promise<T.ApiKeyConnectionCreateResponse> {
    return this.http.request<T.ApiKeyConnectionCreateResponse>("POST", "/api-key-connections", this.with({ body }));
  }
}

/** Generated from `ZAssets` (`contract/assets.ts`). Mounted at `client.v1.assets`. */
export class V1Assets extends V1Resource {
  /**
   * `GET /public/v1/assets` — contract route `AssetList`.
   */
  async assetList(params?: T.AssetListParams): Promise<PageResponse<T.AssetListItem>> {
    return this.http.requestPage<T.AssetListItem>("GET", "/assets", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/assets` — contract route `AssetUpload`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async assetUpload(file: Blob, fileName?: string): Promise<T.AssetUploadResponse> {
    return this.http.request<T.AssetUploadResponse>("POST", "/assets", this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `GET /public/v1/assets/:assetId` — contract route `AssetGet`.
   */
  async assetGet(assetId: string): Promise<T.AssetGetResponse> {
    return this.http.request<T.AssetGetResponse>("GET", `/assets/${encodeURIComponent(assetId)}`, this.with());
  }

  /**
   * `DELETE /public/v1/assets/:assetId` — contract route `AssetDelete`.
   */
  async assetDelete(assetId: string): Promise<T.AssetDeleteResponse> {
    return this.http.request<T.AssetDeleteResponse>("DELETE", `/assets/${encodeURIComponent(assetId)}`, this.with());
  }
}

/** Generated from `ZAvatars` (`contract/avatars.ts`). Mounted at `client.v1.avatars`. */
export class V1Avatars extends V1Resource {
  /**
   * `GET /public/v1/avatars/runway` — contract route `AvatarRunwayList`.
   */
  async avatarRunwayList(): Promise<T.AvatarRunwayListResponse> {
    return this.http.request<T.AvatarRunwayListResponse>("GET", "/avatars/runway", this.with());
  }
}

/** Generated from `ZCalls` (`contract/calls.ts`). Mounted at `client.v1.calls`. */
export class V1Calls extends V1Resource {
  /**
   * `POST /public/v1/calls` — contract route `CallCreate`.
   */
  async callCreate(body: T.CallCreateBody): Promise<T.CallCreateResponse> {
    return this.http.request<T.CallCreateResponse>("POST", "/calls", this.with({ body }));
  }

  /**
   * `GET /public/v1/calls/:callSid` — contract route `CallGet`.
   */
  async callGet(callSid: string): Promise<T.CallGetResponse> {
    return this.http.request<T.CallGetResponse>("GET", `/calls/${encodeURIComponent(callSid)}`, this.with());
  }

  /**
   * `GET /public/v1/calls/:callSid/recording` — contract route `CallRecordingGet`.
   */
  async callRecordingGet(callSid: string): Promise<T.CallRecordingGetResponse> {
    return this.http.request<T.CallRecordingGetResponse>("GET", `/calls/${encodeURIComponent(callSid)}/recording`, this.with());
  }

  /**
   * `POST /public/v1/calls/:callSid/hang-up` — contract route `CallHangUp`.
   */
  async callHangUp(callSid: string): Promise<T.CallHangUpResponse> {
    return this.http.request<T.CallHangUpResponse>("POST", `/calls/${encodeURIComponent(callSid)}/hang-up`, this.with());
  }

  /**
   * `POST /public/v1/calls/:callSid/listen` — contract route `CallListenCreate`.
   */
  async callListenCreate(callSid: string): Promise<T.CallListenCreateResponse> {
    return this.http.request<T.CallListenCreateResponse>("POST", `/calls/${encodeURIComponent(callSid)}/listen`, this.with());
  }

  /**
   * `GET /public/v1/calls/live` — contract route `CallLiveList`.
   */
  async callLiveList(): Promise<T.CallLiveListResponse> {
    return this.http.request<T.CallLiveListResponse>("GET", "/calls/live", this.with());
  }
}

/** Generated from `ZChannels` (`contract/channels.ts`). Mounted at `client.v1.channels`. */
export class V1Channels extends V1Resource {
  /**
   * `GET /public/v1/channels/setup` — contract route `ChannelSetupGet`.
   */
  async channelSetupGet(params: T.ChannelSetupGetParams): Promise<T.ChannelSetupGetResponse> {
    return this.http.request<T.ChannelSetupGetResponse>("GET", "/channels/setup", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/channels/setup` — contract route `ChannelSetupAutoProvision`.
   */
  async channelSetupAutoProvision(body: T.ChannelSetupAutoProvisionBody): Promise<T.ChannelSetupAutoProvisionResponse> {
    return this.http.request<T.ChannelSetupAutoProvisionResponse>("POST", "/channels/setup", this.with({ body }));
  }

  /**
   * `GET /public/v1/channels/connections` — contract route `ChannelConnectionList`.
   */
  async channelConnectionList(): Promise<T.ChannelConnectionListResponse> {
    return this.http.request<T.ChannelConnectionListResponse>("GET", "/channels/connections", this.with());
  }

  /**
   * `POST /public/v1/channels/connections` — contract route `ChannelConnectionCreate`.
   */
  async channelConnectionCreate(body?: T.ChannelConnectionCreateBody): Promise<T.ChannelConnectionCreateResponse> {
    return this.http.request<T.ChannelConnectionCreateResponse>("POST", "/channels/connections", this.with({ body }));
  }

  /**
   * `GET /public/v1/channels/connections/:connectionId` — contract route `ChannelConnectionGet`.
   */
  async channelConnectionGet(connectionId: string): Promise<T.ChannelConnectionGetResponse> {
    return this.http.request<T.ChannelConnectionGetResponse>("GET", `/channels/connections/${encodeURIComponent(connectionId)}`, this.with());
  }

  /**
   * `GET /public/v1/channels/phone-numbers/available` — contract route `ChannelPhoneNumberSearchAvailable`.
   */
  async channelPhoneNumberSearchAvailable(params: T.ChannelPhoneNumberSearchAvailableParams): Promise<T.ChannelPhoneNumberSearchAvailableResponse> {
    return this.http.request<T.ChannelPhoneNumberSearchAvailableResponse>("GET", "/channels/phone-numbers/available", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/channels/phone-numbers/buy` — contract route `ChannelPhoneNumberBuy`.
   */
  async channelPhoneNumberBuy(body: T.ChannelPhoneNumberBuyBody): Promise<T.ChannelPhoneNumberBuyResponse> {
    return this.http.request<T.ChannelPhoneNumberBuyResponse>("POST", "/channels/phone-numbers/buy", this.with({ body }));
  }

  /**
   * `GET /public/v1/channels/phone-numbers` — contract route `ChannelPhoneNumberList`.
   */
  async channelPhoneNumberList(params?: T.ChannelPhoneNumberListParams): Promise<PageResponse<T.ChannelPhoneNumberListItem>> {
    return this.http.requestPage<T.ChannelPhoneNumberListItem>("GET", "/channels/phone-numbers", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/channels/phone-numbers/:phoneNumberId` — contract route `ChannelPhoneNumberGet`.
   */
  async channelPhoneNumberGet(phoneNumberId: string): Promise<T.ChannelPhoneNumberGetResponse> {
    return this.http.request<T.ChannelPhoneNumberGetResponse>("GET", `/channels/phone-numbers/${encodeURIComponent(phoneNumberId)}`, this.with());
  }

  /**
   * `GET /public/v1/channels/whatsapp-senders` — contract route `ChannelWhatsappSenderList`.
   */
  async channelWhatsappSenderList(): Promise<T.ChannelWhatsappSenderListResponse> {
    return this.http.request<T.ChannelWhatsappSenderListResponse>("GET", "/channels/whatsapp-senders", this.with());
  }

  /**
   * `POST /public/v1/channels/whatsapp-senders` — contract route `ChannelWhatsappSenderCreate`.
   */
  async channelWhatsappSenderCreate(body: T.ChannelWhatsappSenderCreateBody): Promise<T.ChannelWhatsappSenderCreateResponse> {
    return this.http.request<T.ChannelWhatsappSenderCreateResponse>("POST", "/channels/whatsapp-senders", this.with({ body }));
  }

  /**
   * `GET /public/v1/channels/whatsapp-senders/:senderId` — contract route `ChannelWhatsappSenderGet`.
   */
  async channelWhatsappSenderGet(senderId: string): Promise<T.ChannelWhatsappSenderGetResponse> {
    return this.http.request<T.ChannelWhatsappSenderGetResponse>("GET", `/channels/whatsapp-senders/${encodeURIComponent(senderId)}`, this.with());
  }

  /**
   * `GET /public/v1/channels/whatsapp-templates` — contract route `ChannelWhatsappTemplateList`.
   */
  async channelWhatsappTemplateList(params?: T.ChannelWhatsappTemplateListParams): Promise<T.ChannelWhatsappTemplateListResponse> {
    return this.http.request<T.ChannelWhatsappTemplateListResponse>("GET", "/channels/whatsapp-templates", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/channels/whatsapp-templates` — contract route `ChannelWhatsappTemplateCreate`.
   */
  async channelWhatsappTemplateCreate(body: T.ChannelWhatsappTemplateCreateBody): Promise<T.ChannelWhatsappTemplateCreateResponse> {
    return this.http.request<T.ChannelWhatsappTemplateCreateResponse>("POST", "/channels/whatsapp-templates", this.with({ body }));
  }

  /**
   * `GET /public/v1/channels/whatsapp-templates/approvals` — contract route `ChannelWhatsappTemplateApprovalList`.
   */
  async channelWhatsappTemplateApprovalList(params?: T.ChannelWhatsappTemplateApprovalListParams): Promise<T.ChannelWhatsappTemplateApprovalListResponse> {
    return this.http.request<T.ChannelWhatsappTemplateApprovalListResponse>("GET", "/channels/whatsapp-templates/approvals", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/channels/whatsapp-templates/approvals` — contract route `ChannelWhatsappTemplateApprovalSubmit`.
   */
  async channelWhatsappTemplateApprovalSubmit(body: T.ChannelWhatsappTemplateApprovalSubmitBody): Promise<T.ChannelWhatsappTemplateApprovalSubmitResponse> {
    return this.http.request<T.ChannelWhatsappTemplateApprovalSubmitResponse>("POST", "/channels/whatsapp-templates/approvals", this.with({ body }));
  }

  /**
   * `POST /public/v1/channels/whatsapp-templates/:templateId/test-send` — contract route `ChannelWhatsappTemplateTestSend`.
   */
  async channelWhatsappTemplateTestSend(templateId: string, body: T.ChannelWhatsappTemplateTestSendBody): Promise<T.ChannelWhatsappTemplateTestSendResponse> {
    return this.http.request<T.ChannelWhatsappTemplateTestSendResponse>("POST", `/channels/whatsapp-templates/${encodeURIComponent(templateId)}/test-send`, this.with({ body }));
  }

  /**
   * `GET /public/v1/channels/whatsapp-templates/test-send/:messageSid/status` — contract route `ChannelWhatsappTemplateTestSendStatus`.
   */
  async channelWhatsappTemplateTestSendStatus(messageSid: string, params: T.ChannelWhatsappTemplateTestSendStatusParams): Promise<T.ChannelWhatsappTemplateTestSendStatusResponse> {
    return this.http.request<T.ChannelWhatsappTemplateTestSendStatusResponse>("GET", `/channels/whatsapp-templates/test-send/${encodeURIComponent(messageSid)}/status`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/channels/whatsapp-templates/:templateId` — contract route `ChannelWhatsappTemplateGet`.
   */
  async channelWhatsappTemplateGet(templateId: string): Promise<T.ChannelWhatsappTemplateGetResponse> {
    return this.http.request<T.ChannelWhatsappTemplateGetResponse>("GET", `/channels/whatsapp-templates/${encodeURIComponent(templateId)}`, this.with());
  }

  /**
   * `DELETE /public/v1/channels/whatsapp-templates/:templateId` — contract route `ChannelWhatsappTemplateDelete`.
   */
  async channelWhatsappTemplateDelete(templateId: string): Promise<T.ChannelWhatsappTemplateDeleteResponse> {
    return this.http.request<T.ChannelWhatsappTemplateDeleteResponse>("DELETE", `/channels/whatsapp-templates/${encodeURIComponent(templateId)}`, this.with());
  }
}

/** Generated from `ZChat` (`contract/chat.ts`). Mounted at `client.v1.chat`. */
export class V1Chat extends V1Resource {
  /**
   * `POST /public/v1/deployments/:deploymentId/chat` — contract route `ChatSendMessageStream`.
   *
   * Returns the undecoded `Response` (text/event-stream); the caller owns its body.
   */
  async chatSendMessageStream(deploymentId: string, body?: T.ChatSendMessageStreamBody): Promise<Response> {
    return this.http.openStream("POST", `/deployments/${encodeURIComponent(deploymentId)}/chat`, this.with({ body }), "text/event-stream");
  }

  /**
   * `GET /public/v1/deployments/:deploymentId/chat/stream` — contract route `ChatResumeStream`.
   *
   * Returns the undecoded `Response` (text/event-stream); the caller owns its body.
   */
  async chatResumeStream(deploymentId: string): Promise<Response> {
    return this.http.openStream("GET", `/deployments/${encodeURIComponent(deploymentId)}/chat/stream`, this.with(), "text/event-stream");
  }

  /**
   * `POST /public/v1/deployments/:deploymentId/chat/stop` — contract route `ChatStopTurn`.
   */
  async chatStopTurn(deploymentId: string, body?: T.ChatStopTurnBody): Promise<T.ChatStopTurnResponse> {
    return this.http.request<T.ChatStopTurnResponse>("POST", `/deployments/${encodeURIComponent(deploymentId)}/chat/stop`, this.with({ body }));
  }

  /**
   * `GET /public/v1/deployments/:deploymentId/chat/status` — contract route `ChatTurnStatus`.
   */
  async chatTurnStatus(deploymentId: string): Promise<T.ChatTurnStatusResponse> {
    return this.http.request<T.ChatTurnStatusResponse>("GET", `/deployments/${encodeURIComponent(deploymentId)}/chat/status`, this.with());
  }

  /**
   * `GET /public/v1/deployments/:deploymentId/chat/messages` — contract route `ChatHistoryList`.
   */
  async chatHistoryList(deploymentId: string, params?: T.ChatHistoryListParams): Promise<T.ChatHistoryListResponse> {
    return this.http.request<T.ChatHistoryListResponse>("GET", `/deployments/${encodeURIComponent(deploymentId)}/chat/messages`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/deployments/:deploymentId/chat/attachments` — contract route `ChatUploadAttachments`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async chatUploadAttachments(deploymentId: string, files: readonly V1UploadFile[]): Promise<T.ChatUploadAttachmentsResponse> {
    return this.http.request<T.ChatUploadAttachmentsResponse>("POST", `/deployments/${encodeURIComponent(deploymentId)}/chat/attachments`, this.withUploadDeadline({ body: toFormData("files", files, undefined) }));
  }
}

/** Generated from `ZClaudeCodeSkills` (`contract/claude-code-skills.ts`). Mounted at `client.v1.claudeCodeSkills`. */
export class V1ClaudeCodeSkills extends V1Resource {
  /**
   * `GET /public/v1/claude-code/skills/exists` — contract route `ClaudeCodeSkillExists`.
   */
  async claudeCodeSkillExists(): Promise<T.ClaudeCodeSkillExistsResponse> {
    return this.http.request<T.ClaudeCodeSkillExistsResponse>("GET", "/claude-code/skills/exists", this.with());
  }

  /**
   * `GET /public/v1/claude-code/skills` — contract route `ClaudeCodeSkillDownload`.
   *
   * Returns the undecoded `Response` (application/zip); the caller owns its body.
   */
  async claudeCodeSkillDownload(): Promise<Response> {
    return this.http.openStream("GET", "/claude-code/skills", this.with(), "application/zip");
  }
}

/** Generated from `ZCloudImports` (`contract/cloud-imports.ts`). Mounted at `client.v1.cloudImports`. */
export class V1CloudImports extends V1Resource {
  /**
   * `GET /public/v1/documents/imports/providers` — contract route `CloudImportListProviders`.
   */
  async cloudImportListProviders(): Promise<T.CloudImportListProvidersResponse> {
    return this.http.request<T.CloudImportListProvidersResponse>("GET", "/documents/imports/providers", this.with());
  }

  /**
   * `GET /public/v1/documents/imports/:provider/items` — contract route `CloudImportBrowse`.
   */
  async cloudImportBrowse(provider: string, params: T.CloudImportBrowseParams): Promise<T.CloudImportBrowseResponse> {
    return this.http.request<T.CloudImportBrowseResponse>("GET", `/documents/imports/${encodeURIComponent(provider)}/items`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/documents/imports/:provider/search` — contract route `CloudImportSearch`.
   */
  async cloudImportSearch(provider: string, params: T.CloudImportSearchParams): Promise<T.CloudImportSearchResponse> {
    return this.http.request<T.CloudImportSearchResponse>("GET", `/documents/imports/${encodeURIComponent(provider)}/search`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/documents/imports/:provider/import` — contract route `CloudImportItems`.
   */
  async cloudImportItems(provider: string, body: T.CloudImportItemsBody): Promise<T.CloudImportItemsResponse> {
    return this.http.request<T.CloudImportItemsResponse>("POST", `/documents/imports/${encodeURIComponent(provider)}/import`, this.with({ body }));
  }
}

/** Generated from `ZConversations` (`contract/conversations.ts`). Mounted at `client.v1.conversations`. */
export class V1Conversations extends V1Resource {
  /**
   * `GET /public/v1/conversations` — contract route `ConversationList`.
   */
  async conversationList(params?: T.ConversationListParams): Promise<PageResponse<T.ConversationListItem>> {
    return this.http.requestPage<T.ConversationListItem>("GET", "/conversations", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/conversations/search` — contract route `ConversationSearch`.
   */
  async conversationSearch(params: T.ConversationSearchParams): Promise<T.ConversationSearchResponse> {
    return this.http.request<T.ConversationSearchResponse>("GET", "/conversations/search", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/conversations/:conversationId` — contract route `ConversationGet`.
   */
  async conversationGet(conversationId: string, params?: T.ConversationGetParams): Promise<T.ConversationGetResponse> {
    return this.http.request<T.ConversationGetResponse>("GET", `/conversations/${encodeURIComponent(conversationId)}`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/conversations/:conversationId/messages` — contract route `ConversationListMessages`.
   */
  async conversationListMessages(conversationId: string, params?: T.ConversationListMessagesParams): Promise<T.ConversationListMessagesResponse> {
    return this.http.request<T.ConversationListMessagesResponse>("GET", `/conversations/${encodeURIComponent(conversationId)}/messages`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/conversations/:conversationId/comments` — contract route `ConversationListComments`.
   */
  async conversationListComments(conversationId: string): Promise<T.ConversationListCommentsResponse> {
    return this.http.request<T.ConversationListCommentsResponse>("GET", `/conversations/${encodeURIComponent(conversationId)}/comments`, this.with());
  }

  /**
   * `GET /public/v1/conversations/:conversationId/assigned-users` — contract route `ConversationGetAssignedUsers`.
   */
  async conversationGetAssignedUsers(conversationId: string): Promise<T.ConversationGetAssignedUsersResponse> {
    return this.http.request<T.ConversationGetAssignedUsersResponse>("GET", `/conversations/${encodeURIComponent(conversationId)}/assigned-users`, this.with());
  }

  /**
   * `PATCH /public/v1/conversations/:conversationId/statuses` — contract route `ConversationUpdateStatuses`.
   */
  async conversationUpdateStatuses(conversationId: string, body?: T.ConversationUpdateStatusesBody): Promise<T.ConversationUpdateStatusesResponse> {
    return this.http.request<T.ConversationUpdateStatusesResponse>("PATCH", `/conversations/${encodeURIComponent(conversationId)}/statuses`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/conversations/:conversationId/topic` — contract route `ConversationUpdateTopic`.
   */
  async conversationUpdateTopic(conversationId: string, body: T.ConversationUpdateTopicBody): Promise<T.ConversationUpdateTopicResponse> {
    return this.http.request<T.ConversationUpdateTopicResponse>("PATCH", `/conversations/${encodeURIComponent(conversationId)}/topic`, this.with({ body }));
  }

  /**
   * `GET /public/v1/conversations/:conversationId/metadata` — contract route `ConversationGetMetadata`.
   */
  async conversationGetMetadata(conversationId: string): Promise<T.ConversationGetMetadataResponse> {
    return this.http.request<T.ConversationGetMetadataResponse>("GET", `/conversations/${encodeURIComponent(conversationId)}/metadata`, this.with());
  }

  /**
   * `PATCH /public/v1/conversations/:conversationId/metadata` — contract route `ConversationUpdateMetadata`.
   */
  async conversationUpdateMetadata(conversationId: string, body: T.ConversationUpdateMetadataBody): Promise<T.ConversationUpdateMetadataResponse> {
    return this.http.request<T.ConversationUpdateMetadataResponse>("PATCH", `/conversations/${encodeURIComponent(conversationId)}/metadata`, this.with({ body }));
  }

  /**
   * `PUT /public/v1/conversations/:conversationId/assigned-users` — contract route `ConversationSetAssignedUsers`.
   */
  async conversationSetAssignedUsers(conversationId: string, body: T.ConversationSetAssignedUsersBody): Promise<T.ConversationSetAssignedUsersResponse> {
    return this.http.request<T.ConversationSetAssignedUsersResponse>("PUT", `/conversations/${encodeURIComponent(conversationId)}/assigned-users`, this.with({ body }));
  }

  /**
   * `POST /public/v1/conversations/:conversationId/comments` — contract route `ConversationAddComment`.
   */
  async conversationAddComment(conversationId: string, body: T.ConversationAddCommentBody): Promise<T.ConversationAddCommentResponse> {
    return this.http.request<T.ConversationAddCommentResponse>("POST", `/conversations/${encodeURIComponent(conversationId)}/comments`, this.with({ body }));
  }

  /**
   * `POST /public/v1/conversations/:conversationId/agent-message` — contract route `ConversationSendAgentMessage`.
   */
  async conversationSendAgentMessage(conversationId: string, body: T.ConversationSendAgentMessageBody): Promise<T.ConversationSendAgentMessageResponse> {
    return this.http.request<T.ConversationSendAgentMessageResponse>("POST", `/conversations/${encodeURIComponent(conversationId)}/agent-message`, this.with({ body }));
  }

  /**
   * `POST /public/v1/conversations/:conversationId/whatsapp-template` — contract route `ConversationSendWhatsappTemplate`.
   */
  async conversationSendWhatsappTemplate(conversationId: string, body: T.ConversationSendWhatsappTemplateBody): Promise<T.ConversationSendWhatsappTemplateResponse> {
    return this.http.request<T.ConversationSendWhatsappTemplateResponse>("POST", `/conversations/${encodeURIComponent(conversationId)}/whatsapp-template`, this.with({ body }));
  }

  /**
   * `POST /public/v1/conversations/:conversationId/mark-as-read` — contract route `ConversationMarkAsRead`.
   */
  async conversationMarkAsRead(conversationId: string): Promise<T.ConversationMarkAsReadResponse> {
    return this.http.request<T.ConversationMarkAsReadResponse>("POST", `/conversations/${encodeURIComponent(conversationId)}/mark-as-read`, this.with());
  }

  /**
   * `DELETE /public/v1/conversations/:conversationId` — contract route `ConversationClose`.
   */
  async conversationClose(conversationId: string): Promise<T.ConversationCloseResponse> {
    return this.http.request<T.ConversationCloseResponse>("DELETE", `/conversations/${encodeURIComponent(conversationId)}`, this.with());
  }
}

/** Generated from `ZCredentials` (`contract/credentials.ts`). Mounted at `client.v1.credentials`. */
export class V1Credentials extends V1Resource {
  /**
   * `GET /public/v1/credentials` — contract route `CredentialList`.
   */
  async credentialList(params?: T.CredentialListParams): Promise<PageResponse<T.CredentialListItem>> {
    return this.http.requestPage<T.CredentialListItem>("GET", "/credentials", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/credentials/connect` — contract route `CredentialConnect`.
   */
  async credentialConnect(body: T.CredentialConnectBody): Promise<T.CredentialConnectResponse> {
    return this.http.request<T.CredentialConnectResponse>("POST", "/credentials/connect", this.with({ body }));
  }

  /**
   * `GET /public/v1/credentials/connect/:handshakeId` — contract route `CredentialConnectStatus`.
   */
  async credentialConnectStatus(handshakeId: string): Promise<T.CredentialConnectStatusResponse> {
    return this.http.request<T.CredentialConnectStatusResponse>("GET", `/credentials/connect/${encodeURIComponent(handshakeId)}`, this.with());
  }

  /**
   * `GET /public/v1/credentials/:credentialId` — contract route `CredentialGet`.
   */
  async credentialGet(credentialId: string): Promise<T.CredentialGetResponse> {
    return this.http.request<T.CredentialGetResponse>("GET", `/credentials/${encodeURIComponent(credentialId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/credentials/:credentialId` — contract route `CredentialUpdate`.
   */
  async credentialUpdate(credentialId: string, body?: T.CredentialUpdateBody): Promise<T.CredentialUpdateResponse> {
    return this.http.request<T.CredentialUpdateResponse>("PATCH", `/credentials/${encodeURIComponent(credentialId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/credentials/:credentialId` — contract route `CredentialDelete`.
   */
  async credentialDelete(credentialId: string): Promise<T.CredentialDeleteResponse> {
    return this.http.request<T.CredentialDeleteResponse>("DELETE", `/credentials/${encodeURIComponent(credentialId)}`, this.with());
  }
}

/** Generated from `ZCueTranscripts` (`contract/cue-transcripts.ts`). Mounted at `client.v1.cueTranscripts`. */
export class V1CueTranscripts extends V1Resource {
  /**
   * `GET /public/v1/cue/conversations` — contract route `CueTranscriptsListConversations`.
   */
  async cueTranscriptsListConversations(params?: T.CueTranscriptsListConversationsParams): Promise<PageResponse<T.CueTranscriptsListConversationsItem>> {
    return this.http.requestPage<T.CueTranscriptsListConversationsItem>("GET", "/cue/conversations", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/cue/conversations/:conversationId/transcript` — contract route `CueTranscriptsGetTranscript`.
   */
  async cueTranscriptsGetTranscript(conversationId: string): Promise<T.CueTranscriptsGetTranscriptResponse> {
    return this.http.request<T.CueTranscriptsGetTranscriptResponse>("GET", `/cue/conversations/${encodeURIComponent(conversationId)}/transcript`, this.with());
  }

  /**
   * `GET /public/v1/cue/transcripts/export` — contract route `CueTranscriptsExport`.
   *
   * Returns the undecoded `Response` (application/x-ndjson, application/json); the caller owns its body.
   */
  async cueTranscriptsExport(params?: T.CueTranscriptsExportParams): Promise<Response> {
    return this.http.openStream("GET", "/cue/transcripts/export", this.with({ query: toQuery(params) }), "application/x-ndjson, application/json");
  }
}

/** Generated from `ZCustomModels` (`contract/custom-models.ts`). Mounted at `client.v1.customModels`. */
export class V1CustomModels extends V1Resource {
  /**
   * `GET /public/v1/custom-models` — contract route `CustomModelList`.
   */
  async customModelList(): Promise<T.CustomModelListResponse> {
    return this.http.request<T.CustomModelListResponse>("GET", "/custom-models", this.with());
  }

  /**
   * `POST /public/v1/custom-models` — contract route `CustomModelCreate`.
   */
  async customModelCreate(body: T.CustomModelCreateBody): Promise<T.CustomModelCreateResponse> {
    return this.http.request<T.CustomModelCreateResponse>("POST", "/custom-models", this.with({ body }));
  }

  /**
   * `GET /public/v1/custom-models/:customModelId` — contract route `CustomModelGet`.
   */
  async customModelGet(customModelId: string): Promise<T.CustomModelGetResponse> {
    return this.http.request<T.CustomModelGetResponse>("GET", `/custom-models/${encodeURIComponent(customModelId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/custom-models/:customModelId` — contract route `CustomModelUpdate`.
   */
  async customModelUpdate(customModelId: string, body?: T.CustomModelUpdateBody): Promise<T.CustomModelUpdateResponse> {
    return this.http.request<T.CustomModelUpdateResponse>("PATCH", `/custom-models/${encodeURIComponent(customModelId)}`, this.with({ body }));
  }

  /**
   * `GET /public/v1/custom-models/:customModelId/references` — contract route `CustomModelReferences`.
   */
  async customModelReferences(customModelId: string): Promise<T.CustomModelReferencesResponse> {
    return this.http.request<T.CustomModelReferencesResponse>("GET", `/custom-models/${encodeURIComponent(customModelId)}/references`, this.with());
  }

  /**
   * `POST /public/v1/custom-models/:customModelId/replace-and-delete` — contract route `CustomModelReplaceAndDelete`.
   */
  async customModelReplaceAndDelete(customModelId: string, body: T.CustomModelReplaceAndDeleteBody): Promise<T.CustomModelReplaceAndDeleteResponse> {
    return this.http.request<T.CustomModelReplaceAndDeleteResponse>("POST", `/custom-models/${encodeURIComponent(customModelId)}/replace-and-delete`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/custom-models/:customModelId` — contract route `CustomModelDelete`.
   */
  async customModelDelete(customModelId: string): Promise<T.CustomModelDeleteResponse> {
    return this.http.request<T.CustomModelDeleteResponse>("DELETE", `/custom-models/${encodeURIComponent(customModelId)}`, this.with());
  }
}

/** Generated from `ZCustomers` (`contract/customers.ts`). Mounted at `client.v1.customers`. */
export class V1Customers extends V1Resource {
  /**
   * `GET /public/v1/customers` — contract route `CustomerList`.
   */
  async customerList(params?: T.CustomerListParams): Promise<PageResponse<T.CustomerListItem>> {
    return this.http.requestPage<T.CustomerListItem>("GET", "/customers", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/customers` — contract route `CustomerCreate`.
   */
  async customerCreate(body: T.CustomerCreateBody): Promise<T.CustomerCreateResponse> {
    return this.http.request<T.CustomerCreateResponse>("POST", "/customers", this.with({ body }));
  }

  /**
   * `GET /public/v1/customers/:id` — contract route `CustomerGet`.
   */
  async customerGet(id: string): Promise<T.CustomerGetResponse> {
    return this.http.request<T.CustomerGetResponse>("GET", `/customers/${encodeURIComponent(id)}`, this.with());
  }

  /**
   * `PATCH /public/v1/customers/:id` — contract route `CustomerUpdate`.
   */
  async customerUpdate(id: string, body?: T.CustomerUpdateBody): Promise<T.CustomerUpdateResponse> {
    return this.http.request<T.CustomerUpdateResponse>("PATCH", `/customers/${encodeURIComponent(id)}`, this.with({ body }));
  }

  /**
   * `POST /public/v1/customers/:id/notes` — contract route `CustomerAddNote`.
   */
  async customerAddNote(id: string, body: T.CustomerAddNoteBody): Promise<T.CustomerAddNoteResponse> {
    return this.http.request<T.CustomerAddNoteResponse>("POST", `/customers/${encodeURIComponent(id)}/notes`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/customers/:id` — contract route `CustomerDelete`.
   */
  async customerDelete(id: string): Promise<T.CustomerDeleteResponse> {
    return this.http.request<T.CustomerDeleteResponse>("DELETE", `/customers/${encodeURIComponent(id)}`, this.with());
  }

  /**
   * `GET /public/v1/customers/by-external-id/:externalUserId` — contract route `CustomerGetByExternalId`.
   */
  async customerGetByExternalId(externalUserId: string): Promise<T.CustomerGetByExternalIdResponse> {
    return this.http.request<T.CustomerGetByExternalIdResponse>("GET", `/customers/by-external-id/${encodeURIComponent(externalUserId)}`, this.with());
  }
}

/** Generated from `ZDeploymentFolders` (`contract/deployment-folders.ts`). Mounted at `client.v1.deploymentFolders`. */
export class V1DeploymentFolders extends V1Resource {
  /**
   * `GET /public/v1/deployment-folders` — contract route `DeploymentFolderList`.
   */
  async deploymentFolderList(): Promise<T.DeploymentFolderListResponse> {
    return this.http.request<T.DeploymentFolderListResponse>("GET", "/deployment-folders", this.with());
  }

  /**
   * `POST /public/v1/deployment-folders` — contract route `DeploymentFolderCreate`.
   */
  async deploymentFolderCreate(body: T.DeploymentFolderCreateBody): Promise<T.DeploymentFolderCreateResponse> {
    return this.http.request<T.DeploymentFolderCreateResponse>("POST", "/deployment-folders", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/deployment-folders/:folderId` — contract route `DeploymentFolderUpdate`.
   */
  async deploymentFolderUpdate(folderId: string, body?: T.DeploymentFolderUpdateBody): Promise<T.DeploymentFolderUpdateResponse> {
    return this.http.request<T.DeploymentFolderUpdateResponse>("PATCH", `/deployment-folders/${encodeURIComponent(folderId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/deployment-folders/:folderId` — contract route `DeploymentFolderDelete`.
   */
  async deploymentFolderDelete(folderId: string): Promise<T.DeploymentFolderDeleteResponse> {
    return this.http.request<T.DeploymentFolderDeleteResponse>("DELETE", `/deployment-folders/${encodeURIComponent(folderId)}`, this.with());
  }

  /**
   * `POST /public/v1/deployment-folders/assign` — contract route `DeploymentFolderAssign`.
   */
  async deploymentFolderAssign(body: T.DeploymentFolderAssignBody): Promise<T.DeploymentFolderAssignResponse> {
    return this.http.request<T.DeploymentFolderAssignResponse>("POST", "/deployment-folders/assign", this.with({ body }));
  }

  /**
   * `POST /public/v1/deployment-folders/:folderId/icon` — contract route `DeploymentFolderUpdateIcon`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async deploymentFolderUpdateIcon(folderId: string, file: Blob, fileName?: string): Promise<T.DeploymentFolderUpdateIconResponse> {
    return this.http.request<T.DeploymentFolderUpdateIconResponse>("POST", `/deployment-folders/${encodeURIComponent(folderId)}/icon`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `DELETE /public/v1/deployment-folders/:folderId/icon` — contract route `DeploymentFolderRemoveIcon`.
   */
  async deploymentFolderRemoveIcon(folderId: string): Promise<T.DeploymentFolderRemoveIconResponse> {
    return this.http.request<T.DeploymentFolderRemoveIconResponse>("DELETE", `/deployment-folders/${encodeURIComponent(folderId)}/icon`, this.with());
  }
}

/** Generated from `ZPlatformDeploymentProfile` (`contract/deployment-profile.ts`). Mounted at `client.v1.deploymentProfile`. */
export class V1DeploymentProfile extends V1Resource {
  /**
   * `GET /public/v1/deployment-profile` — contract route `DeploymentProfileRead`.
   */
  async deploymentProfileRead(): Promise<T.DeploymentProfileReadResponse> {
    return this.http.request<T.DeploymentProfileReadResponse>("GET", "/deployment-profile", this.with());
  }
}

/** Generated from `ZDeployments` (`contract/deployments.ts`). Mounted at `client.v1.deployments`. */
export class V1Deployments extends V1Resource {
  /**
   * `GET /public/v1/deployments` — contract route `DeploymentList`.
   */
  async deploymentList(params?: T.DeploymentListParams): Promise<PageResponse<T.DeploymentListItem>> {
    return this.http.requestPage<T.DeploymentListItem>("GET", "/deployments", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/deployments` — contract route `DeploymentCreate`.
   */
  async deploymentCreate(body: T.DeploymentCreateBody): Promise<T.DeploymentCreateResponse> {
    return this.http.request<T.DeploymentCreateResponse>("POST", "/deployments", this.with({ body }));
  }

  /**
   * `GET /public/v1/deployments/:deploymentId` — contract route `DeploymentGet`.
   */
  async deploymentGet(deploymentId: string): Promise<T.DeploymentGetResponse> {
    return this.http.request<T.DeploymentGetResponse>("GET", `/deployments/${encodeURIComponent(deploymentId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/deployments/:deploymentId` — contract route `DeploymentUpdate`.
   */
  async deploymentUpdate(deploymentId: string, body?: T.DeploymentUpdateBody): Promise<T.DeploymentUpdateResponse> {
    return this.http.request<T.DeploymentUpdateResponse>("PATCH", `/deployments/${encodeURIComponent(deploymentId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/deployments/:deploymentId` — contract route `DeploymentDelete`.
   */
  async deploymentDelete(deploymentId: string): Promise<T.DeploymentDeleteResponse> {
    return this.http.request<T.DeploymentDeleteResponse>("DELETE", `/deployments/${encodeURIComponent(deploymentId)}`, this.with());
  }

  /**
   * `POST /public/v1/deployments/:deploymentId/voice-session` — contract route `DeploymentVoiceSessionCreate`.
   */
  async deploymentVoiceSessionCreate(deploymentId: string, body?: T.DeploymentVoiceSessionCreateBody): Promise<T.DeploymentVoiceSessionCreateResponse> {
    return this.http.request<T.DeploymentVoiceSessionCreateResponse>("POST", `/deployments/${encodeURIComponent(deploymentId)}/voice-session`, this.with({ body }));
  }

  /**
   * `POST /public/v1/deployments/:deploymentId/avatar-session` — contract route `DeploymentAvatarSessionCreate`.
   */
  async deploymentAvatarSessionCreate(deploymentId: string): Promise<T.DeploymentAvatarSessionCreateResponse> {
    return this.http.request<T.DeploymentAvatarSessionCreateResponse>("POST", `/deployments/${encodeURIComponent(deploymentId)}/avatar-session`, this.with());
  }

  /**
   * `POST /public/v1/deployments/:deploymentId/avatar-session/:sessionId/end` — contract route `DeploymentAvatarSessionEnd`.
   */
  async deploymentAvatarSessionEnd(deploymentId: string, sessionId: string): Promise<T.DeploymentAvatarSessionEndResponse> {
    return this.http.request<T.DeploymentAvatarSessionEndResponse>("POST", `/deployments/${encodeURIComponent(deploymentId)}/avatar-session/${encodeURIComponent(sessionId)}/end`, this.with());
  }

  /**
   * `POST /public/v1/deployments/:deploymentId/chat-session` — contract route `DeploymentChatSessionCreate`.
   */
  async deploymentChatSessionCreate(deploymentId: string, body?: T.DeploymentChatSessionCreateBody): Promise<T.DeploymentChatSessionCreateResponse> {
    return this.http.request<T.DeploymentChatSessionCreateResponse>("POST", `/deployments/${encodeURIComponent(deploymentId)}/chat-session`, this.with({ body }));
  }

  /**
   * `POST /public/v1/deployments/:deploymentId/chat-session/anonymous` — contract route `DeploymentAnonymousChatSessionCreate`.
   */
  async deploymentAnonymousChatSessionCreate(deploymentId: string, body?: T.DeploymentAnonymousChatSessionCreateBody): Promise<T.DeploymentAnonymousChatSessionCreateResponse> {
    return this.http.request<T.DeploymentAnonymousChatSessionCreateResponse>("POST", `/deployments/${encodeURIComponent(deploymentId)}/chat-session/anonymous`, this.with({ body }));
  }

  /**
   * `POST /public/v1/deployments/:deploymentId/chat-session/refresh` — contract route `DeploymentChatSessionRefresh`.
   */
  async deploymentChatSessionRefresh(deploymentId: string): Promise<T.DeploymentChatSessionRefreshResponse> {
    return this.http.request<T.DeploymentChatSessionRefreshResponse>("POST", `/deployments/${encodeURIComponent(deploymentId)}/chat-session/refresh`, this.with());
  }

  /**
   * `GET /public/v1/deployments/:deploymentId/statistics` — contract route `DeploymentStatistics`.
   */
  async deploymentStatistics(deploymentId: string): Promise<T.DeploymentStatisticsResponse> {
    return this.http.request<T.DeploymentStatisticsResponse>("GET", `/deployments/${encodeURIComponent(deploymentId)}/statistics`, this.with());
  }

  /**
   * `GET /public/v1/deployments/:deploymentId/embed-config` — contract route `DeploymentGetEmbedConfig`.
   */
  async deploymentGetEmbedConfig(deploymentId: string): Promise<T.DeploymentGetEmbedConfigResponse> {
    return this.http.request<T.DeploymentGetEmbedConfigResponse>("GET", `/deployments/${encodeURIComponent(deploymentId)}/embed-config`, this.with());
  }

  /**
   * `PATCH /public/v1/deployments/:deploymentId/embed-config` — contract route `DeploymentUpdateEmbedConfig`.
   */
  async deploymentUpdateEmbedConfig(deploymentId: string, body?: T.DeploymentUpdateEmbedConfigBody): Promise<T.DeploymentUpdateEmbedConfigResponse> {
    return this.http.request<T.DeploymentUpdateEmbedConfigResponse>("PATCH", `/deployments/${encodeURIComponent(deploymentId)}/embed-config`, this.with({ body }));
  }

  /**
   * `GET /public/v1/deployments/:deploymentId/whatsapp-templates` — contract route `DeploymentWhatsappTemplateList`.
   */
  async deploymentWhatsappTemplateList(deploymentId: string): Promise<T.DeploymentWhatsappTemplateListResponse> {
    return this.http.request<T.DeploymentWhatsappTemplateListResponse>("GET", `/deployments/${encodeURIComponent(deploymentId)}/whatsapp-templates`, this.with());
  }

  /**
   * `POST /public/v1/deployments/:deploymentId/whatsapp-templates` — contract route `DeploymentWhatsappTemplateAttach`.
   */
  async deploymentWhatsappTemplateAttach(deploymentId: string, body: T.DeploymentWhatsappTemplateAttachBody): Promise<T.DeploymentWhatsappTemplateAttachResponse> {
    return this.http.request<T.DeploymentWhatsappTemplateAttachResponse>("POST", `/deployments/${encodeURIComponent(deploymentId)}/whatsapp-templates`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/deployments/:deploymentId/whatsapp-templates/settings` — contract route `DeploymentWhatsappTemplateSettingsUpdate`.
   */
  async deploymentWhatsappTemplateSettingsUpdate(deploymentId: string, body?: T.DeploymentWhatsappTemplateSettingsUpdateBody): Promise<T.DeploymentWhatsappTemplateSettingsUpdateResponse> {
    return this.http.request<T.DeploymentWhatsappTemplateSettingsUpdateResponse>("PATCH", `/deployments/${encodeURIComponent(deploymentId)}/whatsapp-templates/settings`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/deployments/:deploymentId/whatsapp-templates/:templateId` — contract route `DeploymentWhatsappTemplateUpdate`.
   */
  async deploymentWhatsappTemplateUpdate(deploymentId: string, templateId: string, body?: T.DeploymentWhatsappTemplateUpdateBody): Promise<T.DeploymentWhatsappTemplateUpdateResponse> {
    return this.http.request<T.DeploymentWhatsappTemplateUpdateResponse>("PATCH", `/deployments/${encodeURIComponent(deploymentId)}/whatsapp-templates/${encodeURIComponent(templateId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/deployments/:deploymentId/whatsapp-templates/:templateId` — contract route `DeploymentWhatsappTemplateDetach`.
   */
  async deploymentWhatsappTemplateDetach(deploymentId: string, templateId: string): Promise<T.DeploymentWhatsappTemplateDetachResponse> {
    return this.http.request<T.DeploymentWhatsappTemplateDetachResponse>("DELETE", `/deployments/${encodeURIComponent(deploymentId)}/whatsapp-templates/${encodeURIComponent(templateId)}`, this.with());
  }
}

/** Generated from `ZDocs` (`contract/docs.ts`). Mounted at `client.v1.docs`. */
export class V1Docs extends V1Resource {
  /**
   * `POST /public/v1/docs/search` — contract route `DocsSearch`.
   */
  async docsSearch(body: T.DocsSearchBody): Promise<T.DocsSearchResponse> {
    return this.http.request<T.DocsSearchResponse>("POST", "/docs/search", this.with({ body }));
  }
}

/** Generated from `ZDocumentTemplateFolders` (`contract/document-template-folders.ts`). Mounted at `client.v1.documentTemplateFolders`. */
export class V1DocumentTemplateFolders extends V1Resource {
  /**
   * `GET /public/v1/document-template-folders` — contract route `DocumentTemplateFolderList`.
   */
  async documentTemplateFolderList(): Promise<T.DocumentTemplateFolderListResponse> {
    return this.http.request<T.DocumentTemplateFolderListResponse>("GET", "/document-template-folders", this.with());
  }

  /**
   * `POST /public/v1/document-template-folders` — contract route `DocumentTemplateFolderCreate`.
   */
  async documentTemplateFolderCreate(body: T.DocumentTemplateFolderCreateBody): Promise<T.DocumentTemplateFolderCreateResponse> {
    return this.http.request<T.DocumentTemplateFolderCreateResponse>("POST", "/document-template-folders", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/document-template-folders/:folderId` — contract route `DocumentTemplateFolderUpdate`.
   */
  async documentTemplateFolderUpdate(folderId: string, body?: T.DocumentTemplateFolderUpdateBody): Promise<T.DocumentTemplateFolderUpdateResponse> {
    return this.http.request<T.DocumentTemplateFolderUpdateResponse>("PATCH", `/document-template-folders/${encodeURIComponent(folderId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/document-template-folders/:folderId` — contract route `DocumentTemplateFolderDelete`.
   */
  async documentTemplateFolderDelete(folderId: string): Promise<T.DocumentTemplateFolderDeleteResponse> {
    return this.http.request<T.DocumentTemplateFolderDeleteResponse>("DELETE", `/document-template-folders/${encodeURIComponent(folderId)}`, this.with());
  }

  /**
   * `POST /public/v1/document-template-folders/assign` — contract route `DocumentTemplateFolderAssign`.
   */
  async documentTemplateFolderAssign(body: T.DocumentTemplateFolderAssignBody): Promise<T.DocumentTemplateFolderAssignResponse> {
    return this.http.request<T.DocumentTemplateFolderAssignResponse>("POST", "/document-template-folders/assign", this.with({ body }));
  }

  /**
   * `POST /public/v1/document-template-folders/:folderId/icon` — contract route `DocumentTemplateFolderUpdateIcon`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async documentTemplateFolderUpdateIcon(folderId: string, file: Blob, fileName?: string): Promise<T.DocumentTemplateFolderUpdateIconResponse> {
    return this.http.request<T.DocumentTemplateFolderUpdateIconResponse>("POST", `/document-template-folders/${encodeURIComponent(folderId)}/icon`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `DELETE /public/v1/document-template-folders/:folderId/icon` — contract route `DocumentTemplateFolderRemoveIcon`.
   */
  async documentTemplateFolderRemoveIcon(folderId: string): Promise<T.DocumentTemplateFolderRemoveIconResponse> {
    return this.http.request<T.DocumentTemplateFolderRemoveIconResponse>("DELETE", `/document-template-folders/${encodeURIComponent(folderId)}/icon`, this.with());
  }
}

/** Generated from `ZDocuments` (`contract/documents.ts`). Mounted at `client.v1.documents`. */
export class V1Documents extends V1Resource {
  /**
   * `GET /public/v1/documents/:documentId` — contract route `DocumentGet`.
   */
  async documentGet(documentId: string): Promise<T.DocumentGetResponse> {
    return this.http.request<T.DocumentGetResponse>("GET", `/documents/${encodeURIComponent(documentId)}`, this.with());
  }

  /**
   * `POST /public/v1/documents/file` — contract route `DocumentUploadFile`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async documentUploadFile(file: Blob, fields?: T.DocumentUploadFileBody, fileName?: string): Promise<T.DocumentUploadFileResponse> {
    return this.http.request<T.DocumentUploadFileResponse>("POST", "/documents/file", this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], fields) }));
  }

  /**
   * `POST /public/v1/documents/text` — contract route `DocumentCreateText`.
   */
  async documentCreateText(body: T.DocumentCreateTextBody): Promise<T.DocumentCreateTextResponse> {
    return this.http.request<T.DocumentCreateTextResponse>("POST", "/documents/text", this.with({ body }));
  }

  /**
   * `POST /public/v1/documents/website` — contract route `DocumentAddWebsite`.
   */
  async documentAddWebsite(body: T.DocumentAddWebsiteBody): Promise<T.DocumentAddWebsiteResponse> {
    return this.http.request<T.DocumentAddWebsiteResponse>("POST", "/documents/website", this.with({ body }));
  }

  /**
   * `POST /public/v1/documents/google-sheet` — contract route `DocumentCreateGoogleSheet`.
   */
  async documentCreateGoogleSheet(body: T.DocumentCreateGoogleSheetBody): Promise<T.DocumentCreateGoogleSheetResponse> {
    return this.http.request<T.DocumentCreateGoogleSheetResponse>("POST", "/documents/google-sheet", this.with({ body }));
  }

  /**
   * `GET /public/v1/documents` — contract route `DocumentList`.
   */
  async documentList(params?: T.DocumentListParams): Promise<PageResponse<T.DocumentListItem>> {
    return this.http.requestPage<T.DocumentListItem>("GET", "/documents", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/documents/folder` — contract route `DocumentCreateFolder`.
   */
  async documentCreateFolder(body: T.DocumentCreateFolderBody): Promise<T.DocumentCreateFolderResponse> {
    return this.http.request<T.DocumentCreateFolderResponse>("POST", "/documents/folder", this.with({ body }));
  }

  /**
   * `GET /public/v1/documents/:documentId/download` — contract route `DocumentDownload`.
   */
  async documentDownload(documentId: string): Promise<T.DocumentDownloadResponse> {
    return this.http.request<T.DocumentDownloadResponse>("GET", `/documents/${encodeURIComponent(documentId)}/download`, this.with());
  }

  /**
   * `GET /public/v1/documents/:documentId/preview` — contract route `DocumentPreview`.
   */
  async documentPreview(documentId: string): Promise<T.DocumentPreviewResponse> {
    return this.http.request<T.DocumentPreviewResponse>("GET", `/documents/${encodeURIComponent(documentId)}/preview`, this.with());
  }

  /**
   * `GET /public/v1/documents/:documentId/children` — contract route `DocumentListChildren`.
   */
  async documentListChildren(documentId: string, params?: T.DocumentListChildrenParams): Promise<PageResponse<T.DocumentListChildrenItem>> {
    return this.http.requestPage<T.DocumentListChildrenItem>("GET", `/documents/${encodeURIComponent(documentId)}/children`, this.with({ query: toQuery(params) }));
  }

  /**
   * `PATCH /public/v1/documents/:documentId` — contract route `DocumentUpdate`.
   */
  async documentUpdate(documentId: string, body?: T.DocumentUpdateBody): Promise<T.DocumentUpdateResponse> {
    return this.http.request<T.DocumentUpdateResponse>("PATCH", `/documents/${encodeURIComponent(documentId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/documents/:documentId` — contract route `DocumentDelete`.
   */
  async documentDelete(documentId: string): Promise<T.DocumentDeleteResponse> {
    return this.http.request<T.DocumentDeleteResponse>("DELETE", `/documents/${encodeURIComponent(documentId)}`, this.with());
  }

  /**
   * `POST /public/v1/documents/:documentId/reprocess` — contract route `DocumentReprocess`.
   */
  async documentReprocess(documentId: string): Promise<T.DocumentReprocessResponse> {
    return this.http.request<T.DocumentReprocessResponse>("POST", `/documents/${encodeURIComponent(documentId)}/reprocess`, this.with());
  }
}

/** Generated from `ZEmulator` (`contract/emulator.ts`). Mounted at `client.v1.emulator`. */
export class V1Emulator extends V1Resource {
  /**
   * `POST /public/v1/emulator/:deploymentId/sessions` — contract route `EmulatorCreateSession`.
   */
  async emulatorCreateSession(deploymentId: string, body?: T.EmulatorCreateSessionBody): Promise<T.EmulatorCreateSessionResponse> {
    return this.http.request<T.EmulatorCreateSessionResponse>("POST", `/emulator/${encodeURIComponent(deploymentId)}/sessions`, this.with({ body }));
  }

  /**
   * `GET /public/v1/emulator/:deploymentId/sessions` — contract route `EmulatorListSessions`.
   */
  async emulatorListSessions(deploymentId: string): Promise<T.EmulatorListSessionsResponse> {
    return this.http.request<T.EmulatorListSessionsResponse>("GET", `/emulator/${encodeURIComponent(deploymentId)}/sessions`, this.with());
  }

  /**
   * `GET /public/v1/emulator/:deploymentId/sessions/:sessionId` — contract route `EmulatorGetSession`.
   */
  async emulatorGetSession(deploymentId: string, sessionId: string): Promise<T.EmulatorGetSessionResponse> {
    return this.http.request<T.EmulatorGetSessionResponse>("GET", `/emulator/${encodeURIComponent(deploymentId)}/sessions/${encodeURIComponent(sessionId)}`, this.with());
  }

  /**
   * `POST /public/v1/emulator/:deploymentId/sessions/:sessionId/messages` — contract route `EmulatorSendMessage`.
   */
  async emulatorSendMessage(deploymentId: string, sessionId: string, body: T.EmulatorSendMessageBody): Promise<T.EmulatorSendMessageResponse> {
    return this.http.request<T.EmulatorSendMessageResponse>("POST", `/emulator/${encodeURIComponent(deploymentId)}/sessions/${encodeURIComponent(sessionId)}/messages`, this.with({ body }));
  }

  /**
   * `POST /public/v1/emulator/:deploymentId/sessions/:sessionId/messages/stream` — contract route `EmulatorStreamMessage`.
   *
   * Returns the undecoded `Response` (text/event-stream); the caller owns its body.
   */
  async emulatorStreamMessage(deploymentId: string, sessionId: string, body: T.EmulatorStreamMessageBody): Promise<Response> {
    return this.http.openStream("POST", `/emulator/${encodeURIComponent(deploymentId)}/sessions/${encodeURIComponent(sessionId)}/messages/stream`, this.with({ body }), "text/event-stream");
  }

  /**
   * `DELETE /public/v1/emulator/:deploymentId/sessions/:sessionId` — contract route `EmulatorDeleteSession`.
   *
   * Resolves with no value: it returns 204 No Content — the handler writes no body at all.
   */
  async emulatorDeleteSession(deploymentId: string, sessionId: string): Promise<void> {
    await this.http.request<void>("DELETE", `/emulator/${encodeURIComponent(deploymentId)}/sessions/${encodeURIComponent(sessionId)}`, this.with());
  }

  /**
   * `POST /public/v1/emulator/scenarios` — contract route `EmulatorSaveScenario`.
   */
  async emulatorSaveScenario(body: T.EmulatorSaveScenarioBody): Promise<T.EmulatorSaveScenarioResponse> {
    return this.http.request<T.EmulatorSaveScenarioResponse>("POST", "/emulator/scenarios", this.with({ body }));
  }

  /**
   * `GET /public/v1/emulator/scenarios` — contract route `EmulatorListScenarios`.
   */
  async emulatorListScenarios(params?: T.EmulatorListScenariosParams): Promise<T.EmulatorListScenariosResponse> {
    return this.http.request<T.EmulatorListScenariosResponse>("GET", "/emulator/scenarios", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/emulator/scenarios/:scenarioId` — contract route `EmulatorGetScenario`.
   */
  async emulatorGetScenario(scenarioId: string): Promise<T.EmulatorGetScenarioResponse> {
    return this.http.request<T.EmulatorGetScenarioResponse>("GET", `/emulator/scenarios/${encodeURIComponent(scenarioId)}`, this.with());
  }

  /**
   * `POST /public/v1/emulator/scenarios/:scenarioId/replay` — contract route `EmulatorReplayScenario`.
   */
  async emulatorReplayScenario(scenarioId: string, body: T.EmulatorReplayScenarioBody): Promise<T.EmulatorReplayScenarioResponse> {
    return this.http.request<T.EmulatorReplayScenarioResponse>("POST", `/emulator/scenarios/${encodeURIComponent(scenarioId)}/replay`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/emulator/scenarios/:scenarioId` — contract route `EmulatorDeleteScenario`.
   *
   * Resolves with no value: it returns 204 No Content — the handler writes no body at all.
   */
  async emulatorDeleteScenario(scenarioId: string): Promise<void> {
    await this.http.request<void>("DELETE", `/emulator/scenarios/${encodeURIComponent(scenarioId)}`, this.with());
  }
}

/** Generated from `ZEvaluations` (`contract/evaluations.ts`). Mounted at `client.v1.evaluations`. */
export class V1Evaluations extends V1Resource {
  /**
   * `POST /public/v1/skills/tasks/:taskId/evaluations` — contract route `EvaluationCreate`.
   */
  async evaluationCreate(taskId: string, body: T.EvaluationCreateBody): Promise<T.EvaluationCreateResponse> {
    return this.http.request<T.EvaluationCreateResponse>("POST", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations`, this.with({ body }));
  }

  /**
   * `GET /public/v1/skills/tasks/:taskId/evaluations` — contract route `EvaluationList`.
   */
  async evaluationList(taskId: string, params?: T.EvaluationListParams): Promise<PageResponse<T.EvaluationListItem>> {
    return this.http.requestPage<T.EvaluationListItem>("GET", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/skills/tasks/:taskId/evaluations/:sessionId` — contract route `EvaluationGet`.
   */
  async evaluationGet(taskId: string, sessionId: string): Promise<T.EvaluationGetResponse> {
    return this.http.request<T.EvaluationGetResponse>("GET", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations/${encodeURIComponent(sessionId)}`, this.with());
  }

  /**
   * `DELETE /public/v1/skills/tasks/:taskId/evaluations/:sessionId` — contract route `EvaluationDelete`.
   */
  async evaluationDelete(taskId: string, sessionId: string): Promise<T.EvaluationDeleteResponse> {
    return this.http.request<T.EvaluationDeleteResponse>("DELETE", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations/${encodeURIComponent(sessionId)}`, this.with());
  }

  /**
   * `POST /public/v1/skills/tasks/:taskId/evaluations/:sessionId/dataset` — contract route `EvaluationDatasetUpload`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async evaluationDatasetUpload(taskId: string, sessionId: string, file: Blob, fileName?: string): Promise<T.EvaluationDatasetUploadResponse> {
    return this.http.request<T.EvaluationDatasetUploadResponse>("POST", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations/${encodeURIComponent(sessionId)}/dataset`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `GET /public/v1/skills/tasks/:taskId/evaluations/:sessionId/dataset` — contract route `EvaluationDatasetRows`.
   */
  async evaluationDatasetRows(taskId: string, sessionId: string, params?: T.EvaluationDatasetRowsParams): Promise<PageResponse<T.EvaluationDatasetRowsItem>> {
    return this.http.requestPage<T.EvaluationDatasetRowsItem>("GET", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations/${encodeURIComponent(sessionId)}/dataset`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/skills/tasks/:taskId/evaluations/:sessionId/dataset/rows` — contract route `EvaluationDatasetAddRow`.
   */
  async evaluationDatasetAddRow(taskId: string, sessionId: string, body: T.EvaluationDatasetAddRowBody): Promise<T.EvaluationDatasetAddRowResponse> {
    return this.http.request<T.EvaluationDatasetAddRowResponse>("POST", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations/${encodeURIComponent(sessionId)}/dataset/rows`, this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/tasks/:taskId/evaluations/:sessionId/execute` — contract route `EvaluationExecute`.
   */
  async evaluationExecute(taskId: string, sessionId: string): Promise<T.EvaluationExecuteResponse> {
    return this.http.request<T.EvaluationExecuteResponse>("POST", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations/${encodeURIComponent(sessionId)}/execute`, this.with());
  }

  /**
   * `POST /public/v1/skills/tasks/:taskId/evaluations/:sessionId/judge` — contract route `EvaluationJudge`.
   */
  async evaluationJudge(taskId: string, sessionId: string, body?: T.EvaluationJudgeBody): Promise<T.EvaluationJudgeResponse> {
    return this.http.request<T.EvaluationJudgeResponse>("POST", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations/${encodeURIComponent(sessionId)}/judge`, this.with({ body }));
  }

  /**
   * `GET /public/v1/skills/tasks/:taskId/evaluations/:sessionId/results` — contract route `EvaluationResults`.
   */
  async evaluationResults(taskId: string, sessionId: string, params?: T.EvaluationResultsParams): Promise<PageResponse<T.EvaluationResultsItem>> {
    return this.http.requestPage<T.EvaluationResultsItem>("GET", `/skills/tasks/${encodeURIComponent(taskId)}/evaluations/${encodeURIComponent(sessionId)}/results`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/skills/evaluations/formats` — contract route `EvaluationFormats`.
   */
  async evaluationFormats(): Promise<T.EvaluationFormatsResponse> {
    return this.http.request<T.EvaluationFormatsResponse>("GET", "/skills/evaluations/formats", this.with());
  }

  /**
   * `GET /public/v1/skills/evaluations/judges` — contract route `EvaluationJudges`.
   */
  async evaluationJudges(): Promise<T.EvaluationJudgesResponse> {
    return this.http.request<T.EvaluationJudgesResponse>("GET", "/skills/evaluations/judges", this.with());
  }
}

/** Generated from `ZExecutionGuardSettings` (`contract/execution-guard.ts`). Mounted at `client.v1.executionGuard`. */
export class V1ExecutionGuard extends V1Resource {
  /**
   * `GET /public/v1/execution-guard/settings` — contract route `ExecutionGuardGet`.
   */
  async executionGuardGet(): Promise<T.ExecutionGuardGetResponse> {
    return this.http.request<T.ExecutionGuardGetResponse>("GET", "/execution-guard/settings", this.with());
  }

  /**
   * `PATCH /public/v1/execution-guard/settings` — contract route `ExecutionGuardUpdate`.
   */
  async executionGuardUpdate(body: T.ExecutionGuardUpdateBody): Promise<T.ExecutionGuardUpdateResponse> {
    return this.http.request<T.ExecutionGuardUpdateResponse>("PATCH", "/execution-guard/settings", this.with({ body }));
  }
}

/** Generated from `ZExternalTools` (`contract/external-tools.ts`). Mounted at `client.v1.externalTools`. */
export class V1ExternalTools extends V1Resource {
  /**
   * `GET /public/v1/skills/external-tools` — contract route `SkillsListExternalTools`.
   */
  async skillsListExternalTools(params?: T.SkillsListExternalToolsParams): Promise<T.SkillsListExternalToolsResponse> {
    return this.http.request<T.SkillsListExternalToolsResponse>("GET", "/skills/external-tools", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/skills/external-tools/:externalToolId/usage` — contract route `SkillsExternalToolUsage`.
   */
  async skillsExternalToolUsage(externalToolId: string): Promise<T.SkillsExternalToolUsageResponse> {
    return this.http.request<T.SkillsExternalToolUsageResponse>("GET", `/skills/external-tools/${encodeURIComponent(externalToolId)}/usage`, this.with());
  }

  /**
   * `GET /public/v1/skills/external-tools/:externalToolId` — contract route `SkillsGetExternalTool`.
   */
  async skillsGetExternalTool(externalToolId: string): Promise<T.SkillsGetExternalToolResponse> {
    return this.http.request<T.SkillsGetExternalToolResponse>("GET", `/skills/external-tools/${encodeURIComponent(externalToolId)}`, this.with());
  }

  /**
   * `POST /public/v1/skills/external-tools` — contract route `SkillsCreateExternalTool`.
   */
  async skillsCreateExternalTool(body: T.SkillsCreateExternalToolBody): Promise<T.SkillsCreateExternalToolResponse> {
    return this.http.request<T.SkillsCreateExternalToolResponse>("POST", "/skills/external-tools", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/skills/external-tools/:externalToolId` — contract route `SkillsUpdateExternalTool`.
   */
  async skillsUpdateExternalTool(externalToolId: string, body?: T.SkillsUpdateExternalToolBody, params?: T.SkillsUpdateExternalToolParams): Promise<T.SkillsUpdateExternalToolResponse> {
    return this.http.request<T.SkillsUpdateExternalToolResponse>("PATCH", `/skills/external-tools/${encodeURIComponent(externalToolId)}`, this.with({ body, query: toQuery(params) }));
  }

  /**
   * `DELETE /public/v1/skills/external-tools/:externalToolId` — contract route `SkillsDeleteExternalTool`.
   */
  async skillsDeleteExternalTool(externalToolId: string, params?: T.SkillsDeleteExternalToolParams): Promise<T.SkillsDeleteExternalToolResponse> {
    return this.http.request<T.SkillsDeleteExternalToolResponse>("DELETE", `/skills/external-tools/${encodeURIComponent(externalToolId)}`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/skills/external-tools/:externalToolId/test` — contract route `SkillsTestExternalTool`.
   *
   * Waits up to `LONG_RUNNING_TIMEOUT_MS`: a round trip to somebody else's API.
   */
  async skillsTestExternalTool(externalToolId: string, body: T.SkillsTestExternalToolBody): Promise<T.SkillsTestExternalToolResponse> {
    return this.http.request<T.SkillsTestExternalToolResponse>("POST", `/skills/external-tools/${encodeURIComponent(externalToolId)}/test`, this.withLongDeadline({ body }));
  }
}

/** Generated from `ZPlatformFeatureFlags` (`contract/feature-flags.ts`). Mounted at `client.v1.featureFlags`. */
export class V1FeatureFlags extends V1Resource {
  /**
   * `GET /public/v1/feature-flags` — contract route `FeatureFlagsRead`.
   */
  async featureFlagsRead(): Promise<T.FeatureFlagsReadResponse> {
    return this.http.request<T.FeatureFlagsReadResponse>("GET", "/feature-flags", this.with());
  }
}

/** Generated from `ZGoldenConversations` (`contract/golden-conversations.ts`). Mounted at `client.v1.goldenConversations`. */
export class V1GoldenConversations extends V1Resource {
  /**
   * `POST /public/v1/prompt-eval/golden-conversations` — contract route `GoldenConversationCreate`.
   */
  async goldenConversationCreate(body: T.GoldenConversationCreateBody): Promise<T.GoldenConversationCreateResponse> {
    return this.http.request<T.GoldenConversationCreateResponse>("POST", "/prompt-eval/golden-conversations", this.with({ body }));
  }

  /**
   * `GET /public/v1/prompt-eval/golden-conversations` — contract route `GoldenConversationList`.
   */
  async goldenConversationList(params?: T.GoldenConversationListParams): Promise<T.GoldenConversationListResponse> {
    return this.http.request<T.GoldenConversationListResponse>("GET", "/prompt-eval/golden-conversations", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/prompt-eval/golden-conversations/:conversationId` — contract route `GoldenConversationGet`.
   */
  async goldenConversationGet(conversationId: string): Promise<T.GoldenConversationGetResponse> {
    return this.http.request<T.GoldenConversationGetResponse>("GET", `/prompt-eval/golden-conversations/${encodeURIComponent(conversationId)}`, this.with());
  }

  /**
   * `DELETE /public/v1/prompt-eval/golden-conversations/:conversationId` — contract route `GoldenConversationDelete`.
   */
  async goldenConversationDelete(conversationId: string): Promise<T.GoldenConversationDeleteResponse> {
    return this.http.request<T.GoldenConversationDeleteResponse>("DELETE", `/prompt-eval/golden-conversations/${encodeURIComponent(conversationId)}`, this.with());
  }

  /**
   * `POST /public/v1/prompt-eval/golden-conversations/:conversationId/turns/user` — contract route `GoldenConversationAddUserTurn`.
   */
  async goldenConversationAddUserTurn(conversationId: string, body: T.GoldenConversationAddUserTurnBody): Promise<T.GoldenConversationAddUserTurnResponse> {
    return this.http.request<T.GoldenConversationAddUserTurnResponse>("POST", `/prompt-eval/golden-conversations/${encodeURIComponent(conversationId)}/turns/user`, this.with({ body }));
  }

  /**
   * `POST /public/v1/prompt-eval/golden-conversations/:conversationId/generate` — contract route `GoldenConversationGenerate`.
   *
   * Waits up to `LONG_RUNNING_TIMEOUT_MS`: replays the conversation and runs the agent for a candidate reply.
   */
  async goldenConversationGenerate(conversationId: string): Promise<T.GoldenConversationGenerateResponse> {
    return this.http.request<T.GoldenConversationGenerateResponse>("POST", `/prompt-eval/golden-conversations/${encodeURIComponent(conversationId)}/generate`, this.withLongDeadline());
  }

  /**
   * `POST /public/v1/prompt-eval/golden-conversations/:conversationId/accept` — contract route `GoldenConversationAccept`.
   */
  async goldenConversationAccept(conversationId: string, body?: T.GoldenConversationAcceptBody): Promise<T.GoldenConversationAcceptResponse> {
    return this.http.request<T.GoldenConversationAcceptResponse>("POST", `/prompt-eval/golden-conversations/${encodeURIComponent(conversationId)}/accept`, this.with({ body }));
  }

  /**
   * `PUT /public/v1/prompt-eval/golden-conversations/:conversationId/turns/:index/content` — contract route `GoldenConversationSetTurnContent`.
   */
  async goldenConversationSetTurnContent(conversationId: string, index: number, body: T.GoldenConversationSetTurnContentBody): Promise<T.GoldenConversationSetTurnContentResponse> {
    return this.http.request<T.GoldenConversationSetTurnContentResponse>("PUT", `/prompt-eval/golden-conversations/${encodeURIComponent(conversationId)}/turns/${encodeURIComponent(String(index))}/content`, this.with({ body }));
  }

  /**
   * `PUT /public/v1/prompt-eval/golden-conversations/:conversationId/turns/:index/checkpoint` — contract route `GoldenConversationSetCheckpoint`.
   */
  async goldenConversationSetCheckpoint(conversationId: string, index: number, body: T.GoldenConversationSetCheckpointBody): Promise<T.GoldenConversationSetCheckpointResponse> {
    return this.http.request<T.GoldenConversationSetCheckpointResponse>("PUT", `/prompt-eval/golden-conversations/${encodeURIComponent(conversationId)}/turns/${encodeURIComponent(String(index))}/checkpoint`, this.with({ body }));
  }

  /**
   * `POST /public/v1/prompt-eval/golden-conversations/:conversationId/ready` — contract route `GoldenConversationReady`.
   */
  async goldenConversationReady(conversationId: string): Promise<T.GoldenConversationReadyResponse> {
    return this.http.request<T.GoldenConversationReadyResponse>("POST", `/prompt-eval/golden-conversations/${encodeURIComponent(conversationId)}/ready`, this.with());
  }
}

/** Generated from `ZHtmlMessageTemplates` (`contract/html-message-templates.ts`). Mounted at `client.v1.htmlMessageTemplates`. */
export class V1HtmlMessageTemplates extends V1Resource {
  /**
   * `GET /public/v1/html-message-templates` — contract route `HtmlMessageTemplateList`.
   */
  async htmlMessageTemplateList(params?: T.HtmlMessageTemplateListParams): Promise<T.HtmlMessageTemplateListResponse> {
    return this.http.request<T.HtmlMessageTemplateListResponse>("GET", "/html-message-templates", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/html-message-templates/:templateId` — contract route `HtmlMessageTemplateGet`.
   */
  async htmlMessageTemplateGet(templateId: string): Promise<T.HtmlMessageTemplateGetResponse> {
    return this.http.request<T.HtmlMessageTemplateGetResponse>("GET", `/html-message-templates/${encodeURIComponent(templateId)}`, this.with());
  }

  /**
   * `POST /public/v1/html-message-templates` — contract route `HtmlMessageTemplateCreate`.
   */
  async htmlMessageTemplateCreate(body: T.HtmlMessageTemplateCreateBody): Promise<T.HtmlMessageTemplateCreateResponse> {
    return this.http.request<T.HtmlMessageTemplateCreateResponse>("POST", "/html-message-templates", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/html-message-templates/:templateId` — contract route `HtmlMessageTemplateUpdate`.
   */
  async htmlMessageTemplateUpdate(templateId: string, body?: T.HtmlMessageTemplateUpdateBody): Promise<T.HtmlMessageTemplateUpdateResponse> {
    return this.http.request<T.HtmlMessageTemplateUpdateResponse>("PATCH", `/html-message-templates/${encodeURIComponent(templateId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/html-message-templates/:templateId` — contract route `HtmlMessageTemplateDelete`.
   */
  async htmlMessageTemplateDelete(templateId: string): Promise<T.HtmlMessageTemplateDeleteResponse> {
    return this.http.request<T.HtmlMessageTemplateDeleteResponse>("DELETE", `/html-message-templates/${encodeURIComponent(templateId)}`, this.with());
  }

  /**
   * `POST /public/v1/html-message-templates/:templateId/render` — contract route `HtmlMessageTemplateRender`.
   */
  async htmlMessageTemplateRender(templateId: string, body?: T.HtmlMessageTemplateRenderBody): Promise<T.HtmlMessageTemplateRenderResponse> {
    return this.http.request<T.HtmlMessageTemplateRenderResponse>("POST", `/html-message-templates/${encodeURIComponent(templateId)}/render`, this.with({ body }));
  }

  /**
   * `POST /public/v1/html-message-templates/:templateId/fill` — contract route `HtmlMessageTemplateFill`.
   */
  async htmlMessageTemplateFill(templateId: string, body: T.HtmlMessageTemplateFillBody): Promise<T.HtmlMessageTemplateFillResponse> {
    return this.http.request<T.HtmlMessageTemplateFillResponse>("POST", `/html-message-templates/${encodeURIComponent(templateId)}/fill`, this.with({ body }));
  }
}

/** Generated from `ZOrgIssues` (`contract/issues.ts`). Mounted at `client.v1.issues`. */
export class V1Issues extends V1Resource {
  /**
   * `GET /public/v1/issues` — contract route `IssueList`.
   */
  async issueList(params?: T.IssueListParams): Promise<T.IssueListResponse> {
    return this.http.request<T.IssueListResponse>("GET", "/issues", this.with({ query: toQuery(params) }));
  }
}

/** Generated from `ZKnownIssues` (`contract/known-issues.ts`). Mounted at `client.v1.knownIssues`. */
export class V1KnownIssues extends V1Resource {
  /**
   * `GET /public/v1/known-issues` — contract route `KnownIssuesForRoute`.
   */
  async knownIssuesForRoute(params: T.KnownIssuesForRouteParams): Promise<T.KnownIssuesForRouteResponse> {
    return this.http.request<T.KnownIssuesForRouteResponse>("GET", "/known-issues", this.with({ query: toQuery(params) }));
  }
}

/** Generated from `ZMcpServers` (`contract/mcp-servers.ts`). Mounted at `client.v1.mcpServers`. */
export class V1McpServers extends V1Resource {
  /**
   * `GET /public/v1/mcp-servers` — contract route `McpServerList`.
   */
  async mcpServerList(): Promise<T.McpServerListResponse> {
    return this.http.request<T.McpServerListResponse>("GET", "/mcp-servers", this.with());
  }

  /**
   * `GET /public/v1/mcp-servers/:serverId` — contract route `McpServerGet`.
   */
  async mcpServerGet(serverId: string): Promise<T.McpServerGetResponse> {
    return this.http.request<T.McpServerGetResponse>("GET", `/mcp-servers/${encodeURIComponent(serverId)}`, this.with());
  }

  /**
   * `POST /public/v1/mcp-servers/:serverId/tools/call` — contract route `McpServerToolCall`.
   */
  async mcpServerToolCall(serverId: string, body: T.McpServerToolCallBody): Promise<T.McpServerToolCallResponse> {
    return this.http.request<T.McpServerToolCallResponse>("POST", `/mcp-servers/${encodeURIComponent(serverId)}/tools/call`, this.with({ body }));
  }

  /**
   * `POST /public/v1/mcp-servers/:serverId/sync` — contract route `McpServerSync`.
   */
  async mcpServerSync(serverId: string): Promise<T.McpServerSyncResponse> {
    return this.http.request<T.McpServerSyncResponse>("POST", `/mcp-servers/${encodeURIComponent(serverId)}/sync`, this.with());
  }
}

/** Generated from `ZMcp` (`contract/mcp.ts`). Mounted at `client.v1.mcp`. */
export class V1Mcp extends V1Resource {
  /**
   * `POST /public/v1/mcp` — contract route `McpRpc`.
   */
  async mcpRpc(body: T.McpRpcBody): Promise<T.McpRpcResponse> {
    return this.http.request<T.McpRpcResponse>("POST", "/mcp", this.with({ body }));
  }
}

/** Generated from `ZMe` (`contract/me.ts`). Mounted at `client.v1.me`. */
export class V1Me extends V1Resource {
  /**
   * `GET /public/v1/me` — contract route `MeGet`.
   */
  async meGet(): Promise<T.MeGetResponse> {
    return this.http.request<T.MeGetResponse>("GET", "/me", this.with());
  }

  /**
   * `GET /public/v1/me/organizations` — contract route `MeListOrganizations`.
   */
  async meListOrganizations(): Promise<T.MeListOrganizationsResponse> {
    return this.http.request<T.MeListOrganizationsResponse>("GET", "/me/organizations", this.with());
  }

  /**
   * `GET /public/v1/me/notification-preferences` — contract route `MeNotificationPreferencesGet`.
   */
  async meNotificationPreferencesGet(): Promise<T.MeNotificationPreferencesGetResponse> {
    return this.http.request<T.MeNotificationPreferencesGetResponse>("GET", "/me/notification-preferences", this.with());
  }

  /**
   * `PUT /public/v1/me/notification-preferences` — contract route `MeNotificationPreferencesUpdate`.
   */
  async meNotificationPreferencesUpdate(body: T.MeNotificationPreferencesUpdateBody): Promise<T.MeNotificationPreferencesUpdateResponse> {
    return this.http.request<T.MeNotificationPreferencesUpdateResponse>("PUT", "/me/notification-preferences", this.with({ body }));
  }
}

/** Generated from `ZModels` (`contract/models.ts`). Mounted at `client.v1.models`. */
export class V1Models extends V1Resource {
  /**
   * `GET /public/v1/models` — contract route `ModelList`.
   */
  async modelList(): Promise<T.ModelListResponse> {
    return this.http.request<T.ModelListResponse>("GET", "/models", this.with());
  }

  /**
   * `GET /public/v1/models/catalog` — contract route `CatalogModelList`.
   */
  async catalogModelList(params?: T.CatalogModelListParams): Promise<T.CatalogModelListResponse> {
    return this.http.request<T.CatalogModelListResponse>("GET", "/models/catalog", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/models/catalog/:modelId` — contract route `CatalogModelGet`.
   */
  async catalogModelGet(modelId: string): Promise<T.CatalogModelGetResponse> {
    return this.http.request<T.CatalogModelGetResponse>("GET", `/models/catalog/${encodeURIComponent(modelId)}`, this.with());
  }

  /**
   * `GET /public/v1/models/gpt-live-delegation` — contract route `GptLiveDelegationModelList`.
   */
  async gptLiveDelegationModelList(): Promise<T.GptLiveDelegationModelListResponse> {
    return this.http.request<T.GptLiveDelegationModelListResponse>("GET", "/models/gpt-live-delegation", this.with());
  }
}

/** Generated from `ZPermissions` (`contract/permissions.ts`). Mounted at `client.v1.permissions`. */
export class V1Permissions extends V1Resource {
  /**
   * `GET /public/v1/permissions/:resourceType/:resourceId/access` — contract route `PermissionsListResourceAccess`.
   */
  async permissionsListResourceAccess(resourceType: "agent" | "workflow" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "track", resourceId: string): Promise<T.PermissionsListResourceAccessResponse> {
    return this.http.request<T.PermissionsListResourceAccessResponse>("GET", `/permissions/${encodeURIComponent(String(resourceType))}/${encodeURIComponent(resourceId)}/access`, this.with());
  }

  /**
   * `PATCH /public/v1/permissions/:resourceType/:resourceId/access` — contract route `PermissionsUpdateRelation`.
   */
  async permissionsUpdateRelation(resourceType: "agent" | "workflow" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "track", resourceId: string, body: T.PermissionsUpdateRelationBody): Promise<T.PermissionsUpdateRelationResponse> {
    return this.http.request<T.PermissionsUpdateRelationResponse>("PATCH", `/permissions/${encodeURIComponent(String(resourceType))}/${encodeURIComponent(resourceId)}/access`, this.with({ body }));
  }

  /**
   * `GET /public/v1/permissions/accessible/:resourceType` — contract route `PermissionsListAccessible`.
   */
  async permissionsListAccessible(resourceType: "agent" | "workflow" | "credential" | "access_card" | "template" | "document" | "deployment" | "feature" | "vibe_app" | "track"): Promise<T.PermissionsListAccessibleResponse> {
    return this.http.request<T.PermissionsListAccessibleResponse>("GET", `/permissions/accessible/${encodeURIComponent(String(resourceType))}`, this.with());
  }

  /**
   * `POST /public/v1/permissions/check` — contract route `PermissionsCheck`.
   */
  async permissionsCheck(body: T.PermissionsCheckBody): Promise<T.PermissionsCheckResponse> {
    return this.http.request<T.PermissionsCheckResponse>("POST", "/permissions/check", this.with({ body }));
  }

  /**
   * `POST /public/v1/permissions/grant` — contract route `PermissionsGrant`.
   */
  async permissionsGrant(body: T.PermissionsGrantBody): Promise<T.PermissionsGrantResponse> {
    return this.http.request<T.PermissionsGrantResponse>("POST", "/permissions/grant", this.with({ body }));
  }

  /**
   * `POST /public/v1/permissions/revoke` — contract route `PermissionsRevoke`.
   */
  async permissionsRevoke(body: T.PermissionsRevokeBody): Promise<T.PermissionsRevokeResponse> {
    return this.http.request<T.PermissionsRevokeResponse>("POST", "/permissions/revoke", this.with({ body }));
  }

  /**
   * `POST /public/v1/permissions/revoke-impact` — contract route `PermissionsRevokeImpact`.
   */
  async permissionsRevokeImpact(body: T.PermissionsRevokeImpactBody): Promise<T.PermissionsRevokeImpactResponse> {
    return this.http.request<T.PermissionsRevokeImpactResponse>("POST", "/permissions/revoke-impact", this.with({ body }));
  }

  /**
   * `GET /public/v1/permissions/org-settings` — contract route `PermissionsGetOrgSettings`.
   */
  async permissionsGetOrgSettings(): Promise<T.PermissionsGetOrgSettingsResponse> {
    return this.http.request<T.PermissionsGetOrgSettingsResponse>("GET", "/permissions/org-settings", this.with());
  }

  /**
   * `PATCH /public/v1/permissions/org-settings` — contract route `PermissionsUpdateOrgSettings`.
   */
  async permissionsUpdateOrgSettings(body: T.PermissionsUpdateOrgSettingsBody): Promise<T.PermissionsUpdateOrgSettingsResponse> {
    return this.http.request<T.PermissionsUpdateOrgSettingsResponse>("PATCH", "/permissions/org-settings", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/permissions/org-settings/resource-type` — contract route `PermissionsUpdateResourceTypeVisibility`.
   */
  async permissionsUpdateResourceTypeVisibility(body: T.PermissionsUpdateResourceTypeVisibilityBody): Promise<T.PermissionsUpdateResourceTypeVisibilityResponse> {
    return this.http.request<T.PermissionsUpdateResourceTypeVisibilityResponse>("PATCH", "/permissions/org-settings/resource-type", this.with({ body }));
  }
}

/** Generated from `ZPhoneNumbers` (`contract/phone-numbers.ts`). Mounted at `client.v1.phoneNumbers`. */
export class V1PhoneNumbers extends V1Resource {
  /**
   * `GET /public/v1/phone-numbers/available` — contract route `PhoneNumberSearchAvailable`.
   */
  async phoneNumberSearchAvailable(params: T.PhoneNumberSearchAvailableParams): Promise<T.PhoneNumberSearchAvailableResponse> {
    return this.http.request<T.PhoneNumberSearchAvailableResponse>("GET", "/phone-numbers/available", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/phone-numbers/buy` — contract route `PhoneNumberBuy`.
   */
  async phoneNumberBuy(body: T.PhoneNumberBuyBody): Promise<T.PhoneNumberBuyResponse> {
    return this.http.request<T.PhoneNumberBuyResponse>("POST", "/phone-numbers/buy", this.with({ body }));
  }

  /**
   * `GET /public/v1/phone-numbers` — contract route `PhoneNumberList`.
   */
  async phoneNumberList(params?: T.PhoneNumberListParams): Promise<PageResponse<T.PhoneNumberListItem>> {
    return this.http.requestPage<T.PhoneNumberListItem>("GET", "/phone-numbers", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/phone-numbers/:phoneNumberId` — contract route `PhoneNumberGet`.
   */
  async phoneNumberGet(phoneNumberId: string): Promise<T.PhoneNumberGetResponse> {
    return this.http.request<T.PhoneNumberGetResponse>("GET", `/phone-numbers/${encodeURIComponent(phoneNumberId)}`, this.with());
  }

  /**
   * `DELETE /public/v1/phone-numbers/:phoneNumberId` — contract route `PhoneNumberRelease`.
   */
  async phoneNumberRelease(phoneNumberId: string): Promise<T.PhoneNumberReleaseResponse> {
    return this.http.request<T.PhoneNumberReleaseResponse>("DELETE", `/phone-numbers/${encodeURIComponent(phoneNumberId)}`, this.with());
  }
}

/** Generated from `ZPromptAssistant` (`contract/prompt-assistant.ts`). Mounted at `client.v1.promptAssistant`. */
export class V1PromptAssistant extends V1Resource {
  /**
   * `POST /public/v1/prompt-assistant/chat` — contract route `PromptAssistantChat`.
   *
   * Waits up to `LONG_RUNNING_TIMEOUT_MS`: the assistant runs its own model calls before it replies.
   */
  async promptAssistantChat(body: T.PromptAssistantChatBody): Promise<T.PromptAssistantChatResponse> {
    return this.http.request<T.PromptAssistantChatResponse>("POST", "/prompt-assistant/chat", this.withLongDeadline({ body }));
  }

  /**
   * `GET /public/v1/prompt-assistant/threads` — contract route `PromptAssistantListThreads`.
   */
  async promptAssistantListThreads(params?: T.PromptAssistantListThreadsParams): Promise<PageResponse<T.PromptAssistantListThreadsItem>> {
    return this.http.requestPage<T.PromptAssistantListThreadsItem>("GET", "/prompt-assistant/threads", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/prompt-assistant/threads/:threadId` — contract route `PromptAssistantGetThread`.
   */
  async promptAssistantGetThread(threadId: string): Promise<T.PromptAssistantGetThreadResponse> {
    return this.http.request<T.PromptAssistantGetThreadResponse>("GET", `/prompt-assistant/threads/${encodeURIComponent(threadId)}`, this.with());
  }

  /**
   * `GET /public/v1/prompt-assistant/threads/:threadId/wait` — contract route `PromptAssistantWaitForThread`.
   */
  async promptAssistantWaitForThread(threadId: string, params?: T.PromptAssistantWaitForThreadParams): Promise<T.PromptAssistantWaitForThreadResponse> {
    return this.http.request<T.PromptAssistantWaitForThreadResponse>("GET", `/prompt-assistant/threads/${encodeURIComponent(threadId)}/wait`, this.with({ query: toQuery(params) }));
  }

  /**
   * `DELETE /public/v1/prompt-assistant/threads/:threadId` — contract route `PromptAssistantDeleteThread`.
   */
  async promptAssistantDeleteThread(threadId: string): Promise<T.PromptAssistantDeleteThreadResponse> {
    return this.http.request<T.PromptAssistantDeleteThreadResponse>("DELETE", `/prompt-assistant/threads/${encodeURIComponent(threadId)}`, this.with());
  }
}

/** Generated from `ZPromptEvalRuns` (`contract/prompt-eval-runs.ts`). Mounted at `client.v1.promptEvalRuns`. */
export class V1PromptEvalRuns extends V1Resource {
  /**
   * `POST /public/v1/prompt-eval/runs` — contract route `PromptEvalRunCreate`.
   */
  async promptEvalRunCreate(body: T.PromptEvalRunCreateBody): Promise<T.PromptEvalRunCreateResponse> {
    return this.http.request<T.PromptEvalRunCreateResponse>("POST", "/prompt-eval/runs", this.with({ body }));
  }

  /**
   * `POST /public/v1/prompt-eval/runs/preview` — contract route `PromptEvalRunPreview`.
   */
  async promptEvalRunPreview(body: T.PromptEvalRunPreviewBody): Promise<T.PromptEvalRunPreviewResponse> {
    return this.http.request<T.PromptEvalRunPreviewResponse>("POST", "/prompt-eval/runs/preview", this.with({ body }));
  }

  /**
   * `GET /public/v1/prompt-eval/runs` — contract route `PromptEvalRunList`.
   */
  async promptEvalRunList(params?: T.PromptEvalRunListParams): Promise<T.PromptEvalRunListResponse> {
    return this.http.request<T.PromptEvalRunListResponse>("GET", "/prompt-eval/runs", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/prompt-eval/runs/:runId` — contract route `PromptEvalRunGet`.
   */
  async promptEvalRunGet(runId: string): Promise<T.PromptEvalRunGetResponse> {
    return this.http.request<T.PromptEvalRunGetResponse>("GET", `/prompt-eval/runs/${encodeURIComponent(runId)}`, this.with());
  }

  /**
   * `POST /public/v1/prompt-eval/runs/:runId/abort` — contract route `PromptEvalRunAbort`.
   */
  async promptEvalRunAbort(runId: string): Promise<T.PromptEvalRunAbortResponse> {
    return this.http.request<T.PromptEvalRunAbortResponse>("POST", `/prompt-eval/runs/${encodeURIComponent(runId)}/abort`, this.with());
  }

  /**
   * `GET /public/v1/prompt-eval/runs/:runId/results` — contract route `PromptEvalRunResults`.
   */
  async promptEvalRunResults(runId: string): Promise<T.PromptEvalRunResultsResponse> {
    return this.http.request<T.PromptEvalRunResultsResponse>("GET", `/prompt-eval/runs/${encodeURIComponent(runId)}/results`, this.with());
  }

  /**
   * `GET /public/v1/prompt-eval/runs/:runId/cases/:caseId` — contract route `PromptEvalRunCaseGet`.
   */
  async promptEvalRunCaseGet(runId: string, caseId: string): Promise<T.PromptEvalRunCaseGetResponse> {
    return this.http.request<T.PromptEvalRunCaseGetResponse>("GET", `/prompt-eval/runs/${encodeURIComponent(runId)}/cases/${encodeURIComponent(caseId)}`, this.with());
  }
}

/** Generated from `ZPromptVariants` (`contract/prompt-variants.ts`). Mounted at `client.v1.promptVariants`. */
export class V1PromptVariants extends V1Resource {
  /**
   * `GET /public/v1/agents/:agentId/prompt-variants` — contract route `PromptVariantList`.
   */
  async promptVariantList(agentId: string, params?: T.PromptVariantListParams): Promise<T.PromptVariantListResponse> {
    return this.http.request<T.PromptVariantListResponse>("GET", `/agents/${encodeURIComponent(agentId)}/prompt-variants`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/agents/:agentId/prompt-variants` — contract route `PromptVariantCreate`.
   */
  async promptVariantCreate(agentId: string, body: T.PromptVariantCreateBody): Promise<T.PromptVariantCreateResponse> {
    return this.http.request<T.PromptVariantCreateResponse>("POST", `/agents/${encodeURIComponent(agentId)}/prompt-variants`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/agents/:agentId/prompt-variants/:variantRef` — contract route `PromptVariantRename`.
   */
  async promptVariantRename(agentId: string, variantRef: string, body: T.PromptVariantRenameBody): Promise<T.PromptVariantRenameResponse> {
    return this.http.request<T.PromptVariantRenameResponse>("PATCH", `/agents/${encodeURIComponent(agentId)}/prompt-variants/${encodeURIComponent(variantRef)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/agents/:agentId/prompt-variants/:variantRef` — contract route `PromptVariantArchive`.
   */
  async promptVariantArchive(agentId: string, variantRef: string): Promise<T.PromptVariantArchiveResponse> {
    return this.http.request<T.PromptVariantArchiveResponse>("DELETE", `/agents/${encodeURIComponent(agentId)}/prompt-variants/${encodeURIComponent(variantRef)}`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/prompt-variants/:variantRef/fork` — contract route `PromptVariantFork`.
   */
  async promptVariantFork(agentId: string, variantRef: string, body: T.PromptVariantForkBody): Promise<T.PromptVariantForkResponse> {
    return this.http.request<T.PromptVariantForkResponse>("POST", `/agents/${encodeURIComponent(agentId)}/prompt-variants/${encodeURIComponent(variantRef)}/fork`, this.with({ body }));
  }

  /**
   * `POST /public/v1/agents/:agentId/prompt-variants/:variantRef/promote` — contract route `PromptVariantPromote`.
   */
  async promptVariantPromote(agentId: string, variantRef: string, body?: T.PromptVariantPromoteBody): Promise<T.PromptVariantPromoteResponse> {
    return this.http.request<T.PromptVariantPromoteResponse>("POST", `/agents/${encodeURIComponent(agentId)}/prompt-variants/${encodeURIComponent(variantRef)}/promote`, this.with({ body }));
  }

  /**
   * `POST /public/v1/agents/:agentId/prompt-variants/:variantRef/versions` — contract route `PromptVariantSaveVersion`.
   */
  async promptVariantSaveVersion(agentId: string, variantRef: string, body?: T.PromptVariantSaveVersionBody): Promise<T.PromptVariantSaveVersionResponse> {
    return this.http.request<T.PromptVariantSaveVersionResponse>("POST", `/agents/${encodeURIComponent(agentId)}/prompt-variants/${encodeURIComponent(variantRef)}/versions`, this.with({ body }));
  }

  /**
   * `GET /public/v1/agents/:agentId/prompt-variants/:variantRef/versions` — contract route `PromptVariantVersionList`.
   */
  async promptVariantVersionList(agentId: string, variantRef: string): Promise<T.PromptVariantVersionListResponse> {
    return this.http.request<T.PromptVariantVersionListResponse>("GET", `/agents/${encodeURIComponent(agentId)}/prompt-variants/${encodeURIComponent(variantRef)}/versions`, this.with());
  }

  /**
   * `GET /public/v1/agents/:agentId/prompt-graph` — contract route `PromptGraph`.
   */
  async promptGraph(agentId: string): Promise<T.PromptGraphResponse> {
    return this.http.request<T.PromptGraphResponse>("GET", `/agents/${encodeURIComponent(agentId)}/prompt-graph`, this.with());
  }

  /**
   * `GET /public/v1/agents/:agentId/prompt-compare` — contract route `PromptCompare`.
   */
  async promptCompare(agentId: string, params: T.PromptCompareParams): Promise<T.PromptCompareResponse> {
    return this.http.request<T.PromptCompareResponse>("GET", `/agents/${encodeURIComponent(agentId)}/prompt-compare`, this.with({ query: toQuery(params) }));
  }
}

/** Generated from `ZRoles` (`contract/roles.ts`). Mounted at `client.v1.roles`. */
export class V1Roles extends V1Resource {
  /**
   * `GET /public/v1/roles` — contract route `RolesList`.
   */
  async rolesList(): Promise<T.RolesListResponse> {
    return this.http.request<T.RolesListResponse>("GET", "/roles", this.with());
  }

  /**
   * `GET /public/v1/roles/:roleId` — contract route `RolesGet`.
   */
  async rolesGet(roleId: string): Promise<T.RolesGetResponse> {
    return this.http.request<T.RolesGetResponse>("GET", `/roles/${encodeURIComponent(roleId)}`, this.with());
  }

  /**
   * `GET /public/v1/roles/:roleId/resources` — contract route `RolesListResources`.
   */
  async rolesListResources(roleId: string): Promise<T.RolesListResourcesResponse> {
    return this.http.request<T.RolesListResourcesResponse>("GET", `/roles/${encodeURIComponent(roleId)}/resources`, this.with());
  }

  /**
   * `GET /public/v1/roles/:roleId/members` — contract route `RolesListMembers`.
   */
  async rolesListMembers(roleId: string): Promise<T.RolesListMembersResponse> {
    return this.http.request<T.RolesListMembersResponse>("GET", `/roles/${encodeURIComponent(roleId)}/members`, this.with());
  }

  /**
   * `GET /public/v1/roles/:roleId/permission-sets` — contract route `RolesListPermissionSets`.
   */
  async rolesListPermissionSets(roleId: string): Promise<T.RolesListPermissionSetsResponse> {
    return this.http.request<T.RolesListPermissionSetsResponse>("GET", `/roles/${encodeURIComponent(roleId)}/permission-sets`, this.with());
  }

  /**
   * `GET /public/v1/roles/:roleId/collection-grants` — contract route `RolesListCollectionGrants`.
   */
  async rolesListCollectionGrants(roleId: string): Promise<T.RolesListCollectionGrantsResponse> {
    return this.http.request<T.RolesListCollectionGrantsResponse>("GET", `/roles/${encodeURIComponent(roleId)}/collection-grants`, this.with());
  }

  /**
   * `GET /public/v1/roles/:roleId/workspace-grants` — contract route `RolesListWorkspaceGrants`.
   */
  async rolesListWorkspaceGrants(roleId: string): Promise<T.RolesListWorkspaceGrantsResponse> {
    return this.http.request<T.RolesListWorkspaceGrantsResponse>("GET", `/roles/${encodeURIComponent(roleId)}/workspace-grants`, this.with());
  }

  /**
   * `GET /public/v1/roles/:roleId/access-requests` — contract route `RolesListAccessRequests`.
   */
  async rolesListAccessRequests(roleId: string, params?: T.RolesListAccessRequestsParams): Promise<T.RolesListAccessRequestsResponse> {
    return this.http.request<T.RolesListAccessRequestsResponse>("GET", `/roles/${encodeURIComponent(roleId)}/access-requests`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/roles/:roleId/coverage` — contract route `RolesGetCoverage`.
   */
  async rolesGetCoverage(roleId: string): Promise<T.RolesGetCoverageResponse> {
    return this.http.request<T.RolesGetCoverageResponse>("GET", `/roles/${encodeURIComponent(roleId)}/coverage`, this.with());
  }

  /**
   * `GET /public/v1/role-job-types` — contract route `RoleJobTypesList`.
   */
  async roleJobTypesList(): Promise<T.RoleJobTypesListResponse> {
    return this.http.request<T.RoleJobTypesListResponse>("GET", "/role-job-types", this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/collection-grants` — contract route `RolesCreateCollectionGrant`.
   */
  async rolesCreateCollectionGrant(roleId: string, body: T.RolesCreateCollectionGrantBody): Promise<T.RolesCreateCollectionGrantResponse> {
    return this.http.request<T.RolesCreateCollectionGrantResponse>("POST", `/roles/${encodeURIComponent(roleId)}/collection-grants`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/roles/:roleId/collection-grants/:grantId` — contract route `RolesDeleteCollectionGrant`.
   */
  async rolesDeleteCollectionGrant(roleId: string, grantId: string): Promise<T.RolesDeleteCollectionGrantResponse> {
    return this.http.request<T.RolesDeleteCollectionGrantResponse>("DELETE", `/roles/${encodeURIComponent(roleId)}/collection-grants/${encodeURIComponent(grantId)}`, this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/workspace-grants` — contract route `RolesCreateWorkspaceGrant`.
   */
  async rolesCreateWorkspaceGrant(roleId: string, body: T.RolesCreateWorkspaceGrantBody): Promise<T.RolesCreateWorkspaceGrantResponse> {
    return this.http.request<T.RolesCreateWorkspaceGrantResponse>("POST", `/roles/${encodeURIComponent(roleId)}/workspace-grants`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/roles/:roleId/workspace-grants/:grantId` — contract route `RolesDeleteWorkspaceGrant`.
   */
  async rolesDeleteWorkspaceGrant(roleId: string, grantId: string): Promise<T.RolesDeleteWorkspaceGrantResponse> {
    return this.http.request<T.RolesDeleteWorkspaceGrantResponse>("DELETE", `/roles/${encodeURIComponent(roleId)}/workspace-grants/${encodeURIComponent(grantId)}`, this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/permission-sets` — contract route `RolesCreatePermissionSet`.
   */
  async rolesCreatePermissionSet(roleId: string, body: T.RolesCreatePermissionSetBody): Promise<T.RolesCreatePermissionSetResponse> {
    return this.http.request<T.RolesCreatePermissionSetResponse>("POST", `/roles/${encodeURIComponent(roleId)}/permission-sets`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/roles/:roleId/permission-sets/:permissionSetId` — contract route `RolesUpdatePermissionSet`.
   */
  async rolesUpdatePermissionSet(roleId: string, permissionSetId: string, body?: T.RolesUpdatePermissionSetBody): Promise<T.RolesUpdatePermissionSetResponse> {
    return this.http.request<T.RolesUpdatePermissionSetResponse>("PATCH", `/roles/${encodeURIComponent(roleId)}/permission-sets/${encodeURIComponent(permissionSetId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/roles/:roleId/permission-sets/:permissionSetId` — contract route `RolesDeletePermissionSet`.
   */
  async rolesDeletePermissionSet(roleId: string, permissionSetId: string): Promise<T.RolesDeletePermissionSetResponse> {
    return this.http.request<T.RolesDeletePermissionSetResponse>("DELETE", `/roles/${encodeURIComponent(roleId)}/permission-sets/${encodeURIComponent(permissionSetId)}`, this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/access-requests` — contract route `RoleAccessRequestsCreate`.
   */
  async roleAccessRequestsCreate(roleId: string, body: T.RoleAccessRequestsCreateBody): Promise<T.RoleAccessRequestsCreateResponse> {
    return this.http.request<T.RoleAccessRequestsCreateResponse>("POST", `/roles/${encodeURIComponent(roleId)}/access-requests`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/roles/:roleId/access-requests/:requestId` — contract route `RoleAccessRequestsReview`.
   */
  async roleAccessRequestsReview(roleId: string, requestId: string, body: T.RoleAccessRequestsReviewBody): Promise<T.RoleAccessRequestsReviewResponse> {
    return this.http.request<T.RoleAccessRequestsReviewResponse>("PATCH", `/roles/${encodeURIComponent(roleId)}/access-requests/${encodeURIComponent(requestId)}`, this.with({ body }));
  }

  /**
   * `GET /public/v1/role-creation-requests` — contract route `RoleCreationRequestsList`.
   */
  async roleCreationRequestsList(params?: T.RoleCreationRequestsListParams): Promise<T.RoleCreationRequestsListResponse> {
    return this.http.request<T.RoleCreationRequestsListResponse>("GET", "/role-creation-requests", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/role-creation-requests/:requestId` — contract route `RoleCreationRequestsGet`.
   */
  async roleCreationRequestsGet(requestId: string): Promise<T.RoleCreationRequestsGetResponse> {
    return this.http.request<T.RoleCreationRequestsGetResponse>("GET", `/role-creation-requests/${encodeURIComponent(requestId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/role-creation-requests/:requestId` — contract route `RoleCreationRequestsReview`.
   */
  async roleCreationRequestsReview(requestId: string, body: T.RoleCreationRequestsReviewBody): Promise<T.RoleCreationRequestsReviewResponse> {
    return this.http.request<T.RoleCreationRequestsReviewResponse>("PATCH", `/role-creation-requests/${encodeURIComponent(requestId)}`, this.with({ body }));
  }

  /**
   * `GET /public/v1/role-deletion-requests` — contract route `RoleDeletionRequestsList`.
   */
  async roleDeletionRequestsList(params?: T.RoleDeletionRequestsListParams): Promise<T.RoleDeletionRequestsListResponse> {
    return this.http.request<T.RoleDeletionRequestsListResponse>("GET", "/role-deletion-requests", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/role-deletion-requests/:requestId` — contract route `RoleDeletionRequestsGet`.
   */
  async roleDeletionRequestsGet(requestId: string): Promise<T.RoleDeletionRequestsGetResponse> {
    return this.http.request<T.RoleDeletionRequestsGetResponse>("GET", `/role-deletion-requests/${encodeURIComponent(requestId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/role-deletion-requests/:requestId` — contract route `RoleDeletionRequestsReview`.
   */
  async roleDeletionRequestsReview(requestId: string, body: T.RoleDeletionRequestsReviewBody): Promise<T.RoleDeletionRequestsReviewResponse> {
    return this.http.request<T.RoleDeletionRequestsReviewResponse>("PATCH", `/role-deletion-requests/${encodeURIComponent(requestId)}`, this.with({ body }));
  }

  /**
   * `GET /public/v1/role-management-settings` — contract route `RoleManagementSettingsGet`.
   */
  async roleManagementSettingsGet(): Promise<T.RoleManagementSettingsGetResponse> {
    return this.http.request<T.RoleManagementSettingsGetResponse>("GET", "/role-management-settings", this.with());
  }

  /**
   * `POST /public/v1/role-job-types` — contract route `RoleJobTypesCreate`.
   */
  async roleJobTypesCreate(body: T.RoleJobTypesCreateBody): Promise<T.RoleJobTypesCreateResponse> {
    return this.http.request<T.RoleJobTypesCreateResponse>("POST", "/role-job-types", this.with({ body }));
  }

  /**
   * `PUT /public/v1/role-job-types/:jobTypeId` — contract route `RoleJobTypesUpdate`.
   */
  async roleJobTypesUpdate(jobTypeId: string, body: T.RoleJobTypesUpdateBody): Promise<T.RoleJobTypesUpdateResponse> {
    return this.http.request<T.RoleJobTypesUpdateResponse>("PUT", `/role-job-types/${encodeURIComponent(jobTypeId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/role-job-types/:jobTypeId` — contract route `RoleJobTypesDelete`.
   */
  async roleJobTypesDelete(jobTypeId: string): Promise<T.RoleJobTypesDeleteResponse> {
    return this.http.request<T.RoleJobTypesDeleteResponse>("DELETE", `/role-job-types/${encodeURIComponent(jobTypeId)}`, this.with());
  }

  /**
   * `GET /public/v1/role-automation-settings` — contract route `RoleAutomationSettingsGet`.
   */
  async roleAutomationSettingsGet(): Promise<T.RoleAutomationSettingsGetResponse> {
    return this.http.request<T.RoleAutomationSettingsGetResponse>("GET", "/role-automation-settings", this.with());
  }

  /**
   * `PUT /public/v1/role-automation-settings` — contract route `RoleAutomationSettingsUpsert`.
   */
  async roleAutomationSettingsUpsert(body: T.RoleAutomationSettingsUpsertBody): Promise<T.RoleAutomationSettingsUpsertResponse> {
    return this.http.request<T.RoleAutomationSettingsUpsertResponse>("PUT", "/role-automation-settings", this.with({ body }));
  }

  /**
   * `GET /public/v1/roles/:roleId/scope-lines` — contract route `RolesListScopeLines`.
   */
  async rolesListScopeLines(roleId: string): Promise<T.RolesListScopeLinesResponse> {
    return this.http.request<T.RolesListScopeLinesResponse>("GET", `/roles/${encodeURIComponent(roleId)}/scope-lines`, this.with());
  }

  /**
   * `PUT /public/v1/roles/:roleId/scope-lines` — contract route `RolesReplaceScopeLines`.
   */
  async rolesReplaceScopeLines(roleId: string, body: T.RolesReplaceScopeLinesBody): Promise<T.RolesReplaceScopeLinesResponse> {
    return this.http.request<T.RolesReplaceScopeLinesResponse>("PUT", `/roles/${encodeURIComponent(roleId)}/scope-lines`, this.with({ body }));
  }

  /**
   * `GET /public/v1/roles/:roleId/variables` — contract route `RolesListVariables`.
   */
  async rolesListVariables(roleId: string): Promise<T.RolesListVariablesResponse> {
    return this.http.request<T.RolesListVariablesResponse>("GET", `/roles/${encodeURIComponent(roleId)}/variables`, this.with());
  }

  /**
   * `PUT /public/v1/roles/:roleId/variables` — contract route `RolesReplaceVariables`.
   */
  async rolesReplaceVariables(roleId: string, body: T.RolesReplaceVariablesBody): Promise<T.RolesReplaceVariablesResponse> {
    return this.http.request<T.RolesReplaceVariablesResponse>("PUT", `/roles/${encodeURIComponent(roleId)}/variables`, this.with({ body }));
  }

  /**
   * `GET /public/v1/roles/:roleId/working-year` — contract route `RolesGetWorkingYear`.
   */
  async rolesGetWorkingYear(roleId: string): Promise<T.RolesGetWorkingYearResponse> {
    return this.http.request<T.RolesGetWorkingYearResponse>("GET", `/roles/${encodeURIComponent(roleId)}/working-year`, this.with());
  }

  /**
   * `PUT /public/v1/roles/:roleId/working-year` — contract route `RolesUpsertWorkingYear`.
   */
  async rolesUpsertWorkingYear(roleId: string, body: T.RolesUpsertWorkingYearBody): Promise<T.RolesUpsertWorkingYearResponse> {
    return this.http.request<T.RolesUpsertWorkingYearResponse>("PUT", `/roles/${encodeURIComponent(roleId)}/working-year`, this.with({ body }));
  }

  /**
   * `GET /public/v1/roles/:roleId/system-policy` — contract route `RolesGetSystemPolicy`.
   */
  async rolesGetSystemPolicy(roleId: string): Promise<T.RolesGetSystemPolicyResponse> {
    return this.http.request<T.RolesGetSystemPolicyResponse>("GET", `/roles/${encodeURIComponent(roleId)}/system-policy`, this.with());
  }

  /**
   * `PUT /public/v1/roles/:roleId/system-policy` — contract route `RolesUpsertSystemPolicy`.
   */
  async rolesUpsertSystemPolicy(roleId: string, body: T.RolesUpsertSystemPolicyBody): Promise<T.RolesUpsertSystemPolicyResponse> {
    return this.http.request<T.RolesUpsertSystemPolicyResponse>("PUT", `/roles/${encodeURIComponent(roleId)}/system-policy`, this.with({ body }));
  }

  /**
   * `PUT /public/v1/roles/:roleId/systems/:roleResourceId/lifecycle` — contract route `RolesTransitionSystemLifecycle`.
   */
  async rolesTransitionSystemLifecycle(roleId: string, roleResourceId: string, body: T.RolesTransitionSystemLifecycleBody): Promise<T.RolesTransitionSystemLifecycleResponse> {
    return this.http.request<T.RolesTransitionSystemLifecycleResponse>("PUT", `/roles/${encodeURIComponent(roleId)}/systems/${encodeURIComponent(roleResourceId)}/lifecycle`, this.with({ body }));
  }

  /**
   * `GET /public/v1/roles/:roleId/responsibilities` — contract route `RolesListResponsibilities`.
   */
  async rolesListResponsibilities(roleId: string): Promise<T.RolesListResponsibilitiesResponse> {
    return this.http.request<T.RolesListResponsibilitiesResponse>("GET", `/roles/${encodeURIComponent(roleId)}/responsibilities`, this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/responsibilities` — contract route `RolesAddResponsibility`.
   */
  async rolesAddResponsibility(roleId: string, body: T.RolesAddResponsibilityBody): Promise<T.RolesAddResponsibilityResponse> {
    return this.http.request<T.RolesAddResponsibilityResponse>("POST", `/roles/${encodeURIComponent(roleId)}/responsibilities`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/roles/:roleId/responsibilities/:responsibilityId` — contract route `RolesRemoveResponsibility`.
   */
  async rolesRemoveResponsibility(roleId: string, responsibilityId: string): Promise<T.RolesRemoveResponsibilityResponse> {
    return this.http.request<T.RolesRemoveResponsibilityResponse>("DELETE", `/roles/${encodeURIComponent(roleId)}/responsibilities/${encodeURIComponent(responsibilityId)}`, this.with());
  }

  /**
   * `GET /public/v1/roles/:roleId/tasks` — contract route `RolesListTasks`.
   */
  async rolesListTasks(roleId: string): Promise<T.RolesListTasksResponse> {
    return this.http.request<T.RolesListTasksResponse>("GET", `/roles/${encodeURIComponent(roleId)}/tasks`, this.with());
  }

  /**
   * `PUT /public/v1/roles/:roleId/tasks` — contract route `RolesReplaceTasks`.
   */
  async rolesReplaceTasks(roleId: string, body: T.RolesReplaceTasksBody): Promise<T.RolesReplaceTasksResponse> {
    return this.http.request<T.RolesReplaceTasksResponse>("PUT", `/roles/${encodeURIComponent(roleId)}/tasks`, this.with({ body }));
  }

  /**
   * `GET /public/v1/roles/:roleId/tasks/:taskId/duties` — contract route `RolesListTaskDuties`.
   */
  async rolesListTaskDuties(roleId: string, taskId: string): Promise<T.RolesListTaskDutiesResponse> {
    return this.http.request<T.RolesListTaskDutiesResponse>("GET", `/roles/${encodeURIComponent(roleId)}/tasks/${encodeURIComponent(taskId)}/duties`, this.with());
  }

  /**
   * `PUT /public/v1/roles/:roleId/tasks/:taskId/duties` — contract route `RolesReplaceTaskDuties`.
   */
  async rolesReplaceTaskDuties(roleId: string, taskId: string, body: T.RolesReplaceTaskDutiesBody): Promise<T.RolesReplaceTaskDutiesResponse> {
    return this.http.request<T.RolesReplaceTaskDutiesResponse>("PUT", `/roles/${encodeURIComponent(roleId)}/tasks/${encodeURIComponent(taskId)}/duties`, this.with({ body }));
  }

  /**
   * `POST /public/v1/roles` — contract route `RolesCreate`.
   */
  async rolesCreate(body: T.RolesCreateBody): Promise<T.RolesCreateResponse> {
    return this.http.request<T.RolesCreateResponse>("POST", "/roles", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/roles/:roleId` — contract route `RolesUpdate`.
   */
  async rolesUpdate(roleId: string, body: T.RolesUpdateBody): Promise<T.RolesUpdateResponse> {
    return this.http.request<T.RolesUpdateResponse>("PATCH", `/roles/${encodeURIComponent(roleId)}`, this.with({ body }));
  }

  /**
   * `POST /public/v1/roles/:roleId/pause` — contract route `RolesPause`.
   */
  async rolesPause(roleId: string): Promise<T.RolesPauseResponse> {
    return this.http.request<T.RolesPauseResponse>("POST", `/roles/${encodeURIComponent(roleId)}/pause`, this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/resume` — contract route `RolesResume`.
   */
  async rolesResume(roleId: string): Promise<T.RolesResumeResponse> {
    return this.http.request<T.RolesResumeResponse>("POST", `/roles/${encodeURIComponent(roleId)}/resume`, this.with());
  }

  /**
   * `DELETE /public/v1/roles/:roleId` — contract route `RolesDelete`.
   */
  async rolesDelete(roleId: string): Promise<T.RolesDeleteResponse> {
    return this.http.request<T.RolesDeleteResponse>("DELETE", `/roles/${encodeURIComponent(roleId)}`, this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/resources` — contract route `RolesAttachResource`.
   */
  async rolesAttachResource(roleId: string, body: T.RolesAttachResourceBody): Promise<T.RolesAttachResourceResponse> {
    return this.http.request<T.RolesAttachResourceResponse>("POST", `/roles/${encodeURIComponent(roleId)}/resources`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/role-resources/:resourceType/:resourceId` — contract route `RolesDetachResource`.
   */
  async rolesDetachResource(resourceType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template", resourceId: string): Promise<T.RolesDetachResourceResponse> {
    return this.http.request<T.RolesDetachResourceResponse>("DELETE", `/role-resources/${encodeURIComponent(String(resourceType))}/${encodeURIComponent(resourceId)}`, this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/members` — contract route `RolesUpsertMember`.
   */
  async rolesUpsertMember(roleId: string, body: T.RolesUpsertMemberBody): Promise<T.RolesUpsertMemberResponse> {
    return this.http.request<T.RolesUpsertMemberResponse>("POST", `/roles/${encodeURIComponent(roleId)}/members`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/roles/:roleId/members/:userId` — contract route `RolesRemoveMember`.
   */
  async rolesRemoveMember(roleId: string, userId: string): Promise<T.RolesRemoveMemberResponse> {
    return this.http.request<T.RolesRemoveMemberResponse>("DELETE", `/roles/${encodeURIComponent(roleId)}/members/${encodeURIComponent(userId)}`, this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/permission-sets/:permissionSetId/members` — contract route `RolesAddPermissionSetMember`.
   */
  async rolesAddPermissionSetMember(roleId: string, permissionSetId: string, body: T.RolesAddPermissionSetMemberBody): Promise<T.RolesAddPermissionSetMemberResponse> {
    return this.http.request<T.RolesAddPermissionSetMemberResponse>("POST", `/roles/${encodeURIComponent(roleId)}/permission-sets/${encodeURIComponent(permissionSetId)}/members`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/roles/:roleId/permission-sets/:permissionSetId/members/:userId` — contract route `RolesRemovePermissionSetMember`.
   */
  async rolesRemovePermissionSetMember(roleId: string, permissionSetId: string, userId: string): Promise<T.RolesRemovePermissionSetMemberResponse> {
    return this.http.request<T.RolesRemovePermissionSetMemberResponse>("DELETE", `/roles/${encodeURIComponent(roleId)}/permission-sets/${encodeURIComponent(permissionSetId)}/members/${encodeURIComponent(userId)}`, this.with());
  }

  /**
   * `GET /public/v1/roles/:roleId/boards` — contract route `RolesListBoards`.
   */
  async rolesListBoards(roleId: string): Promise<T.RolesListBoardsResponse> {
    return this.http.request<T.RolesListBoardsResponse>("GET", `/roles/${encodeURIComponent(roleId)}/boards`, this.with());
  }

  /**
   * `POST /public/v1/roles/:roleId/boards` — contract route `RolesCreateBoard`.
   */
  async rolesCreateBoard(roleId: string, body: T.RolesCreateBoardBody): Promise<T.RolesCreateBoardResponse> {
    return this.http.request<T.RolesCreateBoardResponse>("POST", `/roles/${encodeURIComponent(roleId)}/boards`, this.with({ body }));
  }

  /**
   * `PUT /public/v1/roles/:roleId/boards` — contract route `RolesReorderBoards`.
   */
  async rolesReorderBoards(roleId: string, body: T.RolesReorderBoardsBody): Promise<T.RolesReorderBoardsResponse> {
    return this.http.request<T.RolesReorderBoardsResponse>("PUT", `/roles/${encodeURIComponent(roleId)}/boards`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/roles/:roleId/boards/:boardId` — contract route `RolesUpdateBoard`.
   */
  async rolesUpdateBoard(roleId: string, boardId: string, body?: T.RolesUpdateBoardBody): Promise<T.RolesUpdateBoardResponse> {
    return this.http.request<T.RolesUpdateBoardResponse>("PATCH", `/roles/${encodeURIComponent(roleId)}/boards/${encodeURIComponent(boardId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/roles/:roleId/boards/:boardId` — contract route `RolesDeleteBoard`.
   */
  async rolesDeleteBoard(roleId: string, boardId: string): Promise<T.RolesDeleteBoardResponse> {
    return this.http.request<T.RolesDeleteBoardResponse>("DELETE", `/roles/${encodeURIComponent(roleId)}/boards/${encodeURIComponent(boardId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/roles/:roleId/cards/:cardType/:cardId` — contract route `RolesMoveBoardCard`.
   */
  async rolesMoveBoardCard(roleId: string, cardType: "agent" | "workflow" | "deployment" | "ai_task" | "document_template" | "collection" | "workspace" | "external_tool", cardId: string, body: T.RolesMoveBoardCardBody): Promise<T.RolesMoveBoardCardResponse> {
    return this.http.request<T.RolesMoveBoardCardResponse>("PATCH", `/roles/${encodeURIComponent(roleId)}/cards/${encodeURIComponent(String(cardType))}/${encodeURIComponent(cardId)}`, this.with({ body }));
  }
}

/** Generated from `ZScores` (`contract/scores.ts`). Mounted at `client.v1.scores`. */
export class V1Scores extends V1Resource {
  /**
   * `POST /public/v1/scores` — contract route `ScoreRecord`.
   */
  async scoreRecord(body: T.ScoreRecordBody): Promise<T.ScoreRecordResponse> {
    return this.http.request<T.ScoreRecordResponse>("POST", "/scores", this.with({ body }));
  }

  /**
   * `GET /public/v1/scores` — contract route `ScoreList`.
   */
  async scoreList(params: T.ScoreListParams): Promise<T.ScoreListResponse> {
    return this.http.request<T.ScoreListResponse>("GET", "/scores", this.with({ query: toQuery(params) }));
  }
}

/** Generated from `ZSkillFolders` (`contract/skill-folders.ts`). Mounted at `client.v1.skillFolders`. */
export class V1SkillFolders extends V1Resource {
  /**
   * `GET /public/v1/skill-folders` — contract route `SkillFolderList`.
   */
  async skillFolderList(): Promise<T.SkillFolderListResponse> {
    return this.http.request<T.SkillFolderListResponse>("GET", "/skill-folders", this.with());
  }

  /**
   * `POST /public/v1/skill-folders` — contract route `SkillFolderCreate`.
   */
  async skillFolderCreate(body: T.SkillFolderCreateBody): Promise<T.SkillFolderCreateResponse> {
    return this.http.request<T.SkillFolderCreateResponse>("POST", "/skill-folders", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/skill-folders/:folderId` — contract route `SkillFolderUpdate`.
   */
  async skillFolderUpdate(folderId: string, body?: T.SkillFolderUpdateBody): Promise<T.SkillFolderUpdateResponse> {
    return this.http.request<T.SkillFolderUpdateResponse>("PATCH", `/skill-folders/${encodeURIComponent(folderId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/skill-folders/:folderId` — contract route `SkillFolderDelete`.
   */
  async skillFolderDelete(folderId: string): Promise<T.SkillFolderDeleteResponse> {
    return this.http.request<T.SkillFolderDeleteResponse>("DELETE", `/skill-folders/${encodeURIComponent(folderId)}`, this.with());
  }

  /**
   * `POST /public/v1/skill-folders/assign` — contract route `SkillFolderAssign`.
   */
  async skillFolderAssign(body: T.SkillFolderAssignBody): Promise<T.SkillFolderAssignResponse> {
    return this.http.request<T.SkillFolderAssignResponse>("POST", "/skill-folders/assign", this.with({ body }));
  }

  /**
   * `POST /public/v1/skill-folders/:folderId/icon` — contract route `SkillFolderUpdateIcon`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async skillFolderUpdateIcon(folderId: string, file: Blob, fileName?: string): Promise<T.SkillFolderUpdateIconResponse> {
    return this.http.request<T.SkillFolderUpdateIconResponse>("POST", `/skill-folders/${encodeURIComponent(folderId)}/icon`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `DELETE /public/v1/skill-folders/:folderId/icon` — contract route `SkillFolderRemoveIcon`.
   */
  async skillFolderRemoveIcon(folderId: string): Promise<T.SkillFolderRemoveIconResponse> {
    return this.http.request<T.SkillFolderRemoveIconResponse>("DELETE", `/skill-folders/${encodeURIComponent(folderId)}/icon`, this.with());
  }
}

/** Generated from `ZSkills` (`contract/skills.ts`). Mounted at `client.v1.skills`. */
export class V1Skills extends V1Resource {
  /**
   * `GET /public/v1/skills/workflows` — contract route `SkillsListWorkflows`.
   */
  async skillsListWorkflows(params?: T.SkillsListWorkflowsParams): Promise<T.SkillsListWorkflowsResponse> {
    return this.http.request<T.SkillsListWorkflowsResponse>("GET", "/skills/workflows", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/skills/workflows/:workflowId` — contract route `SkillsGetWorkflow`.
   */
  async skillsGetWorkflow(workflowId: string): Promise<T.SkillsGetWorkflowResponse> {
    return this.http.request<T.SkillsGetWorkflowResponse>("GET", `/skills/workflows/${encodeURIComponent(workflowId)}`, this.with());
  }

  /**
   * `GET /public/v1/skills/tasks` — contract route `SkillsListTasks`.
   */
  async skillsListTasks(params?: T.SkillsListTasksParams): Promise<T.SkillsListTasksResponse> {
    return this.http.request<T.SkillsListTasksResponse>("GET", "/skills/tasks", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/skills/tasks/:taskId` — contract route `SkillsGetTask`.
   */
  async skillsGetTask(taskId: string): Promise<T.SkillsGetTaskResponse> {
    return this.http.request<T.SkillsGetTaskResponse>("GET", `/skills/tasks/${encodeURIComponent(taskId)}`, this.with());
  }

  /**
   * `GET /public/v1/skills/tasks/:taskId/usage` — contract route `SkillsTaskUsage`.
   */
  async skillsTaskUsage(taskId: string): Promise<T.SkillsTaskUsageResponse> {
    return this.http.request<T.SkillsTaskUsageResponse>("GET", `/skills/tasks/${encodeURIComponent(taskId)}/usage`, this.with());
  }

  /**
   * `GET /public/v1/skills/tasks/:taskId/collections` — contract route `SkillsListTaskCollections`.
   */
  async skillsListTaskCollections(taskId: string): Promise<T.SkillsListTaskCollectionsResponse> {
    return this.http.request<T.SkillsListTaskCollectionsResponse>("GET", `/skills/tasks/${encodeURIComponent(taskId)}/collections`, this.with());
  }

  /**
   * `POST /public/v1/skills/tasks/:taskId/collections` — contract route `SkillsAttachTaskCollections`.
   */
  async skillsAttachTaskCollections(taskId: string, body: T.SkillsAttachTaskCollectionsBody): Promise<T.SkillsAttachTaskCollectionsResponse> {
    return this.http.request<T.SkillsAttachTaskCollectionsResponse>("POST", `/skills/tasks/${encodeURIComponent(taskId)}/collections`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/skills/tasks/:taskId/collections` — contract route `SkillsDetachTaskCollections`.
   */
  async skillsDetachTaskCollections(taskId: string, body: T.SkillsDetachTaskCollectionsBody): Promise<T.SkillsDetachTaskCollectionsResponse> {
    return this.http.request<T.SkillsDetachTaskCollectionsResponse>("DELETE", `/skills/tasks/${encodeURIComponent(taskId)}/collections`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/skills/tasks/:taskId` — contract route `SkillsDeleteTask`.
   */
  async skillsDeleteTask(taskId: string): Promise<T.SkillsDeleteTaskResponse> {
    return this.http.request<T.SkillsDeleteTaskResponse>("DELETE", `/skills/tasks/${encodeURIComponent(taskId)}`, this.with());
  }

  /**
   * `GET /public/v1/skills/collections` — contract route `SkillsListCollections`.
   */
  async skillsListCollections(params?: T.SkillsListCollectionsParams): Promise<T.SkillsListCollectionsResponse> {
    return this.http.request<T.SkillsListCollectionsResponse>("GET", "/skills/collections", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/skills/collections/:collectionId` — contract route `SkillsGetCollection`.
   */
  async skillsGetCollection(collectionId: string): Promise<T.SkillsGetCollectionResponse> {
    return this.http.request<T.SkillsGetCollectionResponse>("GET", `/skills/collections/${encodeURIComponent(collectionId)}`, this.with());
  }

  /**
   * `GET /public/v1/skills/document-templates` — contract route `SkillsListDocumentTemplates`.
   */
  async skillsListDocumentTemplates(params?: T.SkillsListDocumentTemplatesParams): Promise<T.SkillsListDocumentTemplatesResponse> {
    return this.http.request<T.SkillsListDocumentTemplatesResponse>("GET", "/skills/document-templates", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/skills/document-templates/:templateId` — contract route `SkillsGetDocumentTemplate`.
   */
  async skillsGetDocumentTemplate(templateId: string): Promise<T.SkillsGetDocumentTemplateResponse> {
    return this.http.request<T.SkillsGetDocumentTemplateResponse>("GET", `/skills/document-templates/${encodeURIComponent(templateId)}`, this.with());
  }

  /**
   * `POST /public/v1/skills/document-templates` — contract route `SkillsCreateDocumentTemplate`.
   */
  async skillsCreateDocumentTemplate(body: T.SkillsCreateDocumentTemplateBody): Promise<T.SkillsCreateDocumentTemplateResponse> {
    return this.http.request<T.SkillsCreateDocumentTemplateResponse>("POST", "/skills/document-templates", this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/document-templates/:templateId/upload-file` — contract route `SkillsUploadDocumentTemplateFile`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async skillsUploadDocumentTemplateFile(templateId: string, file: Blob, fileName?: string): Promise<T.SkillsUploadDocumentTemplateFileResponse> {
    return this.http.request<T.SkillsUploadDocumentTemplateFileResponse>("POST", `/skills/document-templates/${encodeURIComponent(templateId)}/upload-file`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `DELETE /public/v1/skills/document-templates/:templateId` — contract route `SkillsDeleteDocumentTemplate`.
   */
  async skillsDeleteDocumentTemplate(templateId: string): Promise<T.SkillsDeleteDocumentTemplateResponse> {
    return this.http.request<T.SkillsDeleteDocumentTemplateResponse>("DELETE", `/skills/document-templates/${encodeURIComponent(templateId)}`, this.with());
  }

  /**
   * `POST /public/v1/skills/tasks` — contract route `SkillsCreateTask`.
   */
  async skillsCreateTask(body: T.SkillsCreateTaskBody): Promise<T.SkillsCreateTaskResponse> {
    return this.http.request<T.SkillsCreateTaskResponse>("POST", "/skills/tasks", this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/collections` — contract route `SkillsCreateCollection`.
   */
  async skillsCreateCollection(body: T.SkillsCreateCollectionBody): Promise<T.SkillsCreateCollectionResponse> {
    return this.http.request<T.SkillsCreateCollectionResponse>("POST", "/skills/collections", this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/document-templates/:templateId/generate` — contract route `SkillsGenerateDocumentTemplate`.
   */
  async skillsGenerateDocumentTemplate(templateId: string, body: T.SkillsGenerateDocumentTemplateBody): Promise<T.SkillsGenerateDocumentTemplateResponse> {
    return this.http.request<T.SkillsGenerateDocumentTemplateResponse>("POST", `/skills/document-templates/${encodeURIComponent(templateId)}/generate`, this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/tasks/:taskId/execute` — contract route `SkillsExecuteTask`.
   *
   * Waits up to `LONG_RUNNING_TIMEOUT_MS`: runs the task's model and answers with its output.
   */
  async skillsExecuteTask(taskId: string, body: T.SkillsExecuteTaskBody): Promise<T.SkillsExecuteTaskResponse> {
    return this.http.request<T.SkillsExecuteTaskResponse>("POST", `/skills/tasks/${encodeURIComponent(taskId)}/execute`, this.withLongDeadline({ body }));
  }

  /**
   * `POST /public/v1/skills/tasks/:taskId/duplicate` — contract route `SkillsDuplicateTask`.
   */
  async skillsDuplicateTask(taskId: string, body?: T.SkillsDuplicateTaskBody): Promise<T.SkillsDuplicateTaskResponse> {
    return this.http.request<T.SkillsDuplicateTaskResponse>("POST", `/skills/tasks/${encodeURIComponent(taskId)}/duplicate`, this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/collections/:collectionId/documents` — contract route `SkillsAttachCollectionDocuments`.
   */
  async skillsAttachCollectionDocuments(collectionId: string, body: T.SkillsAttachCollectionDocumentsBody): Promise<T.SkillsAttachCollectionDocumentsResponse> {
    return this.http.request<T.SkillsAttachCollectionDocumentsResponse>("POST", `/skills/collections/${encodeURIComponent(collectionId)}/documents`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/skills/tasks/:taskId` — contract route `SkillsUpdateTask`.
   */
  async skillsUpdateTask(taskId: string, body: T.SkillsUpdateTaskBody): Promise<T.SkillsUpdateTaskResponse> {
    return this.http.request<T.SkillsUpdateTaskResponse>("PATCH", `/skills/tasks/${encodeURIComponent(taskId)}`, this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/tasks/bulk/model-config` — contract route `SkillsBulkUpdateTaskModelConfig`.
   */
  async skillsBulkUpdateTaskModelConfig(body: T.SkillsBulkUpdateTaskModelConfigBody): Promise<T.SkillsBulkUpdateTaskModelConfigResponse> {
    return this.http.request<T.SkillsBulkUpdateTaskModelConfigResponse>("POST", "/skills/tasks/bulk/model-config", this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/external-tools/:externalToolId/upload-icon` — contract route `SkillsUploadExternalToolIcon`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async skillsUploadExternalToolIcon(externalToolId: string, file: Blob, fileName?: string): Promise<T.SkillsUploadExternalToolIconResponse> {
    return this.http.request<T.SkillsUploadExternalToolIconResponse>("POST", `/skills/external-tools/${encodeURIComponent(externalToolId)}/upload-icon`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `GET /public/v1/skills/collections/:collectionId/documents` — contract route `SkillsListCollectionDocuments`.
   */
  async skillsListCollectionDocuments(collectionId: string, params?: T.SkillsListCollectionDocumentsParams): Promise<T.SkillsListCollectionDocumentsResponse> {
    return this.http.request<T.SkillsListCollectionDocumentsResponse>("GET", `/skills/collections/${encodeURIComponent(collectionId)}/documents`, this.with({ query: toQuery(params) }));
  }

  /**
   * `DELETE /public/v1/skills/collections/:collectionId/documents/:documentId` — contract route `SkillsRemoveCollectionDocument`.
   */
  async skillsRemoveCollectionDocument(collectionId: string, documentId: string): Promise<T.SkillsRemoveCollectionDocumentResponse> {
    return this.http.request<T.SkillsRemoveCollectionDocumentResponse>("DELETE", `/skills/collections/${encodeURIComponent(collectionId)}/documents/${encodeURIComponent(documentId)}`, this.with());
  }

  /**
   * `GET /public/v1/skills/collections/:collectionId/statistics` — contract route `SkillsGetCollectionStatistics`.
   */
  async skillsGetCollectionStatistics(collectionId: string): Promise<T.SkillsGetCollectionStatisticsResponse> {
    return this.http.request<T.SkillsGetCollectionStatisticsResponse>("GET", `/skills/collections/${encodeURIComponent(collectionId)}/statistics`, this.with());
  }

  /**
   * `POST /public/v1/skills/collections/:collectionId/search` — contract route `SkillsSearchCollection`.
   */
  async skillsSearchCollection(collectionId: string, body: T.SkillsSearchCollectionBody): Promise<T.SkillsSearchCollectionResponse> {
    return this.http.request<T.SkillsSearchCollectionResponse>("POST", `/skills/collections/${encodeURIComponent(collectionId)}/search`, this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/collections/:collectionId/query` — contract route `SkillsQueryCollection`.
   */
  async skillsQueryCollection(collectionId: string, body: T.SkillsQueryCollectionBody): Promise<T.SkillsQueryCollectionResponse> {
    return this.http.request<T.SkillsQueryCollectionResponse>("POST", `/skills/collections/${encodeURIComponent(collectionId)}/query`, this.with({ body }));
  }

  /**
   * `POST /public/v1/skills/collections/search` — contract route `SkillsSearchMultipleCollections`.
   */
  async skillsSearchMultipleCollections(body: T.SkillsSearchMultipleCollectionsBody): Promise<T.SkillsSearchMultipleCollectionsResponse> {
    return this.http.request<T.SkillsSearchMultipleCollectionsResponse>("POST", "/skills/collections/search", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/skills/collections/:collectionId` — contract route `SkillsUpdateCollection`.
   */
  async skillsUpdateCollection(collectionId: string, body?: T.SkillsUpdateCollectionBody): Promise<T.SkillsUpdateCollectionResponse> {
    return this.http.request<T.SkillsUpdateCollectionResponse>("PATCH", `/skills/collections/${encodeURIComponent(collectionId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/skills/collections/:collectionId` — contract route `SkillsDeleteCollection`.
   */
  async skillsDeleteCollection(collectionId: string, params?: T.SkillsDeleteCollectionParams): Promise<T.SkillsDeleteCollectionResponse> {
    return this.http.request<T.SkillsDeleteCollectionResponse>("DELETE", `/skills/collections/${encodeURIComponent(collectionId)}`, this.with({ query: toQuery(params) }));
  }
}

/** Generated from `ZTickets` (`contract/tickets.ts`). Mounted at `client.v1.tickets`. */
export class V1Tickets extends V1Resource {
  /**
   * `POST /public/v1/tickets` — contract route `TicketCreate`.
   */
  async ticketCreate(body: T.TicketCreateBody): Promise<T.TicketCreateResponse> {
    return this.http.request<T.TicketCreateResponse>("POST", "/tickets", this.with({ body }));
  }

  /**
   * `GET /public/v1/tickets` — contract route `TicketList`.
   */
  async ticketList(params?: T.TicketListParams): Promise<PageResponse<T.TicketListItem>> {
    return this.http.requestPage<T.TicketListItem>("GET", "/tickets", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tickets/:ticketId` — contract route `TicketGet`.
   */
  async ticketGet(ticketId: string): Promise<T.TicketGetResponse> {
    return this.http.request<T.TicketGetResponse>("GET", `/tickets/${encodeURIComponent(ticketId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/tickets/:ticketId` — contract route `TicketUpdate`.
   */
  async ticketUpdate(ticketId: string, body?: T.TicketUpdateBody): Promise<T.TicketUpdateResponse> {
    return this.http.request<T.TicketUpdateResponse>("PATCH", `/tickets/${encodeURIComponent(ticketId)}`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tickets/:ticketId/comments` — contract route `TicketAddComment`.
   */
  async ticketAddComment(ticketId: string, body: T.TicketAddCommentBody): Promise<T.TicketAddCommentResponse> {
    return this.http.request<T.TicketAddCommentResponse>("POST", `/tickets/${encodeURIComponent(ticketId)}/comments`, this.with({ body }));
  }

  /**
   * `GET /public/v1/tickets/:ticketId/comments` — contract route `TicketListComments`.
   */
  async ticketListComments(ticketId: string): Promise<T.TicketListCommentsResponse> {
    return this.http.request<T.TicketListCommentsResponse>("GET", `/tickets/${encodeURIComponent(ticketId)}/comments`, this.with());
  }

  /**
   * `POST /public/v1/tickets/:ticketId/attachments` — contract route `TicketUploadAttachment`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async ticketUploadAttachment(ticketId: string, file: Blob, fileName?: string): Promise<T.TicketUploadAttachmentResponse> {
    return this.http.request<T.TicketUploadAttachmentResponse>("POST", `/tickets/${encodeURIComponent(ticketId)}/attachments`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `GET /public/v1/tickets/:ticketId/attachments` — contract route `TicketListAttachments`.
   */
  async ticketListAttachments(ticketId: string): Promise<T.TicketListAttachmentsResponse> {
    return this.http.request<T.TicketListAttachmentsResponse>("GET", `/tickets/${encodeURIComponent(ticketId)}/attachments`, this.with());
  }

  /**
   * `POST /public/v1/tickets/bug-reports` — contract route `TicketSubmitBugReport`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async ticketSubmitBugReport(files: readonly V1UploadFile[], fields: T.TicketSubmitBugReportBody): Promise<T.TicketSubmitBugReportResponse> {
    return this.http.request<T.TicketSubmitBugReportResponse>("POST", "/tickets/bug-reports", this.withUploadDeadline({ body: toFormData("screenshots", files, fields) }));
  }

  /**
   * `GET /public/v1/tickets/across-organizations` — contract route `TicketListAcrossOrganizations`.
   */
  async ticketListAcrossOrganizations(params?: T.TicketListAcrossOrganizationsParams): Promise<T.TicketListAcrossOrganizationsResponse> {
    return this.http.request<T.TicketListAcrossOrganizationsResponse>("GET", "/tickets/across-organizations", this.with({ query: toQuery(params) }));
  }
}

/** Generated from `ZToolConnection` (`contract/tool-connection.ts`). Mounted at `client.v1.toolConnection`. */
export class V1ToolConnection extends V1Resource {
  /**
   * `POST /public/v1/tools/:toolId/connect` — contract route `ToolConnectionConnect`.
   */
  async toolConnectionConnect(toolId: string, body: T.ToolConnectionConnectBody): Promise<T.ToolConnectionConnectResponse> {
    return this.http.request<T.ToolConnectionConnectResponse>("POST", `/tools/${encodeURIComponent(toolId)}/connect`, this.with({ body }));
  }

  /**
   * `GET /public/v1/tools/connect/:handshakeId/status` — contract route `ToolConnectionGetHandshakeStatus`.
   */
  async toolConnectionGetHandshakeStatus(handshakeId: string): Promise<T.ToolConnectionGetHandshakeStatusResponse> {
    return this.http.request<T.ToolConnectionGetHandshakeStatusResponse>("GET", `/tools/connect/${encodeURIComponent(handshakeId)}/status`, this.with());
  }

  /**
   * `POST /public/v1/tools/:toolId/credentials` — contract route `ToolConnectionCreatePipedreamCredential`.
   */
  async toolConnectionCreatePipedreamCredential(toolId: string, body: T.ToolConnectionCreatePipedreamCredentialBody): Promise<T.ToolConnectionCreatePipedreamCredentialResponse> {
    return this.http.request<T.ToolConnectionCreatePipedreamCredentialResponse>("POST", `/tools/${encodeURIComponent(toolId)}/credentials`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/tools/:toolId/credentials/:credentialId` — contract route `ToolConnectionDeleteCredential`.
   */
  async toolConnectionDeleteCredential(toolId: string, credentialId: string): Promise<T.ToolConnectionDeleteCredentialResponse> {
    return this.http.request<T.ToolConnectionDeleteCredentialResponse>("DELETE", `/tools/${encodeURIComponent(toolId)}/credentials/${encodeURIComponent(credentialId)}`, this.with());
  }

  /**
   * `POST /public/v1/tools/:toolId/initiate-client-credentials` — contract route `ToolConnectionInitiateClientCredentials`.
   */
  async toolConnectionInitiateClientCredentials(toolId: string, params?: T.ToolConnectionInitiateClientCredentialsParams): Promise<T.ToolConnectionInitiateClientCredentialsResponse> {
    return this.http.request<T.ToolConnectionInitiateClientCredentialsResponse>("POST", `/tools/${encodeURIComponent(toolId)}/initiate-client-credentials`, this.with({ query: toQuery(params) }));
  }
}

/** Generated from `ZToolDiscovery` (`contract/tool-discovery.ts`). Mounted at `client.v1.toolDiscovery`. */
export class V1ToolDiscovery extends V1Resource {
  /**
   * `GET /public/v1/tools/search` — contract route `ToolDiscoverySearch`.
   */
  async toolDiscoverySearch(params?: T.ToolDiscoverySearchParams): Promise<T.ToolDiscoverySearchResponse> {
    return this.http.request<T.ToolDiscoverySearchResponse>("GET", "/tools/search", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tools/:toolId` — contract route `ToolDiscoveryGet`.
   */
  async toolDiscoveryGet(toolId: string, params?: T.ToolDiscoveryGetParams): Promise<T.ToolDiscoveryGetResponse> {
    return this.http.request<T.ToolDiscoveryGetResponse>("GET", `/tools/${encodeURIComponent(toolId)}`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tools/:toolId/credentials` — contract route `ToolDiscoveryCredentials`.
   */
  async toolDiscoveryCredentials(toolId: string): Promise<T.ToolDiscoveryCredentialsResponse> {
    return this.http.request<T.ToolDiscoveryCredentialsResponse>("GET", `/tools/${encodeURIComponent(toolId)}/credentials`, this.with());
  }

  /**
   * `POST /public/v1/tools/:toolId/resolve-options` — contract route `ToolDiscoveryResolveOptions`.
   */
  async toolDiscoveryResolveOptions(toolId: string, body: T.ToolDiscoveryResolveOptionsBody): Promise<T.ToolDiscoveryResolveOptionsResponse> {
    return this.http.request<T.ToolDiscoveryResolveOptionsResponse>("POST", `/tools/${encodeURIComponent(toolId)}/resolve-options`, this.with({ body }));
  }

  /**
   * `GET /public/v1/tools/skills` — contract route `ToolDiscoverySkills`.
   */
  async toolDiscoverySkills(params?: T.ToolDiscoverySkillsParams): Promise<T.ToolDiscoverySkillsResponse> {
    return this.http.request<T.ToolDiscoverySkillsResponse>("GET", "/tools/skills", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/tools/skills/:skillId/favorite` — contract route `ToolDiscoverySkillFavorite`.
   */
  async toolDiscoverySkillFavorite(skillId: string): Promise<T.ToolDiscoverySkillFavoriteResponse> {
    return this.http.request<T.ToolDiscoverySkillFavoriteResponse>("POST", `/tools/skills/${encodeURIComponent(skillId)}/favorite`, this.with());
  }

  /**
   * `DELETE /public/v1/tools/skills/:skillId/favorite` — contract route `ToolDiscoverySkillUnfavorite`.
   */
  async toolDiscoverySkillUnfavorite(skillId: string): Promise<T.ToolDiscoverySkillUnfavoriteResponse> {
    return this.http.request<T.ToolDiscoverySkillUnfavoriteResponse>("DELETE", `/tools/skills/${encodeURIComponent(skillId)}/favorite`, this.with());
  }

  /**
   * `POST /public/v1/agents/:agentId/tools/:toolConfigId/test` — contract route `ToolDiscoveryTest`.
   */
  async toolDiscoveryTest(agentId: string, toolConfigId: string, body: T.ToolDiscoveryTestBody): Promise<T.ToolDiscoveryTestResponse> {
    return this.http.request<T.ToolDiscoveryTestResponse>("POST", `/agents/${encodeURIComponent(agentId)}/tools/${encodeURIComponent(toolConfigId)}/test`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tools/:toolId/execute` — contract route `ToolDiscoveryExecute`.
   *
   * Waits up to `LONG_RUNNING_TIMEOUT_MS`: runs the action against the third party and answers with its result.
   */
  async toolDiscoveryExecute(toolId: string, body: T.ToolDiscoveryExecuteBody): Promise<T.ToolDiscoveryExecuteResponse> {
    return this.http.request<T.ToolDiscoveryExecuteResponse>("POST", `/tools/${encodeURIComponent(toolId)}/execute`, this.withLongDeadline({ body }));
  }
}

/** Generated from `ZTracing` (`contract/tracing.ts`). Mounted at `client.v1.tracing`. */
export class V1Tracing extends V1Resource {
  /**
   * `GET /public/v1/tracing/traces` — contract route `TracingListTraces`.
   */
  async tracingListTraces(params?: T.TracingListTracesParams): Promise<PageResponse<T.TracingListTracesItem>> {
    return this.http.requestPage<T.TracingListTracesItem>("GET", "/tracing/traces", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tracing/traces/:traceId` — contract route `TracingGetTrace`.
   */
  async tracingGetTrace(traceId: string): Promise<T.TracingGetTraceResponse> {
    return this.http.request<T.TracingGetTraceResponse>("GET", `/tracing/traces/${encodeURIComponent(traceId)}`, this.with());
  }

  /**
   * `DELETE /public/v1/tracing/traces/:traceId` — contract route `TracingDeleteTrace`.
   */
  async tracingDeleteTrace(traceId: string): Promise<T.TracingDeleteTraceResponse> {
    return this.http.request<T.TracingDeleteTraceResponse>("DELETE", `/tracing/traces/${encodeURIComponent(traceId)}`, this.with());
  }

  /**
   * `GET /public/v1/tracing/generations` — contract route `TracingListGenerations`.
   */
  async tracingListGenerations(params?: T.TracingListGenerationsParams): Promise<PageResponse<T.TracingListGenerationsItem>> {
    return this.http.requestPage<T.TracingListGenerationsItem>("GET", "/tracing/generations", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tracing/generations/:generationId` — contract route `TracingGetGeneration`.
   */
  async tracingGetGeneration(generationId: string): Promise<T.TracingGetGenerationResponse> {
    return this.http.request<T.TracingGetGenerationResponse>("GET", `/tracing/generations/${encodeURIComponent(generationId)}`, this.with());
  }

  /**
   * `GET /public/v1/tracing/models` — contract route `TracingListModels`.
   */
  async tracingListModels(): Promise<T.TracingListModelsResponse> {
    return this.http.request<T.TracingListModelsResponse>("GET", "/tracing/models", this.with());
  }

  /**
   * `GET /public/v1/tracing/analytics/summary` — contract route `TracingAnalyticsSummary`.
   */
  async tracingAnalyticsSummary(params?: T.TracingAnalyticsSummaryParams): Promise<T.TracingAnalyticsSummaryResponse> {
    return this.http.request<T.TracingAnalyticsSummaryResponse>("GET", "/tracing/analytics/summary", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tracing/analytics/cost-breakdown` — contract route `TracingAnalyticsCostBreakdown`.
   */
  async tracingAnalyticsCostBreakdown(params?: T.TracingAnalyticsCostBreakdownParams): Promise<T.TracingAnalyticsCostBreakdownResponse> {
    return this.http.request<T.TracingAnalyticsCostBreakdownResponse>("GET", "/tracing/analytics/cost-breakdown", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tracing/analytics/timeline` — contract route `TracingAnalyticsTimeline`.
   */
  async tracingAnalyticsTimeline(params?: T.TracingAnalyticsTimelineParams): Promise<T.TracingAnalyticsTimelineResponse> {
    return this.http.request<T.TracingAnalyticsTimelineResponse>("GET", "/tracing/analytics/timeline", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tracing/analytics/export` — contract route `TracingAnalyticsExport`.
   *
   * Returns the undecoded `Response` (text/csv, application/json); the caller owns its body.
   */
  async tracingAnalyticsExport(params?: T.TracingAnalyticsExportParams): Promise<Response> {
    return this.http.openStream("GET", "/tracing/analytics/export", this.with({ query: toQuery(params) }), "text/csv, application/json");
  }

  /**
   * `POST /public/v1/tracing/traces/:traceId/export` — contract route `TracingExportTrace`.
   */
  async tracingExportTrace(traceId: string, body?: T.TracingExportTraceBody): Promise<T.TracingExportTraceResponse> {
    return this.http.request<T.TracingExportTraceResponse>("POST", `/tracing/traces/${encodeURIComponent(traceId)}/export`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tracing/export` — contract route `TracingExportBulk`.
   */
  async tracingExportBulk(body?: T.TracingExportBulkBody): Promise<T.TracingExportBulkResponse> {
    return this.http.request<T.TracingExportBulkResponse>("POST", "/tracing/export", this.with({ body }));
  }
}

/** Generated from `ZTracks` (`contract/tracks.ts`). Mounted at `client.v1.tracks`. */
export class V1Tracks extends V1Resource {
  /**
   * `POST /public/v1/tracks` — contract route `TrackCreate`.
   */
  async trackCreate(body: T.TrackCreateBody): Promise<T.TrackCreateResponse> {
    return this.http.request<T.TrackCreateResponse>("POST", "/tracks", this.with({ body }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/current-step` — contract route `TrackUpdateCurrentStep`.
   */
  async trackUpdateCurrentStep(trackId: string, body: T.TrackUpdateCurrentStepBody): Promise<T.TrackUpdateCurrentStepResponse> {
    return this.http.request<T.TrackUpdateCurrentStepResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/current-step`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/archive` — contract route `TrackArchive`.
   */
  async trackArchive(trackId: string, body: T.TrackArchiveBody): Promise<T.TrackArchiveResponse> {
    return this.http.request<T.TrackArchiveResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/archive`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/status` — contract route `TrackSetStatus`.
   */
  async trackSetStatus(trackId: string, body: T.TrackSetStatusBody): Promise<T.TrackSetStatusResponse> {
    return this.http.request<T.TrackSetStatusResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/status`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/next-owner` — contract route `TrackSetNextOwner`.
   */
  async trackSetNextOwner(trackId: string, body: T.TrackSetNextOwnerBody): Promise<T.TrackSetNextOwnerResponse> {
    return this.http.request<T.TrackSetNextOwnerResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/next-owner`, this.with({ body }));
  }

  /**
   * `GET /public/v1/tracks` — contract route `TrackList`.
   */
  async trackList(params?: T.TrackListParams): Promise<T.TrackListResponse> {
    return this.http.request<T.TrackListResponse>("GET", "/tracks", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tracks/:trackId` — contract route `TrackRead`.
   */
  async trackRead(trackId: string): Promise<T.TrackReadResponse> {
    return this.http.request<T.TrackReadResponse>("GET", `/tracks/${encodeURIComponent(trackId)}`, this.with());
  }

  /**
   * `GET /public/v1/tracks/:trackId/rollup` — contract route `TrackReadRollup`.
   */
  async trackReadRollup(trackId: string): Promise<T.TrackReadRollupResponse> {
    return this.http.request<T.TrackReadRollupResponse>("GET", `/tracks/${encodeURIComponent(trackId)}/rollup`, this.with());
  }

  /**
   * `GET /public/v1/tracks/rollup` — contract route `TrackListRollups`.
   */
  async trackListRollups(params: T.TrackListRollupsParams): Promise<T.TrackListRollupsResponse> {
    return this.http.request<T.TrackListRollupsResponse>("GET", "/tracks/rollup", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tracks/ready` — contract route `TrackListReady`.
   */
  async trackListReady(params?: T.TrackListReadyParams): Promise<T.TrackListReadyResponse> {
    return this.http.request<T.TrackListReadyResponse>("GET", "/tracks/ready", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tracks/:trackId/tasks/ready` — contract route `TrackListReadyTasks`.
   */
  async trackListReadyTasks(trackId: string, params?: T.TrackListReadyTasksParams): Promise<T.TrackListReadyTasksResponse> {
    return this.http.request<T.TrackListReadyTasksResponse>("GET", `/tracks/${encodeURIComponent(trackId)}/tasks/ready`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/tracks/dependencies` — contract route `TrackCreateDependencyEdge`.
   */
  async trackCreateDependencyEdge(body: T.TrackCreateDependencyEdgeBody): Promise<T.TrackCreateDependencyEdgeResponse> {
    return this.http.request<T.TrackCreateDependencyEdgeResponse>("POST", "/tracks/dependencies", this.with({ body }));
  }

  /**
   * `GET /public/v1/tracks/dependencies` — contract route `TrackListDependencyEdges`.
   */
  async trackListDependencyEdges(): Promise<T.TrackListDependencyEdgesResponse> {
    return this.http.request<T.TrackListDependencyEdgesResponse>("GET", "/tracks/dependencies", this.with());
  }

  /**
   * `POST /public/v1/tracks/:trackId/sections` — contract route `TrackCreateSection`.
   */
  async trackCreateSection(trackId: string, body: T.TrackCreateSectionBody): Promise<T.TrackCreateSectionResponse> {
    return this.http.request<T.TrackCreateSectionResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/sections`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/sections/:sectionId/rename` — contract route `TrackRenameSection`.
   */
  async trackRenameSection(trackId: string, sectionId: string, body: T.TrackRenameSectionBody): Promise<T.TrackRenameSectionResponse> {
    return this.http.request<T.TrackRenameSectionResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/sections/${encodeURIComponent(sectionId)}/rename`, this.with({ body }));
  }

  /**
   * `GET /public/v1/tracks/:trackId/sections` — contract route `TrackListSections`.
   */
  async trackListSections(trackId: string): Promise<T.TrackListSectionsResponse> {
    return this.http.request<T.TrackListSectionsResponse>("GET", `/tracks/${encodeURIComponent(trackId)}/sections`, this.with());
  }

  /**
   * `GET /public/v1/tracks/:trackId/tasks` — contract route `TrackListTasks`.
   */
  async trackListTasks(trackId: string): Promise<T.TrackListTasksResponse> {
    return this.http.request<T.TrackListTasksResponse>("GET", `/tracks/${encodeURIComponent(trackId)}/tasks`, this.with());
  }

  /**
   * `GET /public/v1/tracks/tasks/:taskId` — contract route `TrackReadTask`.
   */
  async trackReadTask(taskId: string): Promise<T.TrackReadTaskResponse> {
    return this.http.request<T.TrackReadTaskResponse>("GET", `/tracks/tasks/${encodeURIComponent(taskId)}`, this.with());
  }

  /**
   * `POST /public/v1/tracks/tasks/:taskId/claim` — contract route `TrackClaimTask`.
   */
  async trackClaimTask(taskId: string, body: T.TrackClaimTaskBody): Promise<T.TrackClaimTaskResponse> {
    return this.http.request<T.TrackClaimTaskResponse>("POST", `/tracks/tasks/${encodeURIComponent(taskId)}/claim`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tracks/tasks/:taskId/toggle` — contract route `TrackToggleTask`.
   */
  async trackToggleTask(taskId: string, body: T.TrackToggleTaskBody): Promise<T.TrackToggleTaskResponse> {
    return this.http.request<T.TrackToggleTaskResponse>("POST", `/tracks/tasks/${encodeURIComponent(taskId)}/toggle`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/task-edges` — contract route `TrackCreateTaskEdge`.
   */
  async trackCreateTaskEdge(trackId: string, body: T.TrackCreateTaskEdgeBody): Promise<T.TrackCreateTaskEdgeResponse> {
    return this.http.request<T.TrackCreateTaskEdgeResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/task-edges`, this.with({ body }));
  }

  /**
   * `GET /public/v1/tracks/:trackId/task-edges` — contract route `TrackListTaskEdges`.
   */
  async trackListTaskEdges(trackId: string): Promise<T.TrackListTaskEdgesResponse> {
    return this.http.request<T.TrackListTaskEdgesResponse>("GET", `/tracks/${encodeURIComponent(trackId)}/task-edges`, this.with());
  }

  /**
   * `POST /public/v1/tracks/:trackId/import-plan` — contract route `TrackImportPlan`.
   */
  async trackImportPlan(trackId: string, body: T.TrackImportPlanBody): Promise<T.TrackImportPlanResponse> {
    return this.http.request<T.TrackImportPlanResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/import-plan`, this.with({ body }));
  }

  /**
   * `GET /public/v1/tracks/:trackId/agents` — contract route `TrackListAgents`.
   */
  async trackListAgents(trackId: string, params?: T.TrackListAgentsParams): Promise<T.TrackListAgentsResponse> {
    return this.http.request<T.TrackListAgentsResponse>("GET", `/tracks/${encodeURIComponent(trackId)}/agents`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/agents` — contract route `TrackOpenAgent`.
   */
  async trackOpenAgent(trackId: string, body: T.TrackOpenAgentBody): Promise<T.TrackOpenAgentResponse> {
    return this.http.request<T.TrackOpenAgentResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/agents`, this.with({ body }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/agents/:agentId/beat` — contract route `TrackBeatAgent`.
   */
  async trackBeatAgent(trackId: string, agentId: string): Promise<T.TrackBeatAgentResponse> {
    return this.http.request<T.TrackBeatAgentResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/agents/${encodeURIComponent(agentId)}/beat`, this.with());
  }

  /**
   * `POST /public/v1/tracks/:trackId/agents/:agentId/close` — contract route `TrackCloseAgent`.
   */
  async trackCloseAgent(trackId: string, agentId: string, body: T.TrackCloseAgentBody): Promise<T.TrackCloseAgentResponse> {
    return this.http.request<T.TrackCloseAgentResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/agents/${encodeURIComponent(agentId)}/close`, this.with({ body }));
  }

  /**
   * `GET /public/v1/tracks/:trackId/diary` — contract route `TrackListDiaryEntries`.
   */
  async trackListDiaryEntries(trackId: string, params?: T.TrackListDiaryEntriesParams): Promise<T.TrackListDiaryEntriesResponse> {
    return this.http.request<T.TrackListDiaryEntriesResponse>("GET", `/tracks/${encodeURIComponent(trackId)}/diary`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/diary` — contract route `TrackAppendDiaryEntry`.
   */
  async trackAppendDiaryEntry(trackId: string, body: T.TrackAppendDiaryEntryBody): Promise<T.TrackAppendDiaryEntryResponse> {
    return this.http.request<T.TrackAppendDiaryEntryResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/diary`, this.with({ body }));
  }

  /**
   * `GET /public/v1/tracks/:trackId/memory` — contract route `TrackListMemoryEntries`.
   */
  async trackListMemoryEntries(trackId: string): Promise<T.TrackListMemoryEntriesResponse> {
    return this.http.request<T.TrackListMemoryEntriesResponse>("GET", `/tracks/${encodeURIComponent(trackId)}/memory`, this.with());
  }

  /**
   * `PUT /public/v1/tracks/:trackId/memory` — contract route `TrackPutMemoryEntry`.
   */
  async trackPutMemoryEntry(trackId: string, body: T.TrackPutMemoryEntryBody): Promise<T.TrackPutMemoryEntryResponse> {
    return this.http.request<T.TrackPutMemoryEntryResponse>("PUT", `/tracks/${encodeURIComponent(trackId)}/memory`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/tracks/:trackId/memory/:key` — contract route `TrackDeleteMemoryEntry`.
   */
  async trackDeleteMemoryEntry(trackId: string, key: string): Promise<T.TrackDeleteMemoryEntryResponse> {
    return this.http.request<T.TrackDeleteMemoryEntryResponse>("DELETE", `/tracks/${encodeURIComponent(trackId)}/memory/${encodeURIComponent(key)}`, this.with());
  }

  /**
   * `GET /public/v1/track-events` — contract route `TrackListOrganizationEvents`.
   */
  async trackListOrganizationEvents(params?: T.TrackListOrganizationEventsParams): Promise<T.TrackListOrganizationEventsResponse> {
    return this.http.request<T.TrackListOrganizationEventsResponse>("GET", "/track-events", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/tracks/:trackId/events` — contract route `TrackListEvents`.
   */
  async trackListEvents(trackId: string, params?: T.TrackListEventsParams): Promise<T.TrackListEventsResponse> {
    return this.http.request<T.TrackListEventsResponse>("GET", `/tracks/${encodeURIComponent(trackId)}/events`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/tracks/:trackId/events` — contract route `TrackAppendEvent`.
   */
  async trackAppendEvent(trackId: string, body: T.TrackAppendEventBody): Promise<T.TrackAppendEventResponse> {
    return this.http.request<T.TrackAppendEventResponse>("POST", `/tracks/${encodeURIComponent(trackId)}/events`, this.with({ body }));
  }
}

/** Generated from `ZUserGroups` (`contract/user-groups.ts`). Mounted at `client.v1.userGroups`. */
export class V1UserGroups extends V1Resource {
  /**
   * `GET /public/v1/user-groups` — contract route `UserGroupsList`.
   */
  async userGroupsList(): Promise<T.UserGroupsListResponse> {
    return this.http.request<T.UserGroupsListResponse>("GET", "/user-groups", this.with());
  }

  /**
   * `POST /public/v1/user-groups` — contract route `UserGroupsCreate`.
   */
  async userGroupsCreate(body: T.UserGroupsCreateBody): Promise<T.UserGroupsCreateResponse> {
    return this.http.request<T.UserGroupsCreateResponse>("POST", "/user-groups", this.with({ body }));
  }

  /**
   * `PUT /public/v1/user-groups/:userGroupId` — contract route `UserGroupsUpdate`.
   */
  async userGroupsUpdate(userGroupId: string, body: T.UserGroupsUpdateBody): Promise<T.UserGroupsUpdateResponse> {
    return this.http.request<T.UserGroupsUpdateResponse>("PUT", `/user-groups/${encodeURIComponent(userGroupId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/user-groups/:userGroupId` — contract route `UserGroupsDelete`.
   */
  async userGroupsDelete(userGroupId: string): Promise<T.UserGroupsDeleteResponse> {
    return this.http.request<T.UserGroupsDeleteResponse>("DELETE", `/user-groups/${encodeURIComponent(userGroupId)}`, this.with());
  }

  /**
   * `POST /public/v1/user-groups/:userGroupId/members/add` — contract route `UserGroupsAddMember`.
   */
  async userGroupsAddMember(userGroupId: string, body: T.UserGroupsAddMemberBody): Promise<T.UserGroupsAddMemberResponse> {
    return this.http.request<T.UserGroupsAddMemberResponse>("POST", `/user-groups/${encodeURIComponent(userGroupId)}/members/add`, this.with({ body }));
  }

  /**
   * `POST /public/v1/user-groups/:userGroupId/members/remove` — contract route `UserGroupsRemoveMember`.
   */
  async userGroupsRemoveMember(userGroupId: string, body: T.UserGroupsRemoveMemberBody): Promise<T.UserGroupsRemoveMemberResponse> {
    return this.http.request<T.UserGroupsRemoveMemberResponse>("POST", `/user-groups/${encodeURIComponent(userGroupId)}/members/remove`, this.with({ body }));
  }
}

/** Generated from `ZVault` (`contract/vault.ts`). Mounted at `client.v1.vault`. */
export class V1Vault extends V1Resource {
  /**
   * `GET /public/v1/vault/providers` — contract route `VaultProviderList`.
   */
  async vaultProviderList(): Promise<T.VaultProviderListResponse> {
    return this.http.request<T.VaultProviderListResponse>("GET", "/vault/providers", this.with());
  }

  /**
   * `GET /public/v1/vault/secrets` — contract route `VaultSecretList`.
   */
  async vaultSecretList(): Promise<T.VaultSecretListResponse> {
    return this.http.request<T.VaultSecretListResponse>("GET", "/vault/secrets", this.with());
  }

  /**
   * `PUT /public/v1/vault/secrets/:provider` — contract route `VaultSecretPut`.
   */
  async vaultSecretPut(provider: string, body: T.VaultSecretPutBody): Promise<T.VaultSecretPutResponse> {
    return this.http.request<T.VaultSecretPutResponse>("PUT", `/vault/secrets/${encodeURIComponent(provider)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/vault/secrets/:provider` — contract route `VaultSecretDelete`.
   */
  async vaultSecretDelete(provider: string): Promise<T.VaultSecretDeleteResponse> {
    return this.http.request<T.VaultSecretDeleteResponse>("DELETE", `/vault/secrets/${encodeURIComponent(provider)}`, this.with());
  }
}

/** Generated from `ZVibe` (`contract/vibe.ts`). Mounted at `client.v1.vibe`. */
export class V1Vibe extends V1Resource {
  /**
   * `POST /public/v1/vibe/apps/:appId/register-as-tool` — contract route `VibeRegisterAppAsTool`.
   */
  async vibeRegisterAppAsTool(appId: string, body: T.VibeRegisterAppAsToolBody): Promise<T.VibeRegisterAppAsToolResponse> {
    return this.http.request<T.VibeRegisterAppAsToolResponse>("POST", `/vibe/apps/${encodeURIComponent(appId)}/register-as-tool`, this.with({ body }));
  }

  /**
   * `GET /public/v1/vibe/apps` — contract route `VibeListApps`.
   */
  async vibeListApps(params?: T.VibeListAppsParams): Promise<T.VibeListAppsResponse> {
    return this.http.request<T.VibeListAppsResponse>("GET", "/vibe/apps", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/vibe/apps/:appId` — contract route `VibeGetApp`.
   */
  async vibeGetApp(appId: string): Promise<T.VibeGetAppResponse> {
    return this.http.request<T.VibeGetAppResponse>("GET", `/vibe/apps/${encodeURIComponent(appId)}`, this.with());
  }

  /**
   * `GET /public/v1/vibe/git-projects/:gitProjectId/copy-access` — contract route `VibeGetGitProjectCopyAccess`.
   */
  async vibeGetGitProjectCopyAccess(gitProjectId: string): Promise<T.VibeGetGitProjectCopyAccessResponse> {
    return this.http.request<T.VibeGetGitProjectCopyAccessResponse>("GET", `/vibe/git-projects/${encodeURIComponent(gitProjectId)}/copy-access`, this.with());
  }

  /**
   * `GET /public/v1/vibe/apps/:appId/quote` — contract route `VibeQuoteAppSize`.
   */
  async vibeQuoteAppSize(appId: string, params?: T.VibeQuoteAppSizeParams): Promise<T.VibeQuoteAppSizeResponse> {
    return this.http.request<T.VibeQuoteAppSizeResponse>("GET", `/vibe/apps/${encodeURIComponent(appId)}/quote`, this.with({ query: toQuery(params) }));
  }

  /**
   * `PUT /public/v1/vibe/apps/:appId/size` — contract route `VibeResizeApp`.
   */
  async vibeResizeApp(appId: string, body: T.VibeResizeAppBody): Promise<T.VibeResizeAppResponse> {
    return this.http.request<T.VibeResizeAppResponse>("PUT", `/vibe/apps/${encodeURIComponent(appId)}/size`, this.with({ body }));
  }

  /**
   * `GET /public/v1/vibe/spend-ceiling` — contract route `VibeGetSpendCeiling`.
   */
  async vibeGetSpendCeiling(): Promise<T.VibeGetSpendCeilingResponse> {
    return this.http.request<T.VibeGetSpendCeilingResponse>("GET", "/vibe/spend-ceiling", this.with());
  }

  /**
   * `PUT /public/v1/vibe/spend-ceiling` — contract route `VibeSetSpendCeiling`.
   */
  async vibeSetSpendCeiling(body: T.VibeSetSpendCeilingBody): Promise<T.VibeSetSpendCeilingResponse> {
    return this.http.request<T.VibeSetSpendCeilingResponse>("PUT", "/vibe/spend-ceiling", this.with({ body }));
  }

  /**
   * `DELETE /public/v1/vibe/spend-ceiling` — contract route `VibeClearSpendCeiling`.
   */
  async vibeClearSpendCeiling(): Promise<T.VibeClearSpendCeilingResponse> {
    return this.http.request<T.VibeClearSpendCeilingResponse>("DELETE", "/vibe/spend-ceiling", this.with());
  }
}

/** Generated from `ZVoices` (`contract/voices.ts`). Mounted at `client.v1.voices`. */
export class V1Voices extends V1Resource {
  /**
   * `GET /public/v1/voices` — contract route `VoiceList`.
   */
  async voiceList(params: T.VoiceListParams): Promise<T.VoiceListResponse> {
    return this.http.request<T.VoiceListResponse>("GET", "/voices", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/voices/preview` — contract route `VoicePreview`.
   *
   * Waits up to `LONG_RUNNING_TIMEOUT_MS`: the first listen of a voice records its sample.
   *
   * Returns the undecoded `Response` (audio/mpeg, audio/wav); the caller owns its body.
   */
  async voicePreview(body: T.VoicePreviewBody): Promise<Response> {
    return this.http.openStream("POST", "/voices/preview", this.withLongDeadline({ body }), "audio/mpeg, audio/wav");
  }
}

/** Generated from `ZWebhookEndpoints` (`contract/webhook-endpoints.ts`). Mounted at `client.v1.webhookEndpoints`. */
export class V1WebhookEndpoints extends V1Resource {
  /**
   * `GET /public/v1/webhook-event-types` — contract route `WebhookEventTypeList`.
   */
  async webhookEventTypeList(): Promise<T.WebhookEventTypeListResponse> {
    return this.http.request<T.WebhookEventTypeListResponse>("GET", "/webhook-event-types", this.with());
  }

  /**
   * `POST /public/v1/webhook-endpoints` — contract route `WebhookEndpointCreate`.
   */
  async webhookEndpointCreate(body: T.WebhookEndpointCreateBody): Promise<T.WebhookEndpointCreateResponse> {
    return this.http.request<T.WebhookEndpointCreateResponse>("POST", "/webhook-endpoints", this.with({ body }));
  }

  /**
   * `GET /public/v1/webhook-endpoints` — contract route `WebhookEndpointList`.
   */
  async webhookEndpointList(params?: T.WebhookEndpointListParams): Promise<T.WebhookEndpointListResponse> {
    return this.http.request<T.WebhookEndpointListResponse>("GET", "/webhook-endpoints", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/webhook-endpoints/:endpointId` — contract route `WebhookEndpointGet`.
   */
  async webhookEndpointGet(endpointId: string): Promise<T.WebhookEndpointGetResponse> {
    return this.http.request<T.WebhookEndpointGetResponse>("GET", `/webhook-endpoints/${encodeURIComponent(endpointId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/webhook-endpoints/:endpointId` — contract route `WebhookEndpointUpdate`.
   */
  async webhookEndpointUpdate(endpointId: string, body?: T.WebhookEndpointUpdateBody): Promise<T.WebhookEndpointUpdateResponse> {
    return this.http.request<T.WebhookEndpointUpdateResponse>("PATCH", `/webhook-endpoints/${encodeURIComponent(endpointId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/webhook-endpoints/:endpointId` — contract route `WebhookEndpointDelete`.
   */
  async webhookEndpointDelete(endpointId: string): Promise<T.WebhookEndpointDeleteResponse> {
    return this.http.request<T.WebhookEndpointDeleteResponse>("DELETE", `/webhook-endpoints/${encodeURIComponent(endpointId)}`, this.with());
  }

  /**
   * `POST /public/v1/webhook-endpoints/:endpointId/enable` — contract route `WebhookEndpointEnable`.
   */
  async webhookEndpointEnable(endpointId: string, body?: T.WebhookEndpointEnableBody): Promise<T.WebhookEndpointEnableResponse> {
    return this.http.request<T.WebhookEndpointEnableResponse>("POST", `/webhook-endpoints/${encodeURIComponent(endpointId)}/enable`, this.with({ body }));
  }

  /**
   * `POST /public/v1/webhook-endpoints/:endpointId/disable` — contract route `WebhookEndpointDisable`.
   */
  async webhookEndpointDisable(endpointId: string, body?: T.WebhookEndpointDisableBody): Promise<T.WebhookEndpointDisableResponse> {
    return this.http.request<T.WebhookEndpointDisableResponse>("POST", `/webhook-endpoints/${encodeURIComponent(endpointId)}/disable`, this.with({ body }));
  }

  /**
   * `POST /public/v1/webhook-endpoints/:endpointId/rotate-secret` — contract route `WebhookEndpointRotateSecret`.
   */
  async webhookEndpointRotateSecret(endpointId: string, body?: T.WebhookEndpointRotateSecretBody): Promise<T.WebhookEndpointRotateSecretResponse> {
    return this.http.request<T.WebhookEndpointRotateSecretResponse>("POST", `/webhook-endpoints/${encodeURIComponent(endpointId)}/rotate-secret`, this.with({ body }));
  }

  /**
   * `GET /public/v1/webhook-endpoints/:endpointId/deliveries` — contract route `WebhookDeliveryList`.
   */
  async webhookDeliveryList(endpointId: string, params?: T.WebhookDeliveryListParams): Promise<T.WebhookDeliveryListResponse> {
    return this.http.request<T.WebhookDeliveryListResponse>("GET", `/webhook-endpoints/${encodeURIComponent(endpointId)}/deliveries`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/webhook-endpoints/:endpointId/deliveries/:deliveryId` — contract route `WebhookDeliveryGet`.
   */
  async webhookDeliveryGet(endpointId: string, deliveryId: string): Promise<T.WebhookDeliveryGetResponse> {
    return this.http.request<T.WebhookDeliveryGetResponse>("GET", `/webhook-endpoints/${encodeURIComponent(endpointId)}/deliveries/${encodeURIComponent(deliveryId)}`, this.with());
  }

  /**
   * `POST /public/v1/webhook-endpoints/:endpointId/deliveries/:deliveryId/replay` — contract route `WebhookDeliveryReplay`.
   */
  async webhookDeliveryReplay(endpointId: string, deliveryId: string): Promise<T.WebhookDeliveryReplayResponse> {
    return this.http.request<T.WebhookDeliveryReplayResponse>("POST", `/webhook-endpoints/${encodeURIComponent(endpointId)}/deliveries/${encodeURIComponent(deliveryId)}/replay`, this.with());
  }

  /**
   * `POST /public/v1/webhook-endpoints/:endpointId/replay` — contract route `WebhookEndpointReplay`.
   */
  async webhookEndpointReplay(endpointId: string, body: T.WebhookEndpointReplayBody): Promise<T.WebhookEndpointReplayResponse> {
    return this.http.request<T.WebhookEndpointReplayResponse>("POST", `/webhook-endpoints/${encodeURIComponent(endpointId)}/replay`, this.with({ body }));
  }

  /**
   * `POST /public/v1/webhook-endpoints/:endpointId/test` — contract route `WebhookEndpointTest`.
   */
  async webhookEndpointTest(endpointId: string, body: T.WebhookEndpointTestBody): Promise<T.WebhookEndpointTestResponse> {
    return this.http.request<T.WebhookEndpointTestResponse>("POST", `/webhook-endpoints/${encodeURIComponent(endpointId)}/test`, this.with({ body }));
  }
}

/** Generated from `ZWorkflowBatch` (`contract/workflow-batch.ts`). Mounted at `client.v1.workflowBatch`. */
export class V1WorkflowBatch extends V1Resource {
  /**
   * `POST /public/v1/workflows/:workflowId/batch` — contract route `WorkflowBatchExecute`.
   */
  async workflowBatchExecute(workflowId: string, body?: T.WorkflowBatchExecuteBody): Promise<T.WorkflowBatchExecuteResponse> {
    return this.http.request<T.WorkflowBatchExecuteResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/batch`, this.with({ body }));
  }
}

/** Generated from `ZWorkflowBuilder` (`contract/workflow-builder.ts`). Mounted at `client.v1.workflowBuilder`. */
export class V1WorkflowBuilder extends V1Resource {
  /**
   * `GET /public/v1/workflows/node-types` — contract route `WorkflowBuilderListNodeTypes`.
   */
  async workflowBuilderListNodeTypes(): Promise<T.WorkflowBuilderListNodeTypesResponse> {
    return this.http.request<T.WorkflowBuilderListNodeTypesResponse>("GET", "/workflows/node-types", this.with());
  }

  /**
   * `GET /public/v1/workflows/node-types/:nodeType` — contract route `WorkflowBuilderGetNodeTypeSchema`.
   */
  async workflowBuilderGetNodeTypeSchema(nodeType: string): Promise<T.WorkflowBuilderGetNodeTypeSchemaResponse> {
    return this.http.request<T.WorkflowBuilderGetNodeTypeSchemaResponse>("GET", `/workflows/node-types/${encodeURIComponent(nodeType)}`, this.with());
  }

  /**
   * `GET /public/v1/workflows/platform-listener-events` — contract route `WorkflowBuilderListPlatformListenerEvents`.
   */
  async workflowBuilderListPlatformListenerEvents(): Promise<T.WorkflowBuilderListPlatformListenerEventsResponse> {
    return this.http.request<T.WorkflowBuilderListPlatformListenerEventsResponse>("GET", "/workflows/platform-listener-events", this.with());
  }
}

/** Generated from `ZWorkflowEdges` (`contract/workflow-edges.ts`). Mounted at `client.v1.workflowEdges`. */
export class V1WorkflowEdges extends V1Resource {
  /**
   * `POST /public/v1/workflows/:workflowId/edges` — contract route `WorkflowEdgeCreate`.
   */
  async workflowEdgeCreate(workflowId: string, body: T.WorkflowEdgeCreateBody): Promise<T.WorkflowEdgeCreateResponse> {
    return this.http.request<T.WorkflowEdgeCreateResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/edges`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/workflows/:workflowId/edges/:edgeId` — contract route `WorkflowEdgeDelete`.
   *
   * Resolves with no value: the handler is `@HttpCode(204)` and returns no body.
   */
  async workflowEdgeDelete(workflowId: string, edgeId: string): Promise<void> {
    await this.http.request<void>("DELETE", `/workflows/${encodeURIComponent(workflowId)}/edges/${encodeURIComponent(edgeId)}`, this.with());
  }
}

/** Generated from `ZWorkflowExecutions` (`contract/workflow-executions.ts`). Mounted at `client.v1.workflowExecutions`. */
export class V1WorkflowExecutions extends V1Resource {
  /**
   * `GET /public/v1/workflows/executions` — contract route `WorkflowExecutionList`.
   */
  async workflowExecutionList(params?: T.WorkflowExecutionListParams): Promise<PageResponse<T.WorkflowExecutionListItem>> {
    return this.http.requestPage<T.WorkflowExecutionListItem>("GET", "/workflows/executions", this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/workflows/:workflowId/executions` — contract route `WorkflowExecutionListForWorkflow`.
   */
  async workflowExecutionListForWorkflow(workflowId: string, params?: T.WorkflowExecutionListForWorkflowParams): Promise<PageResponse<T.WorkflowExecutionListForWorkflowItem>> {
    return this.http.requestPage<T.WorkflowExecutionListForWorkflowItem>("GET", `/workflows/${encodeURIComponent(workflowId)}/executions`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/workflows/executions/poll/:pollingToken` — contract route `WorkflowExecutionPollByToken`.
   */
  async workflowExecutionPollByToken(pollingToken: string): Promise<T.WorkflowExecutionPollByTokenResponse> {
    return this.http.request<T.WorkflowExecutionPollByTokenResponse>("GET", `/workflows/executions/poll/${encodeURIComponent(pollingToken)}`, this.with());
  }

  /**
   * `GET /public/v1/workflows/executions/:executionId/poll` — contract route `WorkflowExecutionPoll`.
   */
  async workflowExecutionPoll(executionId: string): Promise<T.WorkflowExecutionPollResponse> {
    return this.http.request<T.WorkflowExecutionPollResponse>("GET", `/workflows/executions/${encodeURIComponent(executionId)}/poll`, this.with());
  }

  /**
   * `GET /public/v1/workflows/executions/:executionId/diagnose` — contract route `WorkflowExecutionDiagnose`.
   */
  async workflowExecutionDiagnose(executionId: string, params?: T.WorkflowExecutionDiagnoseParams): Promise<T.WorkflowExecutionDiagnoseResponse> {
    return this.http.request<T.WorkflowExecutionDiagnoseResponse>("GET", `/workflows/executions/${encodeURIComponent(executionId)}/diagnose`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/workflows/executions/:executionId` — contract route `WorkflowExecutionGet`.
   */
  async workflowExecutionGet(executionId: string): Promise<T.WorkflowExecutionGetResponse> {
    return this.http.request<T.WorkflowExecutionGetResponse>("GET", `/workflows/executions/${encodeURIComponent(executionId)}`, this.with());
  }

  /**
   * `GET /public/v1/workflows/executions/:executionId/nodes/:nodeId` — contract route `WorkflowExecutionGetNodeResult`.
   */
  async workflowExecutionGetNodeResult(executionId: string, nodeId: string): Promise<T.WorkflowExecutionGetNodeResultResponse> {
    return this.http.request<T.WorkflowExecutionGetNodeResultResponse>("GET", `/workflows/executions/${encodeURIComponent(executionId)}/nodes/${encodeURIComponent(nodeId)}`, this.with());
  }

  /**
   * `GET /public/v1/workflows/executions/:executionId/output` — contract route `WorkflowExecutionGetOutput`.
   */
  async workflowExecutionGetOutput(executionId: string): Promise<T.WorkflowExecutionGetOutputResponse> {
    return this.http.request<T.WorkflowExecutionGetOutputResponse>("GET", `/workflows/executions/${encodeURIComponent(executionId)}/output`, this.with());
  }

  /**
   * `POST /public/v1/workflows/executions/:executionId/nodes/:nodeId/retry` — contract route `WorkflowExecutionRetryNode`.
   */
  async workflowExecutionRetryNode(executionId: string, nodeId: string): Promise<T.WorkflowExecutionRetryNodeResponse> {
    return this.http.request<T.WorkflowExecutionRetryNodeResponse>("POST", `/workflows/executions/${encodeURIComponent(executionId)}/nodes/${encodeURIComponent(nodeId)}/retry`, this.with());
  }

  /**
   * `POST /public/v1/workflows/executions/:executionId/cancel` — contract route `WorkflowExecutionCancel`.
   */
  async workflowExecutionCancel(executionId: string): Promise<T.WorkflowExecutionCancelResponse> {
    return this.http.request<T.WorkflowExecutionCancelResponse>("POST", `/workflows/executions/${encodeURIComponent(executionId)}/cancel`, this.with());
  }

  /**
   * `POST /public/v1/workflows/executions/:executionId/export` — contract route `WorkflowExecutionExport`.
   */
  async workflowExecutionExport(executionId: string): Promise<T.WorkflowExecutionExportResponse> {
    return this.http.request<T.WorkflowExecutionExportResponse>("POST", `/workflows/executions/${encodeURIComponent(executionId)}/export`, this.with());
  }
}

/** Generated from `ZWorkflowNodes` (`contract/workflow-nodes.ts`). Mounted at `client.v1.workflowNodes`. */
export class V1WorkflowNodes extends V1Resource {
  /**
   * `POST /public/v1/workflows/:workflowId/nodes` — contract route `WorkflowNodeCreate`.
   */
  async workflowNodeCreate(workflowId: string, body: T.WorkflowNodeCreateBody): Promise<T.WorkflowNodeCreateResponse> {
    return this.http.request<T.WorkflowNodeCreateResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/nodes`, this.with({ body }));
  }

  /**
   * `GET /public/v1/workflows/:workflowId/nodes/:nodeId` — contract route `WorkflowNodeGet`.
   */
  async workflowNodeGet(workflowId: string, nodeId: string): Promise<T.WorkflowNodeGetResponse> {
    return this.http.request<T.WorkflowNodeGetResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}`, this.with());
  }

  /**
   * `PATCH /public/v1/workflows/:workflowId/nodes/:nodeId` — contract route `WorkflowNodeUpdate`.
   */
  async workflowNodeUpdate(workflowId: string, nodeId: string, body?: T.WorkflowNodeUpdateBody): Promise<T.WorkflowNodeUpdateResponse> {
    return this.http.request<T.WorkflowNodeUpdateResponse>("PATCH", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/workflows/:workflowId/nodes/:nodeId` — contract route `WorkflowNodeDelete`.
   */
  async workflowNodeDelete(workflowId: string, nodeId: string): Promise<T.WorkflowNodeDeleteResponse> {
    return this.http.request<T.WorkflowNodeDeleteResponse>("DELETE", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}`, this.with());
  }

  /**
   * `POST /public/v1/workflows/:workflowId/nodes/:nodeId/reload-props` — contract route `WorkflowNodeReloadProps`.
   */
  async workflowNodeReloadProps(workflowId: string, nodeId: string, body?: T.WorkflowNodeReloadPropsBody): Promise<T.WorkflowNodeReloadPropsResponse> {
    return this.http.request<T.WorkflowNodeReloadPropsResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/reload-props`, this.with({ body }));
  }

  /**
   * `PUT /public/v1/workflows/:workflowId/trigger` — contract route `WorkflowNodeReplaceTrigger`.
   */
  async workflowNodeReplaceTrigger(workflowId: string, body: T.WorkflowNodeReplaceTriggerBody): Promise<T.WorkflowNodeReplaceTriggerResponse> {
    return this.http.request<T.WorkflowNodeReplaceTriggerResponse>("PUT", `/workflows/${encodeURIComponent(workflowId)}/trigger`, this.with({ body }));
  }

  /**
   * `GET /public/v1/workflows/:workflowId/nodes/:nodeId/branches` — contract route `WorkflowNodeListBranches`.
   */
  async workflowNodeListBranches(workflowId: string, nodeId: string): Promise<T.WorkflowNodeListBranchesResponse> {
    return this.http.request<T.WorkflowNodeListBranchesResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/branches`, this.with());
  }

  /**
   * `POST /public/v1/workflows/:workflowId/nodes/:nodeId/branches` — contract route `WorkflowNodeCreateBranch`.
   */
  async workflowNodeCreateBranch(workflowId: string, nodeId: string, body: T.WorkflowNodeCreateBranchBody): Promise<T.WorkflowNodeCreateBranchResponse> {
    return this.http.request<T.WorkflowNodeCreateBranchResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/branches`, this.with({ body }));
  }

  /**
   * `PATCH /public/v1/workflows/:workflowId/nodes/:nodeId/branches/:branchId` — contract route `WorkflowNodeUpdateBranch`.
   */
  async workflowNodeUpdateBranch(workflowId: string, nodeId: string, branchId: string, body?: T.WorkflowNodeUpdateBranchBody): Promise<T.WorkflowNodeUpdateBranchResponse> {
    return this.http.request<T.WorkflowNodeUpdateBranchResponse>("PATCH", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/branches/${encodeURIComponent(branchId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/workflows/:workflowId/nodes/:nodeId/branches/:branchId` — contract route `WorkflowNodeDeleteBranch`.
   *
   * Resolves with no value: 204 No Content — no response payload.
   */
  async workflowNodeDeleteBranch(workflowId: string, nodeId: string, branchId: string): Promise<void> {
    await this.http.request<void>("DELETE", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/branches/${encodeURIComponent(branchId)}`, this.with());
  }
}

/** Generated from `ZWorkflowOverview` (`contract/workflow-overview.ts`). Mounted at `client.v1.workflowOverview`. */
export class V1WorkflowOverview extends V1Resource {
  /**
   * `GET /public/v1/workflows/:workflowId/overview` — contract route `WorkflowOverviewGet`.
   */
  async workflowOverviewGet(workflowId: string): Promise<T.WorkflowOverviewGetResponse> {
    return this.http.request<T.WorkflowOverviewGetResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/overview`, this.with());
  }

  /**
   * `POST /public/v1/workflows/:workflowId/layout` — contract route `WorkflowOverviewLayout`.
   */
  async workflowOverviewLayout(workflowId: string): Promise<T.WorkflowOverviewLayoutResponse> {
    return this.http.request<T.WorkflowOverviewLayoutResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/layout`, this.with());
  }

  /**
   * `GET /public/v1/workflows/:workflowId/nodes/:nodeId/available-variables` — contract route `WorkflowOverviewGetAvailableVariables`.
   */
  async workflowOverviewGetAvailableVariables(workflowId: string, nodeId: string): Promise<T.WorkflowOverviewGetAvailableVariablesResponse> {
    return this.http.request<T.WorkflowOverviewGetAvailableVariablesResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/available-variables`, this.with());
  }

  /**
   * `GET /public/v1/workflows/:workflowId/nodes/:nodeId/output-format` — contract route `WorkflowOverviewGetOutputFormat`.
   */
  async workflowOverviewGetOutputFormat(workflowId: string, nodeId: string): Promise<T.WorkflowOverviewGetOutputFormatResponse> {
    return this.http.request<T.WorkflowOverviewGetOutputFormatResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/output-format`, this.with());
  }

  /**
   * `GET /public/v1/workflows/:workflowId/nodes/:nodeId/validate-variables` — contract route `WorkflowOverviewValidateNodeVariables`.
   */
  async workflowOverviewValidateNodeVariables(workflowId: string, nodeId: string): Promise<T.WorkflowOverviewValidateNodeVariablesResponse> {
    return this.http.request<T.WorkflowOverviewValidateNodeVariablesResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/validate-variables`, this.with());
  }

  /**
   * `GET /public/v1/workflows/:workflowId/validate` — contract route `WorkflowOverviewValidate`.
   */
  async workflowOverviewValidate(workflowId: string): Promise<T.WorkflowOverviewValidateResponse> {
    return this.http.request<T.WorkflowOverviewValidateResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/validate`, this.with());
  }
}

/** Generated from `ZWorkflowTesting` (`contract/workflow-testing.ts`). Mounted at `client.v1.workflowTesting`. */
export class V1WorkflowTesting extends V1Resource {
  /**
   * `POST /public/v1/workflows/:workflowId/nodes/:nodeId/test` — contract route `WorkflowTestingTestNode`.
   *
   * Waits up to `LONG_RUNNING_TIMEOUT_MS`: runs the node and answers with its output.
   */
  async workflowTestingTestNode(workflowId: string, nodeId: string, body?: T.WorkflowTestingTestNodeBody): Promise<T.WorkflowTestingTestNodeResponse> {
    return this.http.request<T.WorkflowTestingTestNodeResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/test`, this.withLongDeadline({ body }));
  }

  /**
   * `GET /public/v1/workflows/:workflowId/nodes/:nodeId/test-payload` — contract route `WorkflowTestingGetWebhookTestPayload`.
   */
  async workflowTestingGetWebhookTestPayload(workflowId: string, nodeId: string): Promise<T.WorkflowTestingGetWebhookTestPayloadResponse> {
    return this.http.request<T.WorkflowTestingGetWebhookTestPayloadResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/test-payload`, this.with());
  }

  /**
   * `POST /public/v1/workflows/:workflowId/test` — contract route `WorkflowTestingTestWorkflow`.
   */
  async workflowTestingTestWorkflow(workflowId: string, body?: T.WorkflowTestingTestWorkflowBody): Promise<T.WorkflowTestingTestWorkflowResponse> {
    return this.http.request<T.WorkflowTestingTestWorkflowResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/test`, this.with({ body }));
  }

  /**
   * `GET /public/v1/workflows/:workflowId/executions/:executionId` — contract route `WorkflowTestingGetExecutionStatus`.
   */
  async workflowTestingGetExecutionStatus(workflowId: string, executionId: string): Promise<T.WorkflowTestingGetExecutionStatusResponse> {
    return this.http.request<T.WorkflowTestingGetExecutionStatusResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/executions/${encodeURIComponent(executionId)}`, this.with());
  }

  /**
   * `GET /public/v1/workflows/:workflowId/executions/:executionId/nodes/:nodeId` — contract route `WorkflowTestingGetNodeExecutionResult`.
   */
  async workflowTestingGetNodeExecutionResult(workflowId: string, executionId: string, nodeId: string): Promise<T.WorkflowTestingGetNodeExecutionResultResponse> {
    return this.http.request<T.WorkflowTestingGetNodeExecutionResultResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/executions/${encodeURIComponent(executionId)}/nodes/${encodeURIComponent(nodeId)}`, this.with());
  }

  /**
   * `POST /public/v1/workflows/:workflowId/executions/:executionId/stop` — contract route `WorkflowTestingStopExecution`.
   */
  async workflowTestingStopExecution(workflowId: string, executionId: string): Promise<T.WorkflowTestingStopExecutionResponse> {
    return this.http.request<T.WorkflowTestingStopExecutionResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/executions/${encodeURIComponent(executionId)}/stop`, this.with());
  }
}

/** Generated from `ZWorkflows` (`contract/workflows.ts`). Mounted at `client.v1.workflows`. */
export class V1Workflows extends V1Resource {
  /**
   * `GET /public/v1/workflows` — contract route `WorkflowList`.
   */
  async workflowList(params?: T.WorkflowListParams): Promise<PageResponse<T.WorkflowListItem>> {
    return this.http.requestPage<T.WorkflowListItem>("GET", "/workflows", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/workflows` — contract route `WorkflowCreate`.
   */
  async workflowCreate(body: T.WorkflowCreateBody): Promise<T.WorkflowCreateResponse> {
    return this.http.request<T.WorkflowCreateResponse>("POST", "/workflows", this.with({ body }));
  }

  /**
   * `GET /public/v1/workflows/:workflowId` — contract route `WorkflowGet`.
   */
  async workflowGet(workflowId: string): Promise<T.WorkflowGetResponse> {
    return this.http.request<T.WorkflowGetResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}`, this.with());
  }

  /**
   * `GET /public/v1/workflows/:workflowId/usage` — contract route `WorkflowUsage`.
   */
  async workflowUsage(workflowId: string): Promise<T.WorkflowUsageResponse> {
    return this.http.request<T.WorkflowUsageResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/usage`, this.with());
  }

  /**
   * `PATCH /public/v1/workflows/:workflowId` — contract route `WorkflowUpdate`.
   */
  async workflowUpdate(workflowId: string, body?: T.WorkflowUpdateBody): Promise<T.WorkflowUpdateResponse> {
    return this.http.request<T.WorkflowUpdateResponse>("PATCH", `/workflows/${encodeURIComponent(workflowId)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/workflows/:workflowId` — contract route `WorkflowDelete`.
   */
  async workflowDelete(workflowId: string): Promise<T.WorkflowDeleteResponse> {
    return this.http.request<T.WorkflowDeleteResponse>("DELETE", `/workflows/${encodeURIComponent(workflowId)}`, this.with());
  }

  /**
   * `POST /public/v1/workflows/:workflowId/icon` — contract route `WorkflowUploadIcon`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async workflowUploadIcon(workflowId: string, file: Blob, fileName?: string): Promise<T.WorkflowUploadIconResponse> {
    return this.http.request<T.WorkflowUploadIconResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/icon`, this.withUploadDeadline({ body: toFormData("file", [{ file, fileName }], undefined) }));
  }

  /**
   * `POST /public/v1/workflows/:workflowId/publish` — contract route `WorkflowPublish`.
   */
  async workflowPublish(workflowId: string): Promise<T.WorkflowPublishResponse> {
    return this.http.request<T.WorkflowPublishResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/publish`, this.with());
  }

  /**
   * `POST /public/v1/workflows/:workflowId/unpublish` — contract route `WorkflowUnpublish`.
   */
  async workflowUnpublish(workflowId: string): Promise<T.WorkflowUnpublishResponse> {
    return this.http.request<T.WorkflowUnpublishResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/unpublish`, this.with());
  }

  /**
   * `POST /public/v1/workflows/:workflowId/duplicate` — contract route `WorkflowDuplicate`.
   */
  async workflowDuplicate(workflowId: string): Promise<T.WorkflowDuplicateResponse> {
    return this.http.request<T.WorkflowDuplicateResponse>("POST", `/workflows/${encodeURIComponent(workflowId)}/duplicate`, this.with());
  }

  /**
   * `GET /public/v1/workflows/:workflowId/nodes/:nodeId/webhook-secret` — contract route `WorkflowGetWebhookSecret`.
   */
  async workflowGetWebhookSecret(workflowId: string, nodeId: string): Promise<T.WorkflowGetWebhookSecretResponse> {
    return this.http.request<T.WorkflowGetWebhookSecretResponse>("GET", `/workflows/${encodeURIComponent(workflowId)}/nodes/${encodeURIComponent(nodeId)}/webhook-secret`, this.with());
  }
}

/** Generated from `ZWorkspaces` (`contract/workspaces.ts`). Mounted at `client.v1.workspaces`. */
export class V1Workspaces extends V1Resource {
  /**
   * `GET /public/v1/workspaces` — contract route `WorkspaceList`.
   */
  async workspaceList(params?: T.WorkspaceListParams): Promise<T.WorkspaceListResponse> {
    return this.http.request<T.WorkspaceListResponse>("GET", "/workspaces", this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/workspaces` — contract route `WorkspaceCreate`.
   */
  async workspaceCreate(body: T.WorkspaceCreateBody): Promise<T.WorkspaceCreateResponse> {
    return this.http.request<T.WorkspaceCreateResponse>("POST", "/workspaces", this.with({ body }));
  }

  /**
   * `PATCH /public/v1/workspaces/:slug` — contract route `WorkspaceRename`.
   */
  async workspaceRename(slug: string, body: T.WorkspaceRenameBody): Promise<T.WorkspaceRenameResponse> {
    return this.http.request<T.WorkspaceRenameResponse>("PATCH", `/workspaces/${encodeURIComponent(slug)}`, this.with({ body }));
  }

  /**
   * `DELETE /public/v1/workspaces/:slug` — contract route `WorkspaceDelete`.
   */
  async workspaceDelete(slug: string): Promise<T.WorkspaceDeleteResponse> {
    return this.http.request<T.WorkspaceDeleteResponse>("DELETE", `/workspaces/${encodeURIComponent(slug)}`, this.with());
  }

  /**
   * `GET /public/v1/workspaces/:slug/files` — contract route `WorkspaceListFolder`.
   */
  async workspaceListFolder(slug: string, params?: T.WorkspaceListFolderParams): Promise<T.WorkspaceListFolderResponse> {
    return this.http.request<T.WorkspaceListFolderResponse>("GET", `/workspaces/${encodeURIComponent(slug)}/files`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/workspaces/:slug/file` — contract route `WorkspaceGetFile`.
   */
  async workspaceGetFile(slug: string, params: T.WorkspaceGetFileParams): Promise<T.WorkspaceGetFileResponse> {
    return this.http.request<T.WorkspaceGetFileResponse>("GET", `/workspaces/${encodeURIComponent(slug)}/file`, this.with({ query: toQuery(params) }));
  }

  /**
   * `GET /public/v1/workspaces/:slug/folder-archive` — contract route `WorkspaceFolderArchive`.
   *
   * Returns the undecoded `Response` (application/zip); the caller owns its body.
   */
  async workspaceFolderArchive(slug: string, params?: T.WorkspaceFolderArchiveParams): Promise<Response> {
    return this.http.openStream("GET", `/workspaces/${encodeURIComponent(slug)}/folder-archive`, this.with({ query: toQuery(params) }), "application/zip");
  }

  /**
   * `GET /public/v1/workspaces/:slug/search` — contract route `WorkspaceSearch`.
   */
  async workspaceSearch(slug: string, params?: T.WorkspaceSearchParams): Promise<T.WorkspaceSearchResponse> {
    return this.http.request<T.WorkspaceSearchResponse>("GET", `/workspaces/${encodeURIComponent(slug)}/search`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/workspaces/:slug/restore` — contract route `WorkspaceRestore`.
   */
  async workspaceRestore(slug: string, body: T.WorkspaceRestoreBody): Promise<T.WorkspaceRestoreResponse> {
    return this.http.request<T.WorkspaceRestoreResponse>("POST", `/workspaces/${encodeURIComponent(slug)}/restore`, this.with({ body }));
  }

  /**
   * `GET /public/v1/workspaces/:slug/history` — contract route `WorkspaceFileHistory`.
   */
  async workspaceFileHistory(slug: string, params: T.WorkspaceFileHistoryParams): Promise<T.WorkspaceFileHistoryResponse> {
    return this.http.request<T.WorkspaceFileHistoryResponse>("GET", `/workspaces/${encodeURIComponent(slug)}/history`, this.with({ query: toQuery(params) }));
  }

  /**
   * `POST /public/v1/workspaces/:slug/revert` — contract route `WorkspaceRevert`.
   */
  async workspaceRevert(slug: string, body: T.WorkspaceRevertBody): Promise<T.WorkspaceRevertResponse> {
    return this.http.request<T.WorkspaceRevertResponse>("POST", `/workspaces/${encodeURIComponent(slug)}/revert`, this.with({ body }));
  }

  /**
   * `POST /public/v1/workspaces/:slug/upload-batch` — contract route `WorkspaceUploadBatch`.
   *
   * Waits up to `UPLOAD_TIMEOUT_MS`: the multipart body is the work, so its transfer gets the upload deadline.
   */
  async workspaceUploadBatch(slug: string, files: readonly V1UploadFile[], fields: T.WorkspaceUploadBatchBody): Promise<T.WorkspaceUploadBatchResponse> {
    return this.http.request<T.WorkspaceUploadBatchResponse>("POST", `/workspaces/${encodeURIComponent(slug)}/upload-batch`, this.withUploadDeadline({ body: toFormData("files", files, fields) }));
  }

  /**
   * `POST /public/v1/workspaces/:slug/mount-credentials` — contract route `WorkspaceMintMountCredentials`.
   */
  async workspaceMintMountCredentials(slug: string, body?: T.WorkspaceMintMountCredentialsBody): Promise<T.WorkspaceMintMountCredentialsResponse> {
    return this.http.request<T.WorkspaceMintMountCredentialsResponse>("POST", `/workspaces/${encodeURIComponent(slug)}/mount-credentials`, this.with({ body }));
  }
}

/**
 * Every Public API v1 route as a typed method, grouped by contract file.
 * Accessed via `client.v1`.
 *
 * Generated: a route added to the contract appears here on the next
 * regeneration, with its request and response types, and no hand-written step.
 */
export class V1Api {
  /** 11 route(s) from `contract/access-cards.ts`. */
  readonly accessCards: V1AccessCards;
  /** 3 route(s) from `contract/agent-collections.ts`. */
  readonly agentCollections: V1AgentCollections;
  /** 7 route(s) from `contract/agent-folders.ts`. */
  readonly agentFolders: V1AgentFolders;
  /** 5 route(s) from `contract/agent-memory.ts`. */
  readonly agentMemory: V1AgentMemory;
  /** 8 route(s) from `contract/agent-skills.ts`. */
  readonly agentSkills: V1AgentSkills;
  /** 7 route(s) from `contract/agent-tools.ts`. */
  readonly agentTools: V1AgentTools;
  /** 7 route(s) from `contract/agent-versions.ts`. */
  readonly agentVersions: V1AgentVersions;
  /** 3 route(s) from `contract/agent-workspaces.ts`. */
  readonly agentWorkspaces: V1AgentWorkspaces;
  /** 12 route(s) from `contract/agents.ts`. */
  readonly agents: V1Agents;
  /** 8 route(s) from `contract/analytics-reports.ts`. */
  readonly analyticsReports: V1AnalyticsReports;
  /** 5 route(s) from `contract/analytics.ts`. */
  readonly analytics: V1Analytics;
  /** 1 route(s) from `contract/api-key-connections.ts`. */
  readonly apiKeyConnections: V1ApiKeyConnections;
  /** 4 route(s) from `contract/assets.ts`. */
  readonly assets: V1Assets;
  /** 1 route(s) from `contract/avatars.ts`. */
  readonly avatars: V1Avatars;
  /** 6 route(s) from `contract/calls.ts`. */
  readonly calls: V1Calls;
  /** 20 route(s) from `contract/channels.ts`. */
  readonly channels: V1Channels;
  /** 6 route(s) from `contract/chat.ts`. */
  readonly chat: V1Chat;
  /** 2 route(s) from `contract/claude-code-skills.ts`. */
  readonly claudeCodeSkills: V1ClaudeCodeSkills;
  /** 4 route(s) from `contract/cloud-imports.ts`. */
  readonly cloudImports: V1CloudImports;
  /** 16 route(s) from `contract/conversations.ts`. */
  readonly conversations: V1Conversations;
  /** 6 route(s) from `contract/credentials.ts`. */
  readonly credentials: V1Credentials;
  /** 3 route(s) from `contract/cue-transcripts.ts`. */
  readonly cueTranscripts: V1CueTranscripts;
  /** 7 route(s) from `contract/custom-models.ts`. */
  readonly customModels: V1CustomModels;
  /** 7 route(s) from `contract/customers.ts`. */
  readonly customers: V1Customers;
  /** 7 route(s) from `contract/deployment-folders.ts`. */
  readonly deploymentFolders: V1DeploymentFolders;
  /** 1 route(s) from `contract/deployment-profile.ts`. */
  readonly deploymentProfile: V1DeploymentProfile;
  /** 19 route(s) from `contract/deployments.ts`. */
  readonly deployments: V1Deployments;
  /** 1 route(s) from `contract/docs.ts`. */
  readonly docs: V1Docs;
  /** 7 route(s) from `contract/document-template-folders.ts`. */
  readonly documentTemplateFolders: V1DocumentTemplateFolders;
  /** 13 route(s) from `contract/documents.ts`. */
  readonly documents: V1Documents;
  /** 11 route(s) from `contract/emulator.ts`. */
  readonly emulator: V1Emulator;
  /** 12 route(s) from `contract/evaluations.ts`. */
  readonly evaluations: V1Evaluations;
  /** 2 route(s) from `contract/execution-guard.ts`. */
  readonly executionGuard: V1ExecutionGuard;
  /** 7 route(s) from `contract/external-tools.ts`. */
  readonly externalTools: V1ExternalTools;
  /** 1 route(s) from `contract/feature-flags.ts`. */
  readonly featureFlags: V1FeatureFlags;
  /** 10 route(s) from `contract/golden-conversations.ts`. */
  readonly goldenConversations: V1GoldenConversations;
  /** 7 route(s) from `contract/html-message-templates.ts`. */
  readonly htmlMessageTemplates: V1HtmlMessageTemplates;
  /** 1 route(s) from `contract/issues.ts`. */
  readonly issues: V1Issues;
  /** 1 route(s) from `contract/known-issues.ts`. */
  readonly knownIssues: V1KnownIssues;
  /** 4 route(s) from `contract/mcp-servers.ts`. */
  readonly mcpServers: V1McpServers;
  /** 1 route(s) from `contract/mcp.ts`. */
  readonly mcp: V1Mcp;
  /** 4 route(s) from `contract/me.ts`. */
  readonly me: V1Me;
  /** 4 route(s) from `contract/models.ts`. */
  readonly models: V1Models;
  /** 10 route(s) from `contract/permissions.ts`. */
  readonly permissions: V1Permissions;
  /** 5 route(s) from `contract/phone-numbers.ts`. */
  readonly phoneNumbers: V1PhoneNumbers;
  /** 5 route(s) from `contract/prompt-assistant.ts`. */
  readonly promptAssistant: V1PromptAssistant;
  /** 7 route(s) from `contract/prompt-eval-runs.ts`. */
  readonly promptEvalRuns: V1PromptEvalRuns;
  /** 10 route(s) from `contract/prompt-variants.ts`. */
  readonly promptVariants: V1PromptVariants;
  /** 64 route(s) from `contract/roles.ts`. */
  readonly roles: V1Roles;
  /** 2 route(s) from `contract/scores.ts`. */
  readonly scores: V1Scores;
  /** 7 route(s) from `contract/skill-folders.ts`. */
  readonly skillFolders: V1SkillFolders;
  /** 33 route(s) from `contract/skills.ts`. */
  readonly skills: V1Skills;
  /** 10 route(s) from `contract/tickets.ts`. */
  readonly tickets: V1Tickets;
  /** 5 route(s) from `contract/tool-connection.ts`. */
  readonly toolConnection: V1ToolConnection;
  /** 9 route(s) from `contract/tool-discovery.ts`. */
  readonly toolDiscovery: V1ToolDiscovery;
  /** 12 route(s) from `contract/tracing.ts`. */
  readonly tracing: V1Tracing;
  /** 35 route(s) from `contract/tracks.ts`. */
  readonly tracks: V1Tracks;
  /** 6 route(s) from `contract/user-groups.ts`. */
  readonly userGroups: V1UserGroups;
  /** 4 route(s) from `contract/vault.ts`. */
  readonly vault: V1Vault;
  /** 9 route(s) from `contract/vibe.ts`. */
  readonly vibe: V1Vibe;
  /** 2 route(s) from `contract/voices.ts`. */
  readonly voices: V1Voices;
  /** 14 route(s) from `contract/webhook-endpoints.ts`. */
  readonly webhookEndpoints: V1WebhookEndpoints;
  /** 1 route(s) from `contract/workflow-batch.ts`. */
  readonly workflowBatch: V1WorkflowBatch;
  /** 3 route(s) from `contract/workflow-builder.ts`. */
  readonly workflowBuilder: V1WorkflowBuilder;
  /** 2 route(s) from `contract/workflow-edges.ts`. */
  readonly workflowEdges: V1WorkflowEdges;
  /** 11 route(s) from `contract/workflow-executions.ts`. */
  readonly workflowExecutions: V1WorkflowExecutions;
  /** 10 route(s) from `contract/workflow-nodes.ts`. */
  readonly workflowNodes: V1WorkflowNodes;
  /** 6 route(s) from `contract/workflow-overview.ts`. */
  readonly workflowOverview: V1WorkflowOverview;
  /** 6 route(s) from `contract/workflow-testing.ts`. */
  readonly workflowTesting: V1WorkflowTesting;
  /** 11 route(s) from `contract/workflows.ts`. */
  readonly workflows: V1Workflows;
  /** 13 route(s) from `contract/workspaces.ts`. */
  readonly workspaces: V1Workspaces;

  private readonly http: HttpClient;
  private readonly defaults: V1RequestOptions;

  constructor(http: HttpClient, defaults: V1RequestOptions = {}) {
    this.http = http;
    this.defaults = defaults;
    this.accessCards = new V1AccessCards(http, defaults);
    this.agentCollections = new V1AgentCollections(http, defaults);
    this.agentFolders = new V1AgentFolders(http, defaults);
    this.agentMemory = new V1AgentMemory(http, defaults);
    this.agentSkills = new V1AgentSkills(http, defaults);
    this.agentTools = new V1AgentTools(http, defaults);
    this.agentVersions = new V1AgentVersions(http, defaults);
    this.agentWorkspaces = new V1AgentWorkspaces(http, defaults);
    this.agents = new V1Agents(http, defaults);
    this.analyticsReports = new V1AnalyticsReports(http, defaults);
    this.analytics = new V1Analytics(http, defaults);
    this.apiKeyConnections = new V1ApiKeyConnections(http, defaults);
    this.assets = new V1Assets(http, defaults);
    this.avatars = new V1Avatars(http, defaults);
    this.calls = new V1Calls(http, defaults);
    this.channels = new V1Channels(http, defaults);
    this.chat = new V1Chat(http, defaults);
    this.claudeCodeSkills = new V1ClaudeCodeSkills(http, defaults);
    this.cloudImports = new V1CloudImports(http, defaults);
    this.conversations = new V1Conversations(http, defaults);
    this.credentials = new V1Credentials(http, defaults);
    this.cueTranscripts = new V1CueTranscripts(http, defaults);
    this.customModels = new V1CustomModels(http, defaults);
    this.customers = new V1Customers(http, defaults);
    this.deploymentFolders = new V1DeploymentFolders(http, defaults);
    this.deploymentProfile = new V1DeploymentProfile(http, defaults);
    this.deployments = new V1Deployments(http, defaults);
    this.docs = new V1Docs(http, defaults);
    this.documentTemplateFolders = new V1DocumentTemplateFolders(http, defaults);
    this.documents = new V1Documents(http, defaults);
    this.emulator = new V1Emulator(http, defaults);
    this.evaluations = new V1Evaluations(http, defaults);
    this.executionGuard = new V1ExecutionGuard(http, defaults);
    this.externalTools = new V1ExternalTools(http, defaults);
    this.featureFlags = new V1FeatureFlags(http, defaults);
    this.goldenConversations = new V1GoldenConversations(http, defaults);
    this.htmlMessageTemplates = new V1HtmlMessageTemplates(http, defaults);
    this.issues = new V1Issues(http, defaults);
    this.knownIssues = new V1KnownIssues(http, defaults);
    this.mcpServers = new V1McpServers(http, defaults);
    this.mcp = new V1Mcp(http, defaults);
    this.me = new V1Me(http, defaults);
    this.models = new V1Models(http, defaults);
    this.permissions = new V1Permissions(http, defaults);
    this.phoneNumbers = new V1PhoneNumbers(http, defaults);
    this.promptAssistant = new V1PromptAssistant(http, defaults);
    this.promptEvalRuns = new V1PromptEvalRuns(http, defaults);
    this.promptVariants = new V1PromptVariants(http, defaults);
    this.roles = new V1Roles(http, defaults);
    this.scores = new V1Scores(http, defaults);
    this.skillFolders = new V1SkillFolders(http, defaults);
    this.skills = new V1Skills(http, defaults);
    this.tickets = new V1Tickets(http, defaults);
    this.toolConnection = new V1ToolConnection(http, defaults);
    this.toolDiscovery = new V1ToolDiscovery(http, defaults);
    this.tracing = new V1Tracing(http, defaults);
    this.tracks = new V1Tracks(http, defaults);
    this.userGroups = new V1UserGroups(http, defaults);
    this.vault = new V1Vault(http, defaults);
    this.vibe = new V1Vibe(http, defaults);
    this.voices = new V1Voices(http, defaults);
    this.webhookEndpoints = new V1WebhookEndpoints(http, defaults);
    this.workflowBatch = new V1WorkflowBatch(http, defaults);
    this.workflowBuilder = new V1WorkflowBuilder(http, defaults);
    this.workflowEdges = new V1WorkflowEdges(http, defaults);
    this.workflowExecutions = new V1WorkflowExecutions(http, defaults);
    this.workflowNodes = new V1WorkflowNodes(http, defaults);
    this.workflowOverview = new V1WorkflowOverview(http, defaults);
    this.workflowTesting = new V1WorkflowTesting(http, defaults);
    this.workflows = new V1Workflows(http, defaults);
    this.workspaces = new V1Workspaces(http, defaults);
  }

  /**
   * The same client with request options bound onto every call it makes —
   * `client.v1.withRequestOptions({ chatSessionToken }).chat.chatTurnStatus(…)`.
   * Options already bound stay underneath the new ones; the receiver is not changed.
   */
  withRequestOptions(options: V1RequestOptions): V1Api {
    return new V1Api(this.http, mergeRequestOptions(this.defaults, options));
  }
}
