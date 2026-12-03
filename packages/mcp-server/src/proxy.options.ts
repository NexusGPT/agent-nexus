import type { JSONRPCMessage } from "@modelcontextprotocol/sdk/types.js";

/**
 * What a caller may tell the bridge, and how the bridge answers it.
 *
 * A LEAF of the `proxy.*` family on purpose. The forwarder, the per-message
 * headers and the reply computation each need these two declarations, and the
 * forwarder imports the other two — so putting the options type in any of them
 * would make the family cyclic. This module imports no sibling, which is what
 * keeps the import graph a tree.
 */
export interface ProxyOptions {
  apiKey?: string;
  baseUrl?: string;
  /**
   * Organization to act on, sent as `organization-id`.
   *
   * Resolved per message by `resolveOrganizationId` in `./config` when omitted.
   * An org-unbound key acts on NO organization without it — see that function
   * for what the omission cost.
   */
  organizationId?: string;
}

/** How the forwarder writes a reply back to the client. */
export type SendFn = (message: JSONRPCMessage) => void | Promise<void>;
