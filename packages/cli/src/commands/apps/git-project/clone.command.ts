import type { Command } from "commander";

import { handleError } from "../../../errors";
import { color, isJsonMode } from "../../../output";
import { resolveCloneSource } from "../_shared/resolve-clone-source";
import { resolveTenantOpts } from "../_shared/resolve-tenant-opts";
import { warnReadOnlyCopy } from "../_shared/warn-read-only-copy";
import { assertGitAvailable } from "../git-local/assert-git-available";
import { buildCloneArgs } from "../git-local/build-clone-args";
import { parseCloneDepth } from "../git-local/parse-clone-depth";
import { readCheckedOutBranch } from "../git-local/read-checked-out-branch";
import { resolveCloneDirectory } from "../git-local/resolve-clone-directory";
import { runGitWithCredential } from "../git-local/run-git-with-credential";

const CLONE_HELP = `
Notes:
Resolves the project and runs a real "git clone" of it. The directory defaults
to the project's name.

Uses this project's push credential if you are given it. If it is refused
because you may only view the project's apps, asks for a pass that reads this
one project for a few minutes. Such a copy is read-only: "git push" is refused,
and files kept in Git LFS arrive as pointers. A backend that gives no such pass
yet leaves you with the first refusal. --json says which one was used in
"access": "push" or "read".

A project with a long history can take longer than the server lets a read-only
copy run. --depth 1 takes the newest commit alone, and "git-project pull" works
in such a clone.

The token is stored NOWHERE: git reads it from a temporary 0600 credential
file that is deleted when the command returns, every credential helper you
have configured (the macOS keychain included) is switched off for that one
call, and "origin" is left as the plain token-free URL. Re-authenticate later
with "git-project pull", which supplies a fresh token the same way.

The project must be READY — a PENDING project has not materialized on the git
host yet, and cloning it would fail inside git with a much worse message.

Examples:
  $ nexus apps git-project clone 11111111-2222-4333-8444-555555555555
  $ nexus apps git-project clone 11111111-2222-4333-8444-555555555555 ./shared-lib
  $ nexus apps git-project clone 11111111-2222-4333-8444-555555555555 --branch trunk
  $ nexus apps git-project clone 11111111-2222-4333-8444-555555555555 --depth 1
`;

/** `nexus apps git-project clone` */
export function registerAppsGitProjectCloneCommand(project: Command, program: Command): Command {
  const leaf = project
    .command("clone <projectId> [directory]")
    .description("Clone a git project onto this machine")
    .option("--branch <branch>", "Branch to check out (default: the project's default branch).")
    .option("--depth <n>", "Only the newest <n> commits of that branch (default: all of them).")
    .addHelpText("after", CLONE_HELP)
    .action(
      async (
        projectId: string,
        directory: string | undefined,
        cmdOpts: { branch?: string; depth?: string }
      ) => {
        try {
          const depth = parseCloneDepth(cmdOpts.depth);
          assertGitAvailable();
          const opts = resolveTenantOpts(program);

          const source = await resolveCloneSource(opts, projectId);
          const { access, cloneUrl, copy } = source.project;

          const target = resolveCloneDirectory(directory, source.name);
          // Unknown to a caller who may only copy the project: git then takes the
          // repository's own default branch, and the checkout says which it was.
          const wanted = cmdOpts.branch ?? source.defaultBranch;

          await runGitWithCredential(source.project, "clone", (credentialPath) =>
            buildCloneArgs(credentialPath, cloneUrl, target, wanted, { copy, depth })
          );
          if (access === "read") warnReadOnlyCopy(target);
          const branch = wanted ?? readCheckedOutBranch(target);

          if (isJsonMode()) {
            console.log(
              JSON.stringify(
                {
                  gitProjectId: source.id,
                  name: source.name,
                  branch,
                  directory: target,
                  cloneUrl,
                  access
                },
                null,
                2
              )
            );
            return;
          }
          const cloned = branch === null ? source.name : `${source.name}@${branch}`;
          console.log(`${color.green("✓")} Cloned ${cloned} into ${target}`);
          console.log(
            color.dim(`Update it later with: nexus apps git-project pull ${projectId} ${target}`)
          );
        } catch (err) {
          process.exitCode = handleError(err);
        }
      }
    );

  return leaf;
}
