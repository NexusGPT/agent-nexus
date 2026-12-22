import type { Command } from "commander";

import { registerTracksDependencyAddCommand } from "./add.command";
import { registerTracksDependencyListCommand } from "./list.command";

/** Registers every `nexus tracks dependency` leaf, in registration order. */
export function registerTracksDependencyCommands(tracks: Command, program: Command): void {
  const dependency = tracks
    .command("dependency")
    .description("Declare and read which track blocks which");

  registerTracksDependencyAddCommand(dependency, program);
  registerTracksDependencyListCommand(dependency, program);
}
