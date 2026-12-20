import type { Command } from "commander";

import { registerAppsSpendCeilingClearCommand } from "./clear.command";
import { registerAppsSpendCeilingGetCommand } from "./get.command";
import { registerAppsSpendCeilingSetCommand } from "./set.command";

/** Registers every `nexus apps spend-ceiling` leaf, in registration order. */
export function registerAppsSpendCeilingCommands(apps: Command, program: Command): void {
  const group = apps
    .command("spend-ceiling")
    .description("The org's monthly Vibe spend ceiling — get, set, clear");

  registerAppsSpendCeilingGetCommand(group, program);
  registerAppsSpendCeilingSetCommand(group, program);
  registerAppsSpendCeilingClearCommand(group, program);
}
