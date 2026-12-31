import { NexusApiError } from "@agent-nexus/sdk";

import { type TenantHttpOptions, tenantRequest } from "../../../util/tenant-http";
import { type VibeGitProjectCopyAccessDto } from "../../../vibe-wire-types";
import type { GitProjectAccess } from "../git-local/credential-parts";
import { fetchGitProjectCredentials } from "./fetch-git-project-credentials";

/**
 * The refusals that say "you may not PUSH here", and nothing about reading: no
 * right to edit every app of the project, or a key without `vibe:write`. Any
 * other refusal is about something a copy needs as well.
 */
const NO_RIGHT_TO_PUSH: ReadonlySet<string> = new Set([
  "VIBE_APP_ACCESS_DENIED",
  "VIBE_APP_KEY_SCOPE_MISSING"
]);

/**
 * How this caller reads one git project's code: with the push credential when
 * they may edit, else with a pass for a read-only copy.
 *
 * The push credential is asked for FIRST, so a person who may edit gets what
 * they always got and the copy is never asked for. Both answers are good for one
 * command and are stored nowhere.
 *
 * ## A backend without the copy route
 *
 * {@link isMissingRoute} knows its 404. The first refusal is then shown, as before
 * this route existed. That hides nothing: it is itself a refusal, the command
 * still fails, and every OTHER answer of the copy route — its own 403, 409 or 429,
 * or a 404 in any other words — is shown as it came.
 */
export async function resolveGitProjectAccess(
  opts: TenantHttpOptions,
  projectId: string
): Promise<GitProjectAccess> {
  try {
    const { username, pushToken, cloneUrl } = await fetchGitProjectCredentials(opts, projectId);
    const credential = { username, secret: pushToken, url: cloneUrl };
    return { access: "push", cloneUrl, credential };
  } catch (refusal) {
    if (!mayNotPush(refusal)) throw refusal;
    return readOnlyAccess(await askForCopyPass(opts, projectId, refusal));
  }
}

/** A pass to copy the code. Against a backend without the route, `firstRefusal` is thrown. */
export async function askForCopyPass(
  opts: TenantHttpOptions,
  projectId: string,
  firstRefusal: NexusApiError
): Promise<VibeGitProjectCopyAccessDto> {
  const path = `/api/public/v1/vibe/git-projects/${encodeURIComponent(projectId)}/copy-access`;
  try {
    return await tenantRequest<VibeGitProjectCopyAccessDto>(opts, { method: "GET", path });
  } catch (error) {
    throw isMissingRoute(error, path) ? firstRefusal : error;
  }
}

/** What a pass lets git do. */
export function readOnlyAccess(pass: VibeGitProjectCopyAccessDto): GitProjectAccess {
  const { cloneUrl, copyUrl, username, token } = pass;
  const credential = { username, secret: token, url: copyUrl };
  return { access: "read", cloneUrl, credential, copy: { cloneUrl, copyUrl } };
}

function mayNotPush(error: unknown): error is NexusApiError {
  return error instanceof NexusApiError && error.status === 403 && NO_RIGHT_TO_PUSH.has(error.code);
}

/**
 * A 404 that no handler of ours wrote:
 *
 * - the router's own sentence, `Cannot GET <path>`. A proxy may have put a prefix
 *   before the path, so its start and its end are read;
 * - a page that is not JSON (`INVALID_RESPONSE`, `tenant-http.request.ts`), from
 *   something in front of the backend. Every answer of the backend here is JSON.
 */
function isMissingRoute(error: unknown, path: string): boolean {
  if (!(error instanceof NexusApiError) || error.status !== 404) return false;
  if (error.code === "INVALID_RESPONSE") return true;
  return error.message.startsWith("Cannot GET ") && error.message.endsWith(path);
}
