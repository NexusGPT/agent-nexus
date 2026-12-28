import type { NexusClient } from "@agent-nexus/sdk";

import { color, isJsonMode, printSuccess } from "../../output";
import { formatBytes } from "../../util/skill-bundle.format-bytes";
import { MAX_SKILLS_PER_AGENT } from "../../util/skill-bundle.limits";
import { toBlob } from "./_shared/to-blob";
import type { PresetBundle } from "./add-preset.bundles";

/**
 * Refuse a set of presets the agent has no room for.
 *
 * Each preset is its own request, so without this the first ones land, the server
 * refuses the rest, and a re-run skips what landed and is refused at the same place.
 * A preset whose name is already attached is skipped or replaced, never added.
 */
function assertRoomForPresets(
  agentId: string,
  attachedNames: ReadonlySet<string>,
  attachedCount: number,
  bundles: readonly PresetBundle[]
): void {
  const added = bundles.filter(({ preset }) => !attachedNames.has(preset.name)).length;
  if (added === 0 || attachedCount + added <= MAX_SKILLS_PER_AGENT) return;
  throw new Error(
    `Agent ${agentId} holds ${attachedCount} skill(s) and this would add ${added}, over the ` +
      `limit of ${MAX_SKILLS_PER_AGENT} per agent. Nothing was attached. Remove some with ` +
      `"nexus agent-skill delete", or name fewer presets.`
  );
}

/**
 * Attach each packed preset to the agent, replacing a name collision only when
 * `--replace` was passed and skipping it otherwise.
 */
export async function attachPresetBundles(
  client: NexusClient,
  agentId: string,
  bundles: readonly PresetBundle[],
  replace: boolean
): Promise<void> {
  const existing = await client.agents.skills.list(agentId);
  const byName = new Map(existing.skills.map((s) => [s.name, s]));
  assertRoomForPresets(agentId, new Set(byName.keys()), existing.skills.length, bundles);

  const attached: Record<string, unknown>[] = [];
  for (const { preset, zip, fileCount } of bundles) {
    const collision = byName.get(preset.name);
    if (collision && !replace) {
      if (!isJsonMode()) {
        console.log(
          color.yellow(
            `  ${preset.name} — already attached (${collision.id}); skipped. Re-run with --replace to overwrite.`
          )
        );
      }
      attached.push({ name: preset.name, id: collision.id, status: "skipped" });
      continue;
    }

    if (collision) {
      const result = await client.agents.skills.uploadZip(agentId, collision.id, toBlob(zip));
      attached.push({ name: preset.name, id: result.id, status: "replaced" });
      if (!isJsonMode()) {
        console.log(
          `  ${color.cyan(preset.name.padEnd(16))} replaced (${fileCount} files, ${formatBytes(zip.length)})`
        );
      }
      continue;
    }

    const created = await client.agents.skills.create(
      agentId,
      { name: preset.name, description: preset.description },
      toBlob(zip)
    );
    attached.push({ name: preset.name, id: created.id, status: "created" });
    if (!isJsonMode()) {
      console.log(
        `  ${color.cyan(preset.name.padEnd(16))} attached (${fileCount} files, ${formatBytes(zip.length)})`
      );
    }
  }

  if (isJsonMode()) {
    console.log(JSON.stringify({ success: true, agentId, skills: attached }, null, 2));
  } else {
    printSuccess(`${attached.length} skill(s) processed for agent ${agentId}.`);
  }
}
