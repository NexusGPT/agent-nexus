// `set-tasks` replaces the whole list from one JSON document, so no flag could name
// WHICH task or which people line a rhythm belongs to.
const TASKS_ARE_ONE_DOCUMENT =
  "the whole task list is supplied as one JSON document through --body; this command has no field flags";

export const TASKS_BODY_ONLY = {
  "Body.tasks[].time.per": TASKS_ARE_ONE_DOCUMENT,
  "Body.tasks[].peopleLines[].per": TASKS_ARE_ONE_DOCUMENT
};
