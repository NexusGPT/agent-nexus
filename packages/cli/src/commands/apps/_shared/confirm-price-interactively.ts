import { reportFailure } from "../../../errors";
import { color } from "../../../output";
import { askYesNo } from "../../../util/ask";
import { canAsk, promptLine, promptStream } from "../../../util/confirm";
import { type UpdateVibeAppResponse, type VibeAppSizeQuoteDto } from "../../../vibe-wire-types";
import { formatVibeMoney, formatVibeMoneyChange } from "./format-vibe-money";

type PriceQuestion = Extract<UpdateVibeAppResponse, { status: "price_confirmation_required" }>;

/** Whether a size gives its app a range of copies with room between its ends. */
function followsLoad({ minInstances, maxInstances }: VibeAppSizeQuoteDto["resourceQuotas"]) {
  return minInstances !== undefined && minInstances < maxInstances;
}

/**
 * One size's month. A size that follows its load costs between two amounts, so both are
 * named; a fixed count, or a backend that answers one amount, prints that amount alone.
 */
function monthOf({ monthly, monthlyAtMinInstances, resourceQuotas }: VibeAppSizeQuoteDto): string {
  if (monthlyAtMinInstances === undefined || !followsLoad(resourceQuotas)) {
    return `${formatVibeMoney(monthly)} a month`;
  }
  return (
    `${formatVibeMoney(monthlyAtMinInstances)} to ${formatVibeMoney(monthly)} a month ` +
    `(${resourceQuotas.minInstances} to ${resourceQuotas.maxInstances} copies, billed for the copies that ran)`
  );
}

/** The quote as lines a person reads: the month now, at the new size, and the change. */
function priceLines(question: PriceQuestion): string[] {
  const { current, proposed, spendCeiling } = question.quote;
  const lines = [
    `  Now:      ${monthOf(current)}`,
    `  New size: ${monthOf(proposed)}`,
    `  Change:   ${formatVibeMoneyChange(current.monthly, proposed.monthly)} a month${followsLoad(proposed.resourceQuotas) ? " at most" : ""}`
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
 *
 * The server's message already says nothing was changed, so the heading only
 * names the question and the sentence is printed once. The figures go into the
 * hint, which the error document indents by two spaces: the first line drops
 * its own indent so every figure lines up.
 */
export async function confirmPriceInteractively(
  question: PriceQuestion,
  rerun: string
): Promise<boolean> {
  if (!canAsk()) {
    process.exitCode = reportFailure(
      "remote-error",
      `Price confirmation required. ${question.message}`,
      `${priceLines(question).join("\n").trimStart()}\n  Re-run confirmed:\n  ${rerun}`
    );
    return false;
  }

  // The figures go where the question goes, for the reason the overage prompt gives.
  promptLine(color.yellow("Price confirmation required."));
  for (const line of priceLines(question)) promptLine(line);
  promptLine(`  ${question.message}`);

  if (!(await askYesNo("Apply the new size at this price?", promptStream()))) {
    promptLine("Aborted.");
    promptLine(color.dim(`Re-run confirmed:\n  ${rerun}`));
    return false;
  }
  return true;
}
