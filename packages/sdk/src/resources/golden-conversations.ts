import type {
  AcceptGoldenCandidateBody,
  AddGoldenUserTurnBody,
  CreateGoldenConversationBody,
  DeleteGoldenConversationResult,
  GenerateGoldenCandidateResult,
  GoldenConversation,
  GoldenConversationDetail,
  GoldenTurn,
  ListGoldenConversationsParams,
  SetGoldenCheckpointBody,
  SetGoldenTurnContentBody
} from "../types/golden-conversations";
import { V1GoldenConversations } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * GOLDEN CONVERSATIONS — authoring. Accessed via `client.goldenConversations`.
 *
 * ## The authoring loop
 *
 * `create` (optionally naming a variant — its tip becomes the authoring
 * version) → `addUserTurn` → `generate` → `accept` (or `accept` with content =
 * accept-with-edit; or `generate` again to regenerate). Then curate:
 * `setTurnContent`, `setCheckpoint`, and `ready` once at least one checkpoint
 * exists.
 *
 * ## 🔴 `generate` runs the real agent
 *
 * A fresh ephemeral emulator session per call, seeded with the golden prefix;
 * tools execute LIVE, and the call blocks for the full agent turn — budget
 * your HTTP timeout accordingly (a tool-augmented turn can exceed 30s).
 */
export class GoldenConversationsResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1GoldenConversations(this.http);

  /** Create an empty DRAFT conversation bound to one agent+deployment pair. */
  async create(body: CreateGoldenConversationBody): Promise<GoldenConversation> {
    return this.v1.goldenConversationCreate(body);
  }

  /** The org's golden conversations, newest first. */
  async list(params?: ListGoldenConversationsParams): Promise<GoldenConversation[]> {
    return this.v1.goldenConversationList(params);
  }

  /** One conversation with its full turn list, ordered by index. */
  async get(conversationId: string): Promise<GoldenConversationDetail> {
    return this.v1.goldenConversationGet(conversationId);
  }

  /** Hard-delete a conversation; its turns cascade. */
  async delete(conversationId: string): Promise<DeleteGoldenConversationResult> {
    return this.v1.goldenConversationDelete(conversationId);
  }

  /** Append a USER turn. Clears any pending candidate (it is stale now). */
  async addUserTurn(conversationId: string, body: AddGoldenUserTurnBody): Promise<GoldenTurn> {
    return this.v1.goldenConversationAddUserTurn(conversationId, body);
  }

  /**
   * Replay-then-generate a candidate for the last user message. Calling it
   * again regenerates in a NEW session — no state carries over.
   */
  async generate(conversationId: string): Promise<GenerateGoldenCandidateResult> {
    return this.v1.goldenConversationGenerate(conversationId);
  }

  /**
   * Accept the pending candidate as a golden AGENT turn (checkpoint ON by
   * default). With `content`, your text is stored and the turn flagged edited.
   */
  async accept(conversationId: string, body?: AcceptGoldenCandidateBody): Promise<GoldenTurn> {
    return this.v1.goldenConversationAccept(conversationId, body);
  }

  /** Replace an existing AGENT turn's golden content (flags it edited). */
  async setTurnContent(
    conversationId: string,
    index: number,
    body: SetGoldenTurnContentBody
  ): Promise<GoldenTurn> {
    return this.v1.goldenConversationSetTurnContent(conversationId, index, body);
  }

  /** Toggle an AGENT turn's checkpoint flag; optionally attach criteria. */
  async setCheckpoint(
    conversationId: string,
    index: number,
    body: SetGoldenCheckpointBody
  ): Promise<GoldenTurn> {
    return this.v1.goldenConversationSetCheckpoint(conversationId, index, body);
  }

  /** DRAFT → READY. Requires at least one checkpoint. */
  async ready(conversationId: string): Promise<GoldenConversation> {
    return this.v1.goldenConversationReady(conversationId);
  }
}
