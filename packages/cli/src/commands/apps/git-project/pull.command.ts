import type { Command } from "commander";

import { handleError } from "../../../errors";
import { color, isJsonMode } from "../../../output";
import { resolveGitProjectAccess } from "../_shared/resolve-git-project-access";
import { resolveTenantOpts } from "../_shared/resolve-tenant-opts";
import { warnReadOnlyCopy } from "../_shared/warn-read-only-copy";
import { assertGitAvailable } from "../git-local/assert-git-available";
import { assertGitRepository } from "../git-local/assert-git-repository";
import { assertOriginIsProject } from "../git-local/assert-origin-is-project";
import { buildPullArgs } from "../git-local/build-pull-args";
import { runGitWithCredential } from "../git-local/run-git-with-credential";

/** `nexus apps git-project pull` */
export function registerAppsGitProjectPullCommand(project: Command, program: Command): Command {
  const leaf = project
    .command("pull <projectId> [directory]")
    .description("Fast-forward an already-cloned git project")
    .addHelpText(
      "after",
      `
Notes:
Runs "git pull --ff-only" in an existing clone, supplying this project's own
freshly-fetched credential so the pull keeps working after the token rotates.
Uses this project's push credential if you are given it. If it is refused
because you may only view the project's apps, asks for a pass that reads this
one project for a few minutes: "origin" must then be the address "git-project
clone" wrote, and the copy stays read-only, so "git push" is refused. A backend
that gives no such pass yet leaves you with the first refusal.

The token is stored nowhere — not in the clone, and not in any credential
helper you have configured (the macOS keychain included), which is switched
off for that one call. The directory defaults to the current one.

--ff-only is deliberate: a Vibe git project cloned locally is normally a mirror
you build from, so a refusal telling you the branch diverged is a better
outcome than a merge commit created behind your back. Resolve a divergence
yourself, then re-run.

Examples:
  $ nexus apps git-project pull 11111111-2222-4333-8444-555555555555
  $ nexus apps git-project pull 11111111-2222-4333-8444-555555555555 ./shared-lib
`
    )
    .action(async (projectId: string, directory: string | undefined) => {
      try {
        assertGitAvailable();
        const target = directory?.trim() ? directory.trim() : ".";
        assertGitRepository(target);

        const opts = resolveTenantOpts(program);
        const project = await resolveGitProjectAccess(opts, projectId);
        const { access, cloneUrl, copy } = project;
        if (access === "read") assertOriginIsProject(target, cloneUrl);

        await runGitWithCredential(project, "pull", (credentialPath) =>
          buildPullArgs(credentialPath, target, copy)
        );
        if (access === "read") warnReadOnlyCopy(target);

        if (isJsonMode()) {
          console.log(
            JSON.stringify({ gitProjectId: projectId, directory: target, access }, null, 2)
          );
          return;
        }
        console.log(`${color.green("✓")} Pulled ${target} (fast-forward only)`);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  return leaf;
}
