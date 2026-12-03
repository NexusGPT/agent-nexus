import type { JSONRPCMessage } from "@modelcontextprotocol/sdk/types.js";

/** One in-flight request's abort handle, and whether a cancel claimed it. */
export interface InflightRequest {
  readonly controller: AbortController;
  /**
   * Set by {@link InflightRequests.cancel}. Read by whoever awaits the request:
   * an abort the CLIENT asked for is dropped silently, where an abort the
   * deadline caused is reported — the signal alone cannot tell them apart.
   */
  cancelled: boolean;
}

/** The registry of requests currently awaiting a reply. */
export interface InflightRequests {
  /**
   * Begin one request. An `undefined` id is a notification: it still gets an
   * entry to carry the abort handle, and is deliberately NOT registered, since
   * nothing can target a cancel at a message that has no id.
   */
  open(id: string | number | null | undefined): InflightRequest;
  /** Forget it, whatever the outcome. */
  close(id: string | number | null | undefined): void;
  /** Abort the request a `notifications/cancelled` targets, if it is still open. */
  cancel(message: JSONRPCMessage): void;
}

/**
 * Track in-flight requests by id, so a `notifications/cancelled` can abort the
 * matching fetch and drop its now-unwanted reply. A late reply after a cancel
 * has broken stdio clients before, and leaving the fetch running means the user
 * cannot actually stop a long tool call.
 *
 * A cancel is handled LOCALLY rather than forwarded: the API endpoint is
 * stateless per request and has no in-flight call to stop, exactly as the old
 * in-process server dropped a cancelled handler's result itself.
 */
export function createInflightRequests(): InflightRequests {
  const inflight = new Map<string | number | null, InflightRequest>();

  return {
    open(id) {
      const entry: InflightRequest = { controller: new AbortController(), cancelled: false };
      if (id !== undefined) inflight.set(id, entry);
      return entry;
    },

    close(id) {
      if (id !== undefined) inflight.delete(id);
    },

    cancel(message) {
      const target = (message as { params?: { requestId?: string | number } }).params?.requestId;
      if (target === undefined) return;
      const entry = inflight.get(target);
      if (entry) {
        entry.cancelled = true;
        entry.controller.abort();
      }
    }
  };
}
