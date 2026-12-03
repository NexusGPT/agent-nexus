import { resolveApiKey, resolveOrganizationId } from "./config";
import type { ProxyOptions } from "./proxy.options";

const USER_AGENT = "nexus-mcp/1.0.0";

/**
 * The headers one forwarded message carries.
 *
 * Resolved PER MESSAGE rather than once when the forwarder is built, so a
 * `nexus-mcp login` or a `nexus auth use-org` mid-session takes effect without
 * a restart.
 *
 * THROWS when no key can be resolved, which is what lets a missing key be
 * reported on the request that needed it instead of crashing the bridge: the
 * caller maps the throw to a JSON-RPC error. Returning a sentinel instead would
 * make that mapping optional, and a forwarder that forgot it would send a
 * keyless request.
 *
 * The organization header is ABSENT when the key is org-scoped and nothing
 * selected an organization, which is the ordinary case — an EMPTY header is not
 * the same as no header, and sending one would be refused rather than defaulted.
 */
export function resolveRequestHeaders(options?: ProxyOptions): Record<string, string> {
  const apiKey = options?.apiKey ?? resolveApiKey();
  const organizationId = options?.organizationId ?? resolveOrganizationId();
  return {
    "content-type": "application/json",
    "api-key": apiKey,
    "user-agent": USER_AGENT,
    ...(organizationId ? { "organization-id": organizationId } : {})
  };
}
