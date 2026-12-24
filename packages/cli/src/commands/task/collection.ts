import type { Command } from "commander";

import {
  SKILLS_ATTACH_TASK_COLLECTIONS_CONTRACT,
  SKILLS_DETACH_TASK_COLLECTIONS_CONTRACT
} from "../task.contract.generated";
import { registerTaskCollectionListCommand } from "./collection/list.command";
import { registerTaskCollectionWrite } from "./collection/write.command";

const ATTACH_HELP = `
Examples:
  $ nexus task collection attach 11111111-1111-4111-8111-111111111111 --collection-ids 3c2b1a09-8f7e-4d6c-9b4a-39281706f5e4
  $ nexus task collection attach 11111111-1111-4111-8111-111111111111 --collection-ids 3c2b1a09-8f7e-4d6c-9b4a-39281706f5e4,22222222-2222-4222-8222-222222222222

Notes:
  PRINTS THE TASK'S COLLECTIONS AFTER THE ATTACH, so the answer is the state,
  not an echo of what you sent.
  THE BATCH IS ALL-OR-NOTHING. One id the organization does not hold, or that
  your Role cannot see, rejects the WHOLE call with a 404 — and a collection you
  cannot see answers exactly as a nonexistent one.
  Attaching a collection the task already reads changes nothing.
  Needs the "skills:write" scope.`;

const DETACH_HELP = `
Examples:
  $ nexus task collection detach 11111111-1111-4111-8111-111111111111 --collection-ids 3c2b1a09-8f7e-4d6c-9b4a-39281706f5e4

Notes:
  PRINTS THE TASK'S COLLECTIONS AFTER THE DETACH, so the answer is the state.
  A COLLECTION YOUR ROLE CANNOT SEE STAYS ATTACHED, as on the console — check
  the printed list rather than assuming every id went.
  Detaching a collection the task never read changes nothing. Nothing is
  deleted: the collection and its documents stay.
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero rather than acting.
  Needs the "skills:write" scope.`;

/**
 * `nexus task collection` — the knowledge collections an AI task reads. Every leaf prints the
 * task's collections, after the write on the two writes.
 */
export function registerTaskCollectionCommands(task: Command, program: Command): void {
  const collection = task
    .command("collection")
    .description("Manage the knowledge collections an AI task reads");
  registerTaskCollectionListCommand(collection, program);
  registerTaskCollectionWrite(collection, program, {
    verb: "attach",
    description: "Attach knowledge collections to an AI task",
    help: ATTACH_HELP,
    contract: SKILLS_ATTACH_TASK_COLLECTIONS_CONTRACT,
    call: (client, taskId, body) => client.v1.skills.skillsAttachTaskCollections(taskId, body)
  });
  registerTaskCollectionWrite(collection, program, {
    verb: "detach",
    description: "Detach knowledge collections from an AI task",
    help: DETACH_HELP,
    contract: SKILLS_DETACH_TASK_COLLECTIONS_CONTRACT,
    confirm: (taskId, ids) => `Detach ${ids.length} collection(s) from AI task ${taskId}?`,
    call: (client, taskId, body) => client.v1.skills.skillsDetachTaskCollections(taskId, body)
  });
}
