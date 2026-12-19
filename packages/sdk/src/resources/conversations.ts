import type { PageResponse } from "../types/common";
import type {
  AddConversationCommentBody,
  CallRecordingDownload,
  ConversationComment,
  ConversationDetail,
  ConversationSummary,
  GetConversationParams,
  GetMessagesParams,
  GetMessagesResult,
  ListConversationsParams,
  SearchConversationsParams,
  SendAgentMessageBody,
  SendWhatsappTemplateBody,
  SetAssignedUsersBody,
  UpdateConversationMetadataBody,
  UpdateConversationStatusesBody,
  UpdateConversationTopicBody
} from "../types/conversations";
import { V1Calls, V1Conversations } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

export class ConversationsResource extends BaseResource {
  // Kept hand-written, because their types and the contract's disagree: `list`, `get`,
  // `getMessages`, `updateStatuses`, `setAssignedUsers`, `updateTopic` and `updateMetadata`.
  private readonly v1 = new V1Conversations(this.http);
  private readonly v1Calls = new V1Calls(this.http);

  async list(params?: ListConversationsParams): Promise<PageResponse<ConversationSummary>> {
    return this.http.requestPage<ConversationSummary>("GET", "/conversations", {
      query: params as Record<string, string | number | boolean | string[] | number[] | undefined>
    });
  }

  async get(conversationId: string, params?: GetConversationParams): Promise<ConversationDetail> {
    return this.http.request<ConversationDetail>("GET", `/conversations/${conversationId}`, {
      query: params as Record<string, string | undefined> | undefined
    });
  }

  /**
   * Search conversations by topic and message content.
   *
   * ⚠️ BOUNDED, AND THIS METHOD CANNOT TELL YOU WHEN IT CUT. `limit` defaults to
   * 50 and caps at 100. The HTTP response carries `meta.hasMore`, but `search`
   * returns `data` only — so a result of exactly `limit` items may be a truncated
   * page and looks identical to a complete one.
   *
   * Until this returns the flag, treat a full page as possibly incomplete: raise
   * `limit`, or narrow the query. {@link ConversationsResource.getMessages}
   * returns `hasMore` because its result type carries it.
   */
  async search(params: SearchConversationsParams): Promise<ConversationSummary[]> {
    return this.v1.conversationSearch(params);
  }

  /**
   * Page with `nextBefore`, not with the oldest message you received: under
   * `visibleOnly` the page is filtered after it is read, so it can come back
   * short or empty while older messages remain — and an agent loop writes
   * several rows per millisecond, which only the server's composite cursor can
   * step through without dropping any. Pass it back verbatim; it is opaque.
   */
  async getMessages(
    conversationId: string,
    params?: GetMessagesParams
  ): Promise<GetMessagesResult> {
    return this.http.request<GetMessagesResult>(
      "GET",
      `/conversations/${conversationId}/messages`,
      { query: params as Record<string, string | number | boolean | undefined> }
    );
  }

  async getComments(conversationId: string): Promise<{ comments: ConversationComment[] }> {
    return this.v1.conversationListComments(conversationId);
  }

  async getAssignedUsers(
    conversationId: string
  ): Promise<{ userIds: string[]; responseHandling: string }> {
    return this.v1.conversationGetAssignedUsers(conversationId);
  }

  async updateStatuses(
    conversationId: string,
    body: UpdateConversationStatusesBody
  ): Promise<ConversationDetail> {
    return this.http.request<ConversationDetail>(
      "PATCH",
      `/conversations/${conversationId}/statuses`,
      { body }
    );
  }

  async setAssignedUsers(
    conversationId: string,
    body: SetAssignedUsersBody
  ): Promise<ConversationDetail> {
    return this.http.request<ConversationDetail>(
      "PUT",
      `/conversations/${conversationId}/assigned-users`,
      { body }
    );
  }

  async updateTopic(
    conversationId: string,
    body: UpdateConversationTopicBody
  ): Promise<ConversationDetail> {
    return this.http.request<ConversationDetail>(
      "PATCH",
      `/conversations/${conversationId}/topic`,
      { body }
    );
  }

  /**
   * A short-lived download URL for a call's recording. `callSid` is the
   * `call.callSid` the `call.ended` event carries — that event's `recording.url`
   * is this same endpoint. Throws a 404 error when the call has no recording.
   */
  async getCallRecording(callSid: string): Promise<CallRecordingDownload> {
    return this.v1Calls.callRecordingGet(callSid);
  }

  async getMetadata(conversationId: string): Promise<{ metadata: Record<string, unknown> }> {
    return this.v1.conversationGetMetadata(conversationId);
  }

  async updateMetadata(
    conversationId: string,
    body: UpdateConversationMetadataBody
  ): Promise<ConversationDetail> {
    return this.http.request<ConversationDetail>(
      "PATCH",
      `/conversations/${conversationId}/metadata`,
      { body }
    );
  }

  async addComment(
    conversationId: string,
    body: AddConversationCommentBody
  ): Promise<ConversationComment> {
    return this.v1.conversationAddComment(conversationId, body);
  }

  async sendAgentMessage(
    conversationId: string,
    body: SendAgentMessageBody
  ): Promise<{ success: true; messageId: string }> {
    return this.v1.conversationSendAgentMessage(conversationId, body);
  }

  async sendWhatsappTemplate(
    conversationId: string,
    body: SendWhatsappTemplateBody
  ): Promise<{ success: boolean; messageId: string; status?: string }> {
    return this.v1.conversationSendWhatsappTemplate(conversationId, body);
  }

  async markAsRead(conversationId: string): Promise<{ success: boolean }> {
    return this.v1.conversationMarkAsRead(conversationId);
  }

  async close(conversationId: string): Promise<{ id: string; deleted: boolean }> {
    return this.v1.conversationClose(conversationId);
  }
}
