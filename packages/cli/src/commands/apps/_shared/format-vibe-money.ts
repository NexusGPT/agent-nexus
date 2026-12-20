import type { VibeMoneyDto } from "../../../vibe-wire-types";

/** Ten-thousandths per whole unit of a currency, as the API prices every amount. */
const TEN_THOUSANDTHS_PER_UNIT = 10_000;

/**
 * An amount as a person reads it: `USD 102.34`, two decimals, and a sign only when
 * the amount is negative — a price change that costs less reads `USD -12.50`.
 * Display only: never parse this back into an amount.
 */
export function formatVibeMoney(money: VibeMoneyDto): string {
  const units = money.amountTenThousandths / TEN_THOUSANDTHS_PER_UNIT;
  return `${money.currency} ${units.toFixed(2)}`;
}
