import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printSuccess } from "../../output";
import { TOOL_DISCOVERY_SKILL_FAVORITE_CONTRACT } from "../tool.contract.generated";

/** `nexus tool favorite` */
export function registerToolFavoriteCommand(tool: Command, program: Command): void {
  const command = tool
    .command("favorite")
    .description("Mark a skill a favourite of the organization")
    .argument("<skill-id>", "Skill ID (an AI task, workflow or external tool from 'tool skills')")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus tool favorite 22222222-2222-4222-8222-222222222222
  $ nexus tool favorite 22222222-2222-4222-8222-222222222222 --json

Notes:
  Favourites belong to the ORGANIZATION, not to you: every member sees the same
  set. Marking a skill twice, or removing one that is not marked, succeeds.
  "nexus tool skills --json" shows isFavorite on each skill. A skill you
  cannot list answers 404 SKILL_NOT_FOUND.`
    )
    .action(async (skillId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.tools.favoriteSkill(skillId);
        printSuccess("Skill marked a favourite.", result);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists — see `bindCommand`.
  bindCommand(command, TOOL_DISCOVERY_SKILL_FAVORITE_CONTRACT);
}
