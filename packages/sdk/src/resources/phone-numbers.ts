import type { PageResponse } from "../types/common";
import type {
  AvailablePhoneNumber,
  BuyPhoneNumberBody,
  ListPhoneNumbersParams,
  PhoneNumber,
  ReleasePhoneNumberResponse,
  SearchAvailablePhoneNumbersParams
} from "../types/phone-numbers";
import { V1PhoneNumbers } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

export class PhoneNumbersResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1PhoneNumbers(this.http);

  /**
   * Search numbers available to purchase.
   *
   * `limit` defaults to 5 — raise it when filtering by area code, or the filter
   * has very few candidates to choose from.
   */
  async searchAvailable(
    params: SearchAvailablePhoneNumbersParams
  ): Promise<AvailablePhoneNumber[]> {
    return this.v1.phoneNumberSearchAvailable(params);
  }

  /**
   * Buy a number found by `searchAvailable`.
   *
   * @param body - The number, its country and the quoted price. Pass
   *   `connectionId` to buy on a Twilio subaccount rather than the shared pool.
   * @returns The purchased number in its stored form.
   */
  async buy(body: BuyPhoneNumberBody): Promise<PhoneNumber> {
    return this.v1.phoneNumberBuy(body);
  }

  /**
   * List the organization's phone numbers, one page at a time.
   *
   * The result is paginated — read `meta.totalPages` and request further pages
   * rather than assuming a single call returns every number.
   */
  async list(params?: ListPhoneNumbersParams): Promise<PageResponse<PhoneNumber>> {
    return this.v1.phoneNumberList(params);
  }

  /**
   * Get one of the organization's numbers.
   *
   * @param phoneNumberId - Phone number UUID.
   * @returns The number.
   */
  async get(phoneNumberId: string): Promise<PhoneNumber> {
    return this.v1.phoneNumberGet(phoneNumberId);
  }

  /**
   * Release a number back to Twilio.
   *
   * @param phoneNumberId - Phone number UUID.
   * @returns What the release did — deployments detached, WhatsApp senders
   *   deregistered, and whether Twilio accepted it. Check `twilioReleased`:
   *   `false` means the number is gone in Nexus but may still be billed.
   *
   * The API answers only after Twilio has, so this waits up to `LONG_RUNNING_TIMEOUT_MS`. It is
   * sent once: a 502, 503, 504, dropped connection or timeout does not say whether the number
   * was released. Read it with {@link get}, which is a 404 once it is, before releasing again.
   */
  async release(phoneNumberId: string): Promise<ReleasePhoneNumberResponse> {
    return this.v1.phoneNumberRelease(phoneNumberId);
  }
}
