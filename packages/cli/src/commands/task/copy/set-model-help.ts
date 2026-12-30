/** Appended to `nexus task set-model`. */
export const TASK_SET_MODEL_HELP = `
Examples:
  $ nexus task set-model --task-ids 11111111-1111-4111-8111-111111111111,22222222-2222-4222-8222-222222222222 \\
      --model-name claude-sonnet-4-6 --model-provider ANTHROPIC
  $ nexus task set-model --body '{"taskIds":["11111111-1111-4111-8111-111111111111"],"modelName":"gpt-5","modelProvider":"OPEN_AI","reasoningLevel":"low"}'

Notes:
  EACH TASK IS UPDATED AS "task update" WOULD UPDATE IT ALONE, AND ONE REFUSAL
  STOPS NOTHING ELSE. A task that does not exist, or whose prompt the new model
  cannot run, lands in "failed" with the code a single update would answer; the
  others still move. A call that ran is a success even when some tasks were
  refused, so a script reads "failed" in the --json document, never the status.

  THIS CLEARS EACH TASK'S PROVIDER TUNING, as "task update" does when it is given
  --model-provider, which every call here sends. Send reasoningLevel in --body to
  set one for every task named; a level the new model does not offer is refused
  per task.

  SWITCHING WITHOUT --custom-model-id DETACHES a custom model a task had, which
  is how tasks are put back on a platform model.

  Up to 100 task ids per call; a repeated id is updated once.`;
