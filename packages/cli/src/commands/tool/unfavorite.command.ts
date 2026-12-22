import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { TOOL_DISCOVERY_SKILL_UNFAVORITE_CONTRACT } from "../tool.contract.generated";

/** `nexus tool unfavorite` */
export function registerToolUnfavoriteCommand(tool: Command, program: Command): void {
  const command = tool
    .command("unfavorite")
    .description("Remove a skill from the organization's favourites")
    .argument("<skill-id>", "Skill ID (an AI task, workflow or external tool from 'tool skills')")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus tool unfavorite 22222222-2222-4222-8222-222222222222
  $ nexus tool unfavorite 22222222-2222-4222-8222-222222222222 --json

Notes:
  Removing a skill that is not marked succeeds. A skill you cannot list
  answers 404 SKILL_NOT_FOUND.`
    )
    .action(async (skillId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.tools.unfavoriteSkill(skillId);
        printSuccess("Skill removed from favourites.", result);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(command, TOOL_DISCOVERY_SKILL_UNFAVORITE_CONTRACT);
}
