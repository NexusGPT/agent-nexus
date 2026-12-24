import type { RoleTask } from "@agent-nexus/sdk";

import { printList } from "../../../output";

/** "14 -> 2" by hand and with the system, for a task that carries its own time. */
function describeMinutes(time: RoleTask["time"] | undefined): string {
  if (!time || time.minutesByHand === null) return "";
  return time.minutesWithSystem === null
    ? String(time.minutesByHand)
    : `${String(time.minutesByHand)} -> ${String(time.minutesWithSystem)}`;
}

/** Prints `nexus role tasks`. `printList` owns the `--json` branch. */
export function renderRoleTasks(tasks: RoleTask[]): void {
  // THE ROWS GO IN WHOLE, and the count is a COLUMN `format`. Rewriting
  // `assignments` to its length before this call would reach `--json` too —
  // printList dumps its rows as-is there — so a scripted caller would get a
  // number where the help text above tells it to resolve the ids. The table
  // still needs a count, because a column cannot render the union arms.
  printList(tasks, undefined, [
    { key: "id", label: "ID", width: 36 },
    { key: "position", label: "POS", width: 5 },
    { key: "name", label: "TASK", width: 44 },
    {
      key: "time",
      label: "MINUTES",
      width: 12,
      format: (val) => describeMinutes(val as RoleTask["time"])
    },
    {
      key: "peopleLines",
      label: "PEOPLE",
      width: 7,
      format: (val) => (Array.isArray(val) ? String(val.length) : "0")
    },
    { key: "occurrencesPerYear", label: "OCC/YR", width: 8 },
    { key: "peoplePerYear", label: "PPL/YR", width: 8 },
    {
      key: "assignments",
      label: "ASSIGNED",
      width: 9,
      format: (val) => (Array.isArray(val) ? String(val.length) : "0")
    }
  ]);
}
