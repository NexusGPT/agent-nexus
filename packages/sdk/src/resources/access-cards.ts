import type {
  AccessCard,
  AccessCardRequest,
  AccessCardWithCredential,
  AvailableActionsResponse,
  CreateAccessCardBody,
  DeleteAccessCardResponse,
  DuplicateAccessCardBody,
  ListAccessCardRequestsParams,
  ListAccessCardsParams,
  UpdateAccessCardBody
} from "../types/access-cards";
import { V1AccessCards } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

export class AccessCardsResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1AccessCards(this.http);

  /**
   * Every access card the caller can see across the organization. Without `toolId`, derived
   * cards only; with it, the tool's master cards too.
   */
  async list(params?: ListAccessCardsParams): Promise<{ accessCards: AccessCardWithCredential[] }> {
    return this.v1.accessCardList(params);
  }

  async listByCredential(credentialId: string): Promise<{ accessCards: AccessCard[] }> {
    return this.v1.accessCardListByCredential(credentialId);
  }

  async create(credentialId: string, body: CreateAccessCardBody): Promise<AccessCard> {
    return this.v1.accessCardCreate(credentialId, body);
  }

  async get(accessCardId: string): Promise<AccessCard> {
    return this.v1.accessCardGet(accessCardId);
  }

  async update(accessCardId: string, body: UpdateAccessCardBody): Promise<AccessCard> {
    return this.v1.accessCardUpdate(accessCardId, body);
  }

  /**
   * Copy a card into a new one on the same credential, with its rules, variables, description and
   * colour. The master card cannot be copied — that request is a 400.
   */
  async duplicate(accessCardId: string, body: DuplicateAccessCardBody = {}): Promise<AccessCard> {
    return this.v1.accessCardDuplicate(accessCardId, body);
  }

  async delete(accessCardId: string): Promise<DeleteAccessCardResponse> {
    return this.v1.accessCardDelete(accessCardId);
  }

  async availableActions(credentialId: string): Promise<AvailableActionsResponse> {
    return this.v1.accessCardAvailableActions({ credentialId });
  }

  /**
   * The requests members made to hold this card, optionally narrowed to one `status`.
   * Needs the `access_cards:read` scope.
   */
  async listRequests(
    accessCardId: string,
    params?: ListAccessCardRequestsParams
  ): Promise<{ requests: AccessCardRequest[] }> {
    return this.v1.accessCardRequestList(accessCardId, params);
  }

  /**
   * Approve a pending hold request, which shares the card with the member who asked for it.
   * Needs the `access_cards:write` scope. The client sends an `Idempotency-Key` on its own, so a
   * retried approval is answered with the first one's result instead of being applied twice.
   */
  async approveRequest(accessCardId: string, requestId: string): Promise<AccessCardRequest> {
    return this.v1.accessCardRequestApprove(accessCardId, requestId);
  }

  /**
   * Decline a pending hold request; the card is not shared. Needs the `access_cards:write`
   * scope, and is keyed for safe retry the same way as {@link approveRequest}.
   */
  async declineRequest(accessCardId: string, requestId: string): Promise<AccessCardRequest> {
    return this.v1.accessCardRequestDecline(accessCardId, requestId);
  }
}
