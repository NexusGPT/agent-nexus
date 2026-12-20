import type { HttpClient, RequestOptions } from "../http-client";
import { BaseResource } from "../resources/base-resource";
import { LONG_RUNNING_TIMEOUT_MS, UPLOAD_TIMEOUT_MS } from "../timeouts";

/**
 * Per-call request settings a caller can bind onto the generated client —
 * `client.v1.withRequestOptions({ … })`.
 *
 * They exist because a generated method's signature is the contract's and
 * nothing else, so it has no slot for how the call is AUTHENTICATED. The chat
 * visitor routes (`chatSendMessageStream`, `chatResumeStream`, `chatStopTurn`,
 * `chatTurnStatus`, `chatHistoryList`, `chatUploadAttachments`) name the
 * conversation from a chat-session token and do not accept the org API key, so
 * without `chatSessionToken` here every one of them would be sent a credential it
 * refuses.
 *
 * Binding rather than an extra argument on every method keeps each method's
 * signature equal to the hand-written resource it will replace — the parity that
 * `generated-matches-hand-written.test.ts` proves.
 */
export type V1RequestOptions = Pick<RequestOptions, "chatSessionToken" | "headers" | "timeoutMs">;

/**
 * `over` laid on `base`: `over`'s keys win, headers merge with `over`'s winning on
 * a shared name. One definition, used both when options are BOUND
 * (`V1Api.withRequestOptions`) and when a call's own options meet them.
 */
export function mergeRequestOptions<T extends RequestOptions>(base: T, over: T): T {
  const merged: T = { ...base, ...over };
  if (base.headers !== undefined || over.headers !== undefined) {
    merged.headers = { ...base.headers, ...over.headers };
  }
  return merged;
}

/**
 * The base every generated v1 resource class extends: the HTTP client, plus the
 * request options bound by {@link V1RequestOptions}, merged into every call.
 */
export abstract class V1Resource extends BaseResource {
  private readonly defaults: V1RequestOptions;

  constructor(http: HttpClient, defaults: V1RequestOptions = {}) {
    super(http);
    this.defaults = defaults;
  }

  /**
   * One call's options with the bound ones underneath. The call's own keys win;
   * headers merge, the call's winning on a shared name.
   */
  protected with(options: RequestOptions = {}): RequestOptions {
    return mergeRequestOptions<RequestOptions>(this.defaults, options);
  }

  /**
   * {@link with}, for a route whose contract declares `longRunning`. The long deadline is the
   * route's default, so it sits UNDER the bound options: a caller who bound a `timeoutMs`
   * of their own keeps it.
   */
  protected withLongDeadline(options: RequestOptions = {}): RequestOptions {
    return mergeRequestOptions<RequestOptions>(
      { timeoutMs: LONG_RUNNING_TIMEOUT_MS },
      this.with(options)
    );
  }

  /**
   * {@link with}, for a `multipart` route: the body is the work, so its transfer gets
   * {@link UPLOAD_TIMEOUT_MS} instead of the default that covers a read. Like the long
   * deadline it sits UNDER the bound options, so a caller's own `timeoutMs` wins.
   */
  protected withUploadDeadline(options: RequestOptions = {}): RequestOptions {
    return mergeRequestOptions<RequestOptions>(
      { timeoutMs: UPLOAD_TIMEOUT_MS },
      this.with(options)
    );
  }
}
