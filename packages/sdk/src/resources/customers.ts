import type {
  AddCustomerNoteBody,
  CreateCustomerBody,
  CustomerDetail,
  CustomerNote,
  CustomerSummary,
  DeleteCustomerResponse,
  ListCustomersParams,
  ListCustomersResponse,
  UpdateCustomerBody
} from "../types/customers";
import { V1Customers } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

export class CustomersResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1Customers(this.http);

  async list(params?: ListCustomersParams): Promise<ListCustomersResponse> {
    return this.v1.customerList(params);
  }

  async get(customerId: string): Promise<CustomerDetail> {
    return this.v1.customerGet(customerId);
  }

  async getByExternalId(externalUserId: string): Promise<CustomerDetail | null> {
    return this.v1.customerGetByExternalId(externalUserId);
  }

  async create(body: CreateCustomerBody): Promise<CustomerSummary> {
    return this.v1.customerCreate(body);
  }

  async update(customerId: string, body: UpdateCustomerBody): Promise<CustomerSummary> {
    return this.v1.customerUpdate(customerId, body);
  }

  async delete(customerId: string): Promise<DeleteCustomerResponse> {
    return this.v1.customerDelete(customerId);
  }

  async addNote(customerId: string, body: AddCustomerNoteBody): Promise<CustomerNote> {
    return this.v1.customerAddNote(customerId, body);
  }
}
