import type { VibeMoneyDto } from "../../../vibe-wire-types";

/** Ten-thousandths per cent: the API prices in the former, a person reads the latter. */
const TEN_THOUSANDTHS_PER_CENT = 100;

/** The whole cents an amount is shown as. The one rounding every printed figure goes through. */
function shownCents(money: VibeMoneyDto): number {
  return Math.round(money.amountTenThousandths / TEN_THOUSANDTHS_PER_CENT);
}

function formatCents(currency: string, cents: number): string {
  return `${currency} ${(cents / 100).toFixed(2)}`;
}

/**
 * An amount as a person reads it: `USD 102.34`, two decimals, and a sign only when
 * the amount is negative — a price change that costs less reads `USD -12.50`.
 * Display only: never parse this back into an amount.
 */
export function formatVibeMoney(money: VibeMoneyDto): string {
  return formatCents(money.currency, shownCents(money));
}

/**
 * The change between two amounts printed beside it, as the difference of the figures
 * SHOWN. Rounding the exact change on its own can land a cent away from them —
 * `8.40` to `10.59` read as a change of `2.18` — and a price somebody is asked to
 * agree to has to add up. The exact change stays in the API's answer.
 */
export function formatVibeMoneyChange(from: VibeMoneyDto, to: VibeMoneyDto): string {
  return formatCents(to.currency, shownCents(to) - shownCents(from));
}
