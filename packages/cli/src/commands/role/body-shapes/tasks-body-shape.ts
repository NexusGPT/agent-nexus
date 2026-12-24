import { ASSIGNMENT_KIND_NAMES, RESOURCE_TYPE_NAMES } from "../_shared/role-kinds";

/** Appended to `nexus role set-tasks`: every key of a task, and what leaving one out means. */
export const TASKS_BODY_SHAPE = `  THE BODY IS { "tasks": [ ... ] } AND A TASK IS:

    { "id": "<uuid — OMIT to create>", "name": "Answer the phone",
      "description": null, "occurrencesPerYear": null, "peoplePerYear": null,
      "revenuePerYear": null, "assignments": [],
      "time": { "minutesByHand": 14, "minutesWithSystem": 2,
                "times": 80, "per": "DAY" },
      "peopleLines": [], "toolLines": [], "revenueLines": [] }

  "id" and the last four keys are optional; every other key is required. null is
  how you say "nobody stated this" and is NOT zero — a defaulted 0 prices
  unfinished work as free.

  LEAVING OUT ONE OF THE LAST FOUR KEEPS WHAT IS STORED, on a task sent with its
  id. "time": null clears the time, and [] clears a list.

  "time" IS HOW LONG ONE RUN TAKES AND HOW OFTEN IT HAPPENS. "per" is HOUR, DAY,
  WEEK, MONTH, YEAR or ONCE, stated together with "times". "minutesWithSystem"
  null is the same as by hand, and one above "minutesByHand" is refused.

  WHO DOES IT, WITH WHAT, AND WHAT IT BRINGS IN:

    peopleLines   { "scopeLineId": "<uuid>", "people": 2, "minutesByHand": 14,
                    "minutesWithSystem": 2, "times": 10, "per": "DAY" }
    toolLines     { "scopeLineId": "<uuid>", "sharePercent": 20 }
    revenueLines  { "runsPercent": 5, "amount": 120 }

  A "scopeLineId" is a line of THIS Role, from "nexus role scope-lines". Once a
  people line states a time, the lines time the task and its own "time" is not
  read.

  THIS MOVES "nexus role coverage". One task with minutes by hand and a rhythm
  makes the Role's figures the sum of its tasks. A saving counts once a system in
  the task's "assignments" is LIVE on this Role; until then it is a proposal.

  AN ASSIGNMENT IS AN OBJECT KEYED BY "kind" (${ASSIGNMENT_KIND_NAMES}), never a
  "<type>:<id>" string:

    { "kind": "person",   "userId": "<user id>" }
    { "kind": "resource", "resourceType": "agent", "resourceId": "<uuid>" }

  A "resourceType" is one of these:
    ${RESOURCE_TYPE_NAMES}

  A "kind" outside that pair is refused naming both of them; a "resourceType"
  outside that list is refused naming the list. An assignment carries no id and
  needs none: its arm is its identity.

  THIS REPLACES THE WHOLE LIST. Anything absent from "tasks" is DELETED and the
  answer is still a success. Read, modify, send the whole list back. The array
  index is the position, so a reorder is the same request with the elements
  moved.

  SEND EACH TASK'S id BACK. A task carrying its id is updated in place and keeps
  it; one without an id is created. Keeping the id is what keeps that task's
  ticked duties attached — a re-minted id takes every tick with it. This is the
  single most expensive thing to get wrong here, and dropping the ids still
  answers success.

  Every id is checked against this Role and this organization first. A foreign
  task, person or system is refused with a COUNT, never the ids.`;
