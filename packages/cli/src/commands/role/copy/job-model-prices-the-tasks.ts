/**
 * Appended to every command that writes what an hour of a Role costs: the Scope,
 * the job types and the variables. One string, so a correction lands everywhere.
 *
 * The question in the reader's head is "what will this change", so the answer is
 * the first thing the paragraph says. It has two halves, because a Role's figures
 * have one of two sources: these rows price a Role's TASKS on the server, and a
 * Role read off its workload never looks at them.
 *
 * `role-coverage-help-is-true.test.ts` pins WHERE this appears. What it SAYS is
 * pinned by
 * NexusGPT/nexus `apps/backend/src/__governance__/role-coverage-inputs-are-documented.spec.ts`,
 * which reads the inputs off the use case and names this folder when they move.
 */
export const JOB_MODEL_PRICES_THE_TASKS = `
  THIS PRICES A ROLE'S TASKS. Where "nexus role coverage" reports source TASKS,
  the Scope, the job types and the variables say what an hour of each task
  costs, so writing them moves its MONEY. They never move its hours or its
  percentage: those come from the times the tasks state.
  Where it reports source WORKLOAD, they move nothing in it.`;
