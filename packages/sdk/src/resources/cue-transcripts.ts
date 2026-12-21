import { readBody } from "../http-client";
import type { PageResponse } from "../types/common";
import type {
  CueConversationSummary,
  CueTranscriptDocument,
  ExportCueTranscriptsParams,
  ListCueConversationsParams
} from "../types/cue-transcripts";
import { V1CueTranscripts } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * Cue transcript export — the full JSON log of every Cue conversation and every
 * subagent it spawned.
 *
 * Read-only. The API surface behind it carries one scope, `cue_transcripts:read`.
 */
export class CueTranscriptsResource extends BaseResource {
  private readonly v1 = new V1CueTranscripts(this.http);

  /**
   * The discovery list: which conversations exist in a date window and how big
   * each one is, with no transcript content.
   *
   * `startDate` / `endDate` bound the conversation's `updatedAt`, so the same
   * window that scopes a corpus pull also answers "what changed since my last
   * export".
   */
  async listConversations(
    params?: ListCueConversationsParams
  ): Promise<PageResponse<CueConversationSummary>> {
    return this.v1.cueTranscriptsListConversations(params);
  }

  /**
   * One conversation's full transcript: the lead's turns plus the complete
   * transcript of every subagent the session spawned, nested under the tool-use
   * id that spawned it.
   */
  async getTranscript(conversationId: string): Promise<CueTranscriptDocument> {
    return this.v1.cueTranscriptsGetTranscript(conversationId);
  }

  /**
   * The bulk corpus pull: every transcript in a date range, as one string.
   *
   * ⚠️ **The ROUTE streams; this method does not.** It reads the whole response
   * as text before resolving, so a wide date range is held in memory here even
   * though the server wrote it a document at a time. `analytics.exportCsv()` does
   * the same, and it is fine for a scoped window; for a corpus large enough to
   * matter, call `client.v1.cueTranscripts.cueTranscriptsExport()` and consume the
   * `Response` body as a stream — NDJSON is line-delimited precisely so a reader can.
   *
   * Returns NDJSON by default: one `CueTranscriptDocument` per line. Pass
   * `format: "json"` for a single array instead.
   *
   * Rate limited to 5 requests per minute per organization.
   */
  async export(params?: ExportCueTranscriptsParams): Promise<string> {
    // The generated method hands back the raw `Response`; this returns its text.
    return readBody(await this.v1.cueTranscriptsExport(params));
  }
}
