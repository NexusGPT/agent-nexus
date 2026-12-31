import { NexusApiError } from "@agent-nexus/sdk";

import { type TenantHttpOptions, tenantRequest } from "../../../util/tenant-http";
import { type StandaloneVibeGitProjectResponse } from "../../../vibe-wire-types";
import type { GitProjectAccess } from "../git-local/credential-parts";
import {
  askForCopyPass,
  readOnlyAccess,
  resolveGitProjectAccess
} from "./resolve-git-project-access";

/** One git project as `clone` needs it. */
export interface CloneSource {
  id: string;
  name: string;
  /** Absent when only a pass told us about the project: it names no branch. */
  defaultBranch?: string;
  project: GitProjectAccess;
}

/**
 * The project to clone, and what git reads it with.
 *
 * Reading the project asks for a view of one of its apps. A project that serves no
 * app has none, so a personal token is refused there, its creator's included, while
 * the copy route may still give that person a pass. So that refusal leads straight
 * to the pass: whoever may not read a project may not push to it either.
 */
export async function resolveCloneSource(
  opts: TenantHttpOptions,
  projectId: string
): Promise<CloneSource> {
  let answer: StandaloneVibeGitProjectResponse;
  try {
    answer = await tenantRequest<StandaloneVibeGitProjectResponse>(opts, {
      method: "GET",
      path: `/api/vibe/git-projects/${encodeURIComponent(projectId)}`
    });
  } catch (refusal) {
    if (!mayNotRead(refusal)) throw refusal;
    const pass = await askForCopyPass(opts, projectId, refusal);
    return { id: pass.gitProjectId, name: pass.gitProjectName, project: readOnlyAccess(pass) };
  }

  const { id, name, status, defaultBranch } = answer.gitProject;
  if (status !== "READY") {
    throw new Error(
      `Git project "${name}" is ${status}, not READY — it has not materialized on your git host yet. Check "nexus apps git-project get ${projectId}".`
    );
  }
  return { id, name, defaultBranch, project: await resolveGitProjectAccess(opts, id) };
}

/** Not the missing scope of a key: a pass asks for the same one. */
function mayNotRead(error: unknown): error is NexusApiError {
  return (
    error instanceof NexusApiError &&
    error.status === 403 &&
    error.code === "VIBE_APP_ACCESS_DENIED"
  );
}
