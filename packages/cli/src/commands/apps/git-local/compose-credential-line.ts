import type { VibeGitCredentialParts } from "./credential-parts";

/**
 * One line in git-credential-store format, scoped to the host so the helper
 * never offers this token to any other origin.
 *
 * Returns `null` when `url` is not a parseable https URL — the caller must
 * surface that rather than clone unauthenticated and fail confusingly. No
 * exception for a backend on plain http: the secret would cross the network
 * readable.
 */
export function composeCredentialLine(credentials: VibeGitCredentialParts): string | null {
  let url: URL;
  try {
    url = new URL(credentials.url);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !url.host) return null;
  const user = encodeURIComponent(credentials.username);
  const token = encodeURIComponent(credentials.secret);
  return `https://${user}:${token}@${url.host}\n`;
}
