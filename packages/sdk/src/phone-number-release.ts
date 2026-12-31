import { matchesWrite } from "./idempotent-writes";

const PHONE_NUMBER_RELEASE = ["DELETE /phone-numbers/:phoneNumberId"];

/**
 * Whether a request releases a phone number: the one DELETE this client waits longer for and
 * never repeats.
 *
 * - It answers only after Twilio has: up to three calls in a row, 30 s each.
 * - A repeat is not answered like the first. If the first one worked and its answer was lost, the
 *   repeat gets `409 ALREADY_RELEASED`, and the caller is told of a refusal instead of a release.
 *
 * The transport asks this, not the method that owns the route, so that every way to send the
 * request is covered: `phoneNumbers.release`, the generated `client.v1`, and a raw request.
 *
 * @param path - As the contract spells it: no base, no version prefix, no query.
 */
export function releasesPhoneNumber(method: string, path: string): boolean {
  return matchesWrite(PHONE_NUMBER_RELEASE, method, path);
}
