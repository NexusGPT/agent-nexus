/** Ten-thousandths per whole unit of a currency, as the API prices every amount. */
const TEN_THOUSANDTHS_PER_UNIT = 10_000;

/**
 * A ceiling typed as a person writes it — `500`, `500.5`, `1250.75` — as the API's
 * integer ten-thousandths. At most two decimals, because a ceiling is a budget in
 * whole cents, and refused at zero or below: clearing is its own command.
 *
 * Parsed from the digits, never through a float, so `0.29` is 2900 exactly.
 */
export function parseCeilingAmount(raw: string): number {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(raw.trim());
  if (match === null) {
    throw new Error(
      `Invalid amount "${raw}". Give the monthly ceiling as a number with at most two decimals, e.g. 500 or 1250.75.`
    );
  }
  const whole = Number(match[1]);
  const cents = Number((match[2] ?? "").padEnd(2, "0"));
  const amount = whole * TEN_THOUSANDTHS_PER_UNIT + cents * (TEN_THOUSANDTHS_PER_UNIT / 100);
  if (!Number.isSafeInteger(amount)) throw new Error(`Amount "${raw}" is too large.`);
  if (amount <= 0) {
    throw new Error(
      `A ceiling must be above zero. To remove the limit, run "nexus apps spend-ceiling clear".`
    );
  }
  return amount;
}
