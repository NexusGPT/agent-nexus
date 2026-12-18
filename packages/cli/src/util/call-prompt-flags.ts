import { Option } from "commander";

import { resolvePromptInput } from "./prompt-file-input";
import { PROMPT_FLAG_HELP } from "./prompt-flag-help";

/** What the two call prompt flags leave on a command's options. */
export interface CallPromptOptions {
  inboundCallPrompt?: string;
  outboundCallPrompt?: string;
}

/**
 * The two flags, for `.addOption(…)` in a command's own chain. A helper that took the command
 * would break that chain, and `json-shape.scan.ts` reads it to answer the `--json` help line.
 */
export const inboundCallPromptOption = (): Option =>
  new Option("--inbound-call-prompt <file-or-->", PROMPT_FLAG_HELP.inboundCall);

export const outboundCallPromptOption = (): Option =>
  new Option("--outbound-call-prompt <file-or-->", PROMPT_FLAG_HELP.outboundCall);

/**
 * The body fields those flags ask for: a flag left out adds no key, so the API keeps that prompt,
 * and an empty value is the `null` that removes it.
 */
export async function callPromptFields(
  opts: CallPromptOptions
): Promise<{ inboundCallPrompt?: string | null; outboundCallPrompt?: string | null }> {
  const textOf = async (value: string): Promise<string | null> =>
    value === "" ? null : resolvePromptInput(value);
  return {
    ...(opts.inboundCallPrompt !== undefined && {
      inboundCallPrompt: await textOf(opts.inboundCallPrompt)
    }),
    ...(opts.outboundCallPrompt !== undefined && {
      outboundCallPrompt: await textOf(opts.outboundCallPrompt)
    })
  };
}
