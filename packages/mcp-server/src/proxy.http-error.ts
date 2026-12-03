/**
 * An upstream HTTP failure, as the text the host's user will actually read.
 *
 * Its own module rather than a helper beside the fetch: this is user-facing COPY
 * carrying a REMEDY — the commands to run — and it changes when those commands
 * change, which has nothing to do with how a reply is computed. A 401/403 is the
 * one status the bridge can give an actionable answer for, because it is always
 * the key or the organization it acts on; everything else is the status plus
 * whatever the API said, truncated so a stray HTML error page cannot flood the
 * client's transport.
 */
export function httpErrorMessage(status: number, body: string): string {
  if (status === 401 || status === 403) {
    return (
      `Nexus API rejected the request (HTTP ${status}). Check your API key and the ` +
      `organization it acts on — run "nexus auth status", or "nexus-mcp login" to store a key here.`
    );
  }
  const detail = body.slice(0, 300);
  return `Nexus API error (HTTP ${status})${detail ? `: ${detail}` : ""}`;
}
