import { resolveOrganization, resolveProfile } from "./config";

/** The flags that select the credential, as `program.optsWithGlobals()` hands them over. */
export interface CredentialSelection {
  /** The global `--api-key`. It bypasses every stored profile, and every stored `orgId` with it. */
  readonly apiKey?: string;
  /** The global `--profile`. */
  readonly profile?: string;
}

/** The organization of the last client built; `null` until one is. */
let lastRequest: { readonly organizationId: string | undefined } | null = null;

/** Called by `createClient` with the organization its requests name. */
export function recordRequestOrganization(organizationId: string | undefined): void {
  lastRequest = { organizationId };
}

/**
 * The organization this invocation acts on, or `undefined` when only the server
 * knows it.
 *
 * 🚨 A WRONG ORGANIZATION IS WORSE THAN NONE, so nothing here guesses. A key
 * from `--api-key` or `NEXUS_API_KEY` resolves to a profile with no `orgId`:
 * only `NEXUS_ORGANIZATION_ID` can name its organization, never the active
 * profile, which describes another key.
 *
 * What the client recorded wins over resolving again. `config.json` is shared by
 * every shell on the machine, so a `nexus auth use-org` in another one, while
 * this request was in flight, would otherwise label the result with an
 * organization the request never touched. Only a command that builds no client
 * resolves here.
 */
export function requestOrganizationId(selection: CredentialSelection): string | undefined {
  if (lastRequest) return lastRequest.organizationId;

  try {
    const { profile } = resolveProfile(selection);
    return resolveOrganization(profile).organizationId;
  } catch {
    // No credential resolves. A link is not the place to refuse that.
    return undefined;
  }
}
