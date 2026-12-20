import { color, isJsonMode } from "../../../output";
import {
  type ClearVibeSpendCeilingResponse,
  type VibeSpendCeilingResponse
} from "../../../vibe-wire-types";
import { formatVibeMoney } from "../_shared/format-vibe-money";

/** The ceiling and the month it is read against, as a person reads them. */
export function printSpendCeiling(data: VibeSpendCeilingResponse): void {
  if (isJsonMode()) {
    console.log(JSON.stringify(data, null, 2));
    return;
  }
  const { month } = data;
  console.log(
    data.monthly === null
      ? "Monthly ceiling:  none — growth asks only for the price"
      : `Monthly ceiling:  ${formatVibeMoney(data.monthly)}`
  );
  console.log(`Spent in ${month.billingPeriod}: ${formatVibeMoney(month.actual)}`);
  console.log(`Forecast:         ${formatVibeMoney(month.forecast)} by the end of the month`);
  if (data.reached) {
    console.log(
      color.yellow(
        "REACHED — the apps are stopped until the month ends. Raise or clear the ceiling to restart them."
      )
    );
  }
}

export function printSpendCeilingCleared(data: ClearVibeSpendCeilingResponse): void {
  if (isJsonMode()) {
    console.log(JSON.stringify(data, null, 2));
    return;
  }
  console.log(
    data.cleared
      ? `${color.green("✓")} Ceiling removed — growth asks only for the price, and stopped apps restart.`
      : "No ceiling was set — nothing to remove."
  );
}
