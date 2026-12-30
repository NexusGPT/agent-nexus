/**
 * Appended to `nexus role working-year` and `nexus role set-working-year`.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHAT A CALLER HAS TO KNOW BEFORE WRITING FOUR NUMBERS
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * A Role's working year is the ORGANIZATION's weeks a year until the Role states
 * a calendar year of its own, and from then on it is the Role's — calendar weeks
 * minus paid leave, minus public holidays and sickness converted at five days to
 * the week. `resolveRoleWorkingYear` in `@nexusgpt/types` is the one place that
 * choice is made, and the coverage read, the dashboard's job model and every
 * other reader of "weeks a year" go through it.
 *
 * Two things follow that a caller cannot see from the four fields:
 *
 *   - the calendar year decides everything. Leave, holidays or sickness stated
 *     without it change no figure — there is no organization-level paid leave
 *     for them to subtract from;
 *   - a blank term is NOT STATED, never zero, and nothing stands in for it term
 *     by term. The organization holds a weeks-a-year TOTAL and none of the four
 *     terms, which `role-help-offers-no-absent-fallback.test.ts` derives from
 *     `@nexusgpt/types` rather than trusting this sentence.
 *
 * 🔑 IT NAMES NO COVERAGE FIGURE, ON PURPOSE. `nexus role working-year` is a
 * read and `role-coverage-word-has-one-meaning.test.ts` allows the word only
 * where a reason is ledgered; the effect on the figure is stated once, on the
 * write, by `set-working-year.command.ts`.
 *
 * ⚠️ The sweep in that test forbids "organization's value" and "org default" —
 * the spellings that once promised a per-term fallback that does not exist. The
 * sentence below names the organization's weeks a year, which DOES exist, and
 * does so without either spelling.
 */
export const WORKING_YEAR_OVERRIDES_THE_ORGANIZATION = `
  THIS ROLE'S WORKING YEAR REPLACES THE ORGANIZATION'S. With a calendar year
  stated, calendar weeks minus paid leave, minus public holidays and sickness
  (in days, five to the week) is this Role's weeks a year, and it replaces the
  weeks a year of "nexus role automation-settings" for this Role.

  WITHOUT A CALENDAR YEAR THE ROLE OVERRIDES NOTHING. It works the
  organization's weeks a year, and leave, holidays or sickness stated on their
  own change no figure.

  A BLANK TERM MEANS NOT STATED. It does not mean zero, and nothing stands in
  for it term by term: no organization setting holds a calendar year, paid
  leave, public holidays or sickness.`;
