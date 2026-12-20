import { reportFailure } from "../../../errors";
import { color } from "../../../output";
import { askYesNo } from "../../../util/ask";
import { canAsk, promptLine, promptStream } from "../../../util/confirm";
import { type UpdateVibeAppResponse } from "../../../vibe-wire-types";
import { formatVibeMoney, formatVibeMoneyChange } from "./format-vibe-money";

type PriceQuestion = Extract<UpdateVibeAppResponse, { status: "price_confirmation_required" }>;

/** The quote as lines a person reads: the month now, at the new size, and the change. */
function priceLines(question: PriceQuestion): string[] {
  const { current, proposed, spendCeiling } = question.quote;
  const lines = [
    `  Now:      ${formatVibeMoney(current.monthly)} a month`,
    `  New size: ${formatVibeMoney(proposed.monthly)} a month`,
    `  Change:   ${formatVibeMoneyChange(current.monthly, proposed.monthly)} a month`
  ];
  // Only a change that stays under the ceiling is asked about, so this says how much room is left.
  // A backend older than the ceiling omits the field, so absent reads like null rather than
  // throwing on `.monthly` in the middle of a question the user still has to answer.
  if (spendCeiling) {
    lines.push(
      `  Ceiling:  ${formatVibeMoney(spendCeiling.monthly)} a month — this month with the change: ` +
        `${formatVibeMoney(spendCeiling.forecastWithChange)}, ${formatVibeMoney(spendCeiling.headroom)} left`
    );
  }
  return lines;
}

/**
 * Handle the price question a bigger size asks. Returns true only when the
 * caller explicitly said yes and the update should be re-sent confirmed.
 *
 * Same two arms as `confirm-overage-interactively.ts`, whose header owns the
 * reasoning: `canAsk()` and nothing narrower decides whether a person can be
 * asked, and with nobody to ask the answer is an error document naming the
 * re-run with `--confirm-price` — never a clean exit, because NOTHING was
 * applied and a script must not read the run as done.
 */
export async function confirmPriceInteractively(
  question: PriceQuestion,
  rerun: string
): Promise<boolean> {
  if (!canAsk()) {
    process.exitCode = reportFailure(
      "remote-error",
      `Price confirmation required — nothing was changed. ${question.message}`,
      `${priceLines(question).join("\n")}\n  Re-run confirmed:\n  ${rerun}`
    );
    return false;
  }

  // The figures go where the question goes, for the reason the overage prompt gives.
  promptLine(color.yellow("Price confirmation required — nothing was changed yet."));
  for (const line of priceLines(question)) promptLine(line);
  promptLine(`  ${question.message}`);

  if (!(await askYesNo("Apply the new size at this price?", promptStream()))) {
    promptLine("Aborted.");
    promptLine(color.dim(`Re-run confirmed:\n  ${rerun}`));
    return false;
  }
  return true;
}
