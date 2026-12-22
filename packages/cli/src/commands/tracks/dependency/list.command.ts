import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import { handleError } from "../../../errors";
import { printEnvelope, printTable } from "../../../output";
import { TRACK_LIST_DEPENDENCY_EDGES_CONTRACT } from "../../tracks.contract.generated";

const DEPENDENCY_LIST_HELP = `
Examples:
  $ nexus tracks dependency list
  $ nexus tracks dependency list --json

Notes:
  THIS IS THE READ OF WHAT "nexus tracks dependency add" WRITES, for the whole
  organization in one call: a board draws the graph, and finding a cycle needs
  the union anyway.
  AN EDGE IS LISTED ONLY WHEN YOU MAY OPEN BOTH ITS TRACKS. One reachable end
  alone would disclose the id of a track you cannot read. So a track can be held
  out of "nexus tracks ready" by a blocker this list leaves out — an unseen
  blocker still blocks.
  IT IS UNORDERED. The table has no ordering column, so no order is promised.
  This is the TRACK-level graph. Edges between tasks inside one track's plan are
  "nexus tracks task edges <trackId>".
  Needs the "tracks:read" scope.`;

/** `nexus tracks dependency list` */
export function registerTracksDependencyListCommand(
  dependency: Command,
  program: Command
): Command {
  const leaf = dependency
    .command("list")
    .description("Every track-to-track dependency you can see")
    .addHelpText("after", DEPENDENCY_LIST_HELP)
    .action(async () => {
      try {
        const client = createClient(program.optsWithGlobals());
        const result = await client.tracks.listDependencyEdges();

        printEnvelope(result, () =>
          printTable(result.edges, [
            { key: "blockerTrackId", label: "BLOCKER (finishes first)", width: 38 },
            { key: "blockedTrackId", label: "BLOCKED (waits)", width: 38 },
            { key: "id", label: "ID", width: 38 }
          ])
        );
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  bindCommand(leaf, TRACK_LIST_DEPENDENCY_EDGES_CONTRACT);
  return leaf;
}
