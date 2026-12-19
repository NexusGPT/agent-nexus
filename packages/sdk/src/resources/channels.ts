import type {
  AutoProvisionBody,
  ChannelAutoProvisionResponse,
  ChannelSetupResponse,
  Connection,
  CreateConnectionBody,
  CreatedWhatsAppSender,
  CreatedWhatsAppTemplate,
  CreateWhatsAppSenderBody,
  CreateWhatsAppTemplateBody,
  DeleteWhatsAppTemplateResponse,
  GetTestSendStatusResponse,
  SubmitTemplateApprovalBody,
  SubmitTemplateApprovalResponse,
  TemplateApproval,
  TestSendWhatsAppTemplateBody,
  TestSendWhatsAppTemplateResponse,
  WhatsAppSender,
  WhatsAppTemplate,
  WhatsAppTemplateDetail
} from "../types/channels";
import type { PageResponse } from "../types/common";
import type {
  AvailablePhoneNumber,
  BuyPhoneNumberBody,
  ListPhoneNumbersParams,
  PhoneNumber,
  SearchAvailablePhoneNumbersParams
} from "../types/phone-numbers";
import { V1Channels } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

export class ChannelsResource extends BaseResource {
  // Stay hand-written: `getSetupStatus` and `autoProvision` (their types and the contract's
  // disagree, so the parity census cannot prove a caller safe across the switch);
  // `createConnection` (it sends `{}` when called with no body; the generated method sends none).
  private readonly v1 = new V1Channels(this.http);

  // ===========================================================================
  // Setup Orchestrator
  // ===========================================================================

  async getSetupStatus(type: string): Promise<ChannelSetupResponse> {
    return this.http.request<ChannelSetupResponse>("GET", "/channels/setup", {
      query: { type }
    });
  }

  async autoProvision(body: AutoProvisionBody): Promise<ChannelAutoProvisionResponse> {
    return this.http.request<ChannelAutoProvisionResponse>("POST", "/channels/setup", { body });
  }

  // ===========================================================================
  // Connections
  // ===========================================================================

  async listConnections(): Promise<Connection[]> {
    return this.v1.channelConnectionList();
  }

  async createConnection(body?: CreateConnectionBody): Promise<Connection> {
    return this.http.request<Connection>("POST", "/channels/connections", { body: body ?? {} });
  }

  async getConnection(connectionId: string): Promise<Connection> {
    return this.v1.channelConnectionGet(connectionId);
  }

  // ===========================================================================
  // Phone Numbers (mirrors /phone-numbers under /channels/)
  // ===========================================================================

  /** Mirrors `phoneNumbers.searchAvailable`, including its `limit` default of 5. */
  async searchAvailablePhoneNumbers(
    params: SearchAvailablePhoneNumbersParams
  ): Promise<AvailablePhoneNumber[]> {
    return this.v1.channelPhoneNumberSearchAvailable(params);
  }

  /** Mirrors `phoneNumbers.buy`. Returns the purchased number in its stored form. */
  async buyPhoneNumber(body: BuyPhoneNumberBody): Promise<PhoneNumber> {
    return this.v1.channelPhoneNumberBuy(body);
  }

  /**
   * List the organization's phone numbers, one page at a time. Mirrors
   * `phoneNumbers.list` and is paginated the same way.
   */
  async listPhoneNumbers(params?: ListPhoneNumbersParams): Promise<PageResponse<PhoneNumber>> {
    return this.v1.channelPhoneNumberList(params);
  }

  /** Mirrors `phoneNumbers.get`. */
  async getPhoneNumber(phoneNumberId: string): Promise<PhoneNumber> {
    return this.v1.channelPhoneNumberGet(phoneNumberId);
  }

  // ===========================================================================
  // WhatsApp Senders
  // ===========================================================================

  async listWhatsAppSenders(): Promise<WhatsAppSender[]> {
    return this.v1.channelWhatsappSenderList();
  }

  async createWhatsAppSender(body: CreateWhatsAppSenderBody): Promise<CreatedWhatsAppSender> {
    return this.v1.channelWhatsappSenderCreate(body);
  }

  async getWhatsAppSender(senderId: string): Promise<WhatsAppSender> {
    return this.v1.channelWhatsappSenderGet(senderId);
  }

  // ===========================================================================
  // WhatsApp Templates
  // ===========================================================================

  async listWhatsAppTemplates(params?: { connectionId?: string }): Promise<WhatsAppTemplate[]> {
    return this.v1.channelWhatsappTemplateList(params);
  }

  async createWhatsAppTemplate(body: CreateWhatsAppTemplateBody): Promise<CreatedWhatsAppTemplate> {
    return this.v1.channelWhatsappTemplateCreate(body);
  }

  async getWhatsAppTemplate(templateId: string): Promise<WhatsAppTemplateDetail> {
    return this.v1.channelWhatsappTemplateGet(templateId);
  }

  async deleteWhatsAppTemplate(templateId: string): Promise<DeleteWhatsAppTemplateResponse> {
    return this.v1.channelWhatsappTemplateDelete(templateId);
  }

  async listTemplateApprovals(params?: { connectionId?: string }): Promise<TemplateApproval[]> {
    return this.v1.channelWhatsappTemplateApprovalList(params);
  }

  async submitTemplateApproval(
    body: SubmitTemplateApprovalBody
  ): Promise<SubmitTemplateApprovalResponse> {
    return this.v1.channelWhatsappTemplateApprovalSubmit(body);
  }

  // ===========================================================================
  // WhatsApp Template Test-Send
  // ===========================================================================

  async testSendWhatsAppTemplate(
    templateId: string,
    body: TestSendWhatsAppTemplateBody
  ): Promise<TestSendWhatsAppTemplateResponse> {
    return this.v1.channelWhatsappTemplateTestSend(templateId, body);
  }

  /**
   * Poll the delivery status of a test-sent template message.
   *
   * Takes no template id. A test-send status is `(connection, messageSid)`; the
   * template id was a path segment the server never read and it was removed
   * under NEX-3860. Callers on the previous signature drop the first argument.
   */
  async getTestSendStatus(
    messageSid: string,
    params: { connectionId: string }
  ): Promise<GetTestSendStatusResponse> {
    return this.v1.channelWhatsappTemplateTestSendStatus(messageSid, params);
  }
}
