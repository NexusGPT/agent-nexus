import { type CredentialSelection, requestOrganizationId } from "./request-organization";

/**
 * `url`, carrying the organization this invocation acts on as `?org=`.
 *
 * A dashboard page is scoped to the organization the BROWSER is signed in to, so
 * a user in several organizations who opens a bare link to a resource of another
 * one gets a not-found page. The console reads `org` on any `/app` route, offers
 * the switch and opens the same page. The parameter name is a contract with it.
 *
 * Unchanged when the organization is unknown — see {@link requestOrganizationId}.
 */
export function withDashboardOrganization(url: string, selection: CredentialSelection): string {
  const organizationId = requestOrganizationId(selection);
  return organizationId ? `${url}?org=${encodeURIComponent(organizationId)}` : url;
}
