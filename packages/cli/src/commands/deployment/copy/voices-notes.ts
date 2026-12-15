/**
 * Appended to `nexus deployment voices`: what the list is checked against, and what each column means.
 */

export const VOICES_NOTES = `
Examples:
  $ nexus deployment voices --provider gpt-live --model gpt-live-1.1
  $ nexus deployment voices --provider gemini --model models/gemini-3.8-live --language fr
  $ nexus deployment voices --provider openai --model gpt-realtime-2 --json

Notes:
  A VOICE LISTED HERE IS A VOICE A CALL ACCEPTS. "nexus conversation call"
  checks its voice override against this same list before dialling, so pick the
  id from here rather than from a provider's own documentation.

  THE MODEL IS ONE THE PLATFORM HAS. "nexus model catalog --modality
  REALTIME_AUDIO" lists them, and any other id is a 400 that names it.

  THE MODEL DECIDES THE LIST, NOT THE PROVIDER. Two GPT-Live models offer
  different voices, so always pass the model the call will run on.

  language null MEANS THE VOICE SPEAKS ANY LANGUAGE, and such a voice matches
  every --language filter.

  preview SAYS WHETHER "nexus deployment voice-preview" CAN PLAY IT today.

  source IS HOW CURRENT A GEMINI LIST IS: live is Google's current list, stale
  its last good copy, builtin the presets alone. Every other provider reads
  static.

  Under --json: {provider, model, voices, total, page, limit, hasMore, source}.
  Needs deployments:read.`;
