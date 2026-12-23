import type { Command } from "commander";

import { createClient } from "../client";
import { bindCommand } from "../contract-binding";
import { handleError } from "../errors";
import { printRecord, printSuccess } from "../output";
import { booleanFlag } from "../util/boolean-flag";
import { EXECUTION_GUARD_UPDATE_CONTRACT } from "./execution-guard.contract.generated";

const EXECUTION_GUARD_SHOW_HELP = `
Examples:
  $ nexus execution-guard show
  $ nexus execution-guard show --json

Notes:
  ENABLED=false MEANS NO MODEL CALL RUNS IN THE ORGANIZATION — agents,
  workflows and AI tasks alike — until someone switches it back on.
  disabledAt and disabledBy say when it was switched off and by whom; they are
  absent while it is on.
  Needs the "execution_guard:read" scope.`;

const EXECUTION_GUARD_SET_HELP = `
Examples:
  $ nexus execution-guard set --enabled false
  $ nexus execution-guard set --enabled true

Notes:
  --enabled false STOPS EVERY MODEL CALL THE ORGANIZATION MAKES, immediately,
  until it is set back to true. Nothing is queued to resume afterwards.
  ONLY AN ORGANIZATION ADMIN MAY SWITCH IT. The key needs the
  "execution_guard:write" scope AND an org-admin role; a member's key holding
  the scope is refused, as the member is in the console.
  The switch records the key's own user as disabledBy.`;

/** `nexus execution-guard` — the organization's AI kill switch. */
export function registerExecutionGuardCommands(program: Command): void {
  const guard = program
    .command("execution-guard")
    .description("Read or switch the organization's AI kill switch");

  guard
    .command("show")
    .description("Show whether AI execution is switched on for the organization")
    .addHelpText("after", EXECUTION_GUARD_SHOW_HELP)
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        printRecord(await client.executionGuard.get());
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  const set = guard
    .command("set")
    .description("Switch every model call in the organization off, or back on")
    .requiredOption("--enabled <bool>", "true switches AI execution on, false off", booleanFlag)
    .addHelpText("after", EXECUTION_GUARD_SET_HELP)
    .action(async (opts: { enabled: boolean }) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const settings = await client.executionGuard.update({ enabled: opts.enabled });
        printSuccess(
          settings.enabled ? "AI execution switched on." : "AI execution switched off.",
          settings
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(set, EXECUTION_GUARD_UPDATE_CONTRACT);
}
