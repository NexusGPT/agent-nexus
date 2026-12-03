import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { createMcpForwarder } from "./proxy.forwarder";
import type { ProxyOptions } from "./proxy.options";

// The bridge's published entry point. `index.ts`, `cli.ts` and `stdio.ts` all
// read `startStdioProxy` from here, and `index.ts` re-exports `ProxyOptions`
// from here too — so the type is re-exported rather than moving three callers
// onto the leaf module that declares it. The forwarder itself is in
// `./proxy.forwarder`: everything below this line is stdio, and nothing below
// it knows how a reply is computed.
export type { ProxyOptions };

/**
 * Start a stdio MCP server that bridges to the Nexus Public API MCP endpoint.
 * Reads JSON-RPC over stdio and forwards every message to the API.
 */
export async function startStdioProxy(options?: ProxyOptions): Promise<void> {
  const forward = createMcpForwarder(options);
  const transport = new StdioServerTransport();
  transport.onmessage = (message) => {
    // Fire-and-forget per message; a failure to deliver the reply (broken stdout)
    // is unrecoverable for this message, so log it rather than leaving an
    // unhandled rejection.
    forward(message, (reply) => transport.send(reply)).catch((error) => {
      console.error(
        "nexus-mcp: failed to handle message:",
        error instanceof Error ? error.message : error
      );
    });
  };
  await transport.start();
}
