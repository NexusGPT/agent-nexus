import type {
  AccessCard,
  AccessCardWithCredential,
  AvailableActionsResponse,
  CreateAccessCardBody,
  DeleteAccessCardResponse,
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

  async delete(accessCardId: string): Promise<DeleteAccessCardResponse> {
    return this.v1.accessCardDelete(accessCardId);
  }

  async availableActions(credentialId: string): Promise<AvailableActionsResponse> {
    return this.v1.accessCardAvailableActions({ credentialId });
  }
}
