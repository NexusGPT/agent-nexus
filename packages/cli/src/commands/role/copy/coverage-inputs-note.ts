/**
 * Appended to `nexus role coverage`: what the figure comes from, and which of its
 * inputs this API writes.
 *
 * The absence of the two workload writes is stated as a REFUSAL with its reason,
 * not as a gap. A caller who reads "not supported yet" retries next release; a
 * caller who reads why it will not be there writes the tasks instead.
 */
export const COVERAGE_INPUTS_NOTE = `
  "source" SAYS WHAT THE FIGURE COMES FROM. A Role has one source at a time, so
  no hour is counted twice.

  TASKS, once one of the Role's tasks states its minutes by hand and how often it
  happens. Every figure is then the sum of the tasks: the hours a live system
  gives back, over the hours the work takes by hand. A task counts as automated
  when it takes less time with the system AND a system assigned to it is LIVE on
  this Role. Until then it is a proposal, reported beside the totals and never
  inside them. "tasks" carries every task worked out, with the totals.
  All of it is writable here: "nexus role set-tasks" for the times,
  "nexus role set-scope-lines", "nexus role set-variables" and the job types for
  what an hour costs. An hour nobody priced has no price: it is reported under
  unpricedHours, never at a default rate.

  WORKLOAD, for a Role with no timed task. Three rows produce it. The Role's
  WORKLOAD, which is the person-hours it works in a year and is the denominator.
  Each held system's IMPACT model, which is the person-hours that system gives
  back and is one term of the numerator. And the organization's AUTOMATION
  SETTINGS. The workload and the per-system impact are authored in the dashboard,
  on the Role's General tab. Their routes are absent from the public API
  deliberately and not by omission: this API describes a Role by its tasks.

  BOTH SOURCES READ THE WORKING TIME: hours a day, days a week, weeks a year and
  the currency, from "nexus role set-automation-settings". A Role that states its
  own WORKING YEAR, with "nexus role set-working-year", replaces the weeks a year
  with its own, reported under workingTime with origin ROLE.

  A SYSTEM'S LIFECYCLE MOVES BOTH, AND IT IS NOT A MODEL. Only a LIVE system
  counts. Moving one with "nexus role set-system-lifecycle" moves this figure in
  both directions; re-read this command afterwards, because nothing in the
  write's own output reports what it did. Every system starts LIVE unless the
  Role's system policy sets startPaused.`;
