import { type HttpClient, normalizePagingMeta } from "../http-client";
import type {
  CreateTicketBody,
  CreateTicketCommentBody,
  CrossOrgTicketsPage,
  CrossOrgTicketsResult,
  ListTicketsAcrossOrganizationsParams,
  ListTicketsParams,
  TicketAttachment,
  TicketComment,
  TicketDetail,
  TicketListPage,
  UpdateTicketBody
} from "../types/tickets";
import { V1Tickets } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

export class TicketsResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1Tickets(this.http);

  constructor(http: HttpClient) {
    super(http);
  }

  /**
   * List tickets.
   *
   * ⚠️ `meta.total` CAN BE ABSENT HERE, and on this route that is routine
   * rather than exceptional. The upstream fetch is bounded, so past that bound
   * the server cannot establish a count and publishes none — absent means
   * unknown, present means exact. Page on `meta.paging`; it terminates, and it
   * reports `"did-not-say"` rather than inventing a stop.
   */
  async list(params?: ListTicketsParams): Promise<TicketListPage> {
    return this.v1.ticketList(params);
  }

  /**
   * List tickets across EVERY organization the caller belongs to, annotated with
   * the org each ticket came from. Personal (cross-org) tokens only — org-scoped
   * keys get a 403. Useful for spotting duplicate reports across orgs. See NEX-2470.
   */
  async listAcrossOrganizations(
    params?: ListTicketsAcrossOrganizationsParams
  ): Promise<CrossOrgTicketsResult> {
    // The endpoint puts pagination in the envelope meta (like tickets.list), so
    // read it via requestWithMeta and fold it into the result. The meta is
    // normalized, never synthesized: this route aggregates across orgs and skips
    // the ones that failed, so `data.tickets.length` is a floor on a floor and
    // naming it `total` would be the page size wearing a population's name.
    const { data, meta } = await this.http.requestWithMeta<CrossOrgTicketsPage>(
      "GET",
      "/tickets/across-organizations",
      { query: params as Record<string, string | number | undefined> }
    );
    return { ...data, meta: normalizePagingMeta(meta) };
  }

  async get(ticketId: string): Promise<TicketDetail> {
    return this.v1.ticketGet(ticketId);
  }

  async create(body: CreateTicketBody): Promise<TicketDetail> {
    return this.v1.ticketCreate(body);
  }

  async update(ticketId: string, body: UpdateTicketBody): Promise<TicketDetail> {
    return this.v1.ticketUpdate(ticketId, body);
  }

  async addComment(ticketId: string, body: CreateTicketCommentBody): Promise<TicketComment> {
    return this.v1.ticketAddComment(ticketId, body);
  }

  async listComments(ticketId: string): Promise<{ comments: TicketComment[] }> {
    return this.v1.ticketListComments(ticketId);
  }

  /**
   * Attach a file to a ticket.
   *
   * @param ticketId - Ticket id or identifier.
   * @param file - The file, as a `Blob` or `File`.
   * @param fileName - File name to send. This one is STORED and shown in
   *   `listAttachments()`, so a bare `Blob` sent without it is filed as `blob`.
   *   A `File` supplies its own name.
   */
  async uploadAttachment(
    ticketId: string,
    file: Blob | File,
    fileName?: string
  ): Promise<TicketAttachment> {
    return this.v1.ticketUploadAttachment(ticketId, file, fileName);
  }

  async listAttachments(ticketId: string): Promise<{ attachments: TicketAttachment[] }> {
    return this.v1.ticketListAttachments(ticketId);
  }
}
