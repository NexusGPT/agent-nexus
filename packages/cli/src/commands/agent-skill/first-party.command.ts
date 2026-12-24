import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand } from "../../contract-binding";
import { handleError } from "../../errors";
import { printEnvelope, printTable } from "../../output";
import { AGENT_FIRST_PARTY_SKILL_LIST_CONTRACT } from "../agent-skill.contract.generated";

const FIRST_PARTY_HELP = `
Examples:
  $ nexus agent-skill first-party 11111111-1111-4111-8111-111111111111
  $ nexus agent-skill first-party 11111111-1111-4111-8111-111111111111 --json
  $ nexus agent-skill first-party 11111111-1111-4111-8111-111111111111 --json | jq '.skills[] | select(.enabled)'

Notes:
  THESE ARE THE PLATFORM'S PRE-BUILT SKILLS, NOT THE BUNDLES YOU ATTACHED.
  Every catalog entry comes back, with this agent's state: enabled, the create
  grant, whether it can be enabled here and why not, the MASKED hint of the key
  it minted, and the Vibe app ids that key reaches. "agent-skill list" is the
  other half: the Claude Code bundles you uploaded.
  READ ONLY ON PURPOSE. Enabling one mints a scoped API key into the agent's
  sandbox, so it stays in the dashboard's Skills tab: an API key that could
  enable one could mint another key.
  AN AGENT YOU CANNOT SEE IS A 404, never an empty catalog.
  Needs the "agent_skills:read" scope.`;

/** `nexus agent-skill first-party` — the platform's pre-built skills, as one agent stands with them. */
export function registerAgentSkillFirstPartyCommand(skill: Command, program: Command): Command {
  const leaf = skill
    .command("first-party")
    .description("List the platform's pre-built skills and which this agent has enabled")
    .argument("<agent-id>", "Agent ID")
    .addHelpText("after", FIRST_PARTY_HELP)
    .action(async (agentId: string) => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.v1.agentSkills.agentFirstPartySkillList(agentId);
        printEnvelope(result, () =>
          printTable(result.skills, [
            { key: "slug", label: "SLUG", width: 20 },
            { key: "title", label: "TITLE", width: 24 },
            { key: "enabled", label: "ENABLED", width: 8 },
            { key: "available", label: "AVAILABLE", width: 10 },
            { key: "unavailableReason", label: "WHY NOT", width: 26 },
            { key: "apiKeyHint", label: "KEY", width: 18 }
          ])
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  bindCommand(leaf, AGENT_FIRST_PARTY_SKILL_LIST_CONTRACT);
  return leaf;
}
