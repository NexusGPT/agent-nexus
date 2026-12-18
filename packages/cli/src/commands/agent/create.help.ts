/**
 * `nexus agent create` — the hand-written prose.
 *
 * 🚨 THE `modelConfig{…}` RUN IS PINNED TO THE CONTRACT.
 * `provider-tuning-fields-match-the-contract.test.ts` captures this command's
 * RENDERED help, slices between those braces, splits on commas and requires every
 * provider-tuning field derived from `ModelConfigBaseShape` to be one of the
 * tokens. Keep the names inside one brace run — the list shipped naming five of
 * the six, omitting `reasoningLevel`, and the note two lines down says an unknown
 * `--body` key is silently stripped, so an operator who trusts this list and
 * cannot find the field gets a 201 and no tuning.
 */
export const AGENT_CREATE_HELP = `
Examples:
  $ nexus agent create --first-name Ada --last-name Lovelace --role "Assistant"
  $ nexus agent create --first-name Bot --last-name Helper --role "Support" --model-name gpt-4o --model-provider OPEN_AI
  $ cat prompt.md | nexus agent create --first-name Ada --last-name Lovelace --role "Assistant" --prompt -
  $ nexus agent create --body '{"firstName":"Ada","lastName":"Lovelace","role":"Assistant"}'

Notes:
  --first-name, --last-name and --role are REQUIRED and must each carry at least
  one character; the API refuses an empty string. Nothing else is required.
  objective, tone, explanation and behaviour are REMOVED fields — sending any of
  them, as a flag or inside --body, is a 400 DEPRECATED_FIELDS. Behavioural rules
  go in the system prompt via --prompt.
  THE SERVER FILLS A MISSING MODEL FLAG. --model-name alone takes that model's own
  provider, --model-provider alone takes that provider's designated agent model,
  and omitting both takes the default your deployment offers (gpt-5.6-sol /
  OPEN_AI where OpenAI is offered). A model whose provider your deployment does
  not offer is a 400. Take the pair from "nexus model list" (modelId →
  --model-name, provider → --model-provider).
  THAT PAIR RULE DOES NOT APPLY TO YOUR OWN MODELS, AND FOLLOWING IT ON ONE IS A
  400. "nexus model list" also returns the endpoints you added with
  "nexus custom-model create", as source "custom", provider "CUSTOM_<PROTOCOL>"
  (CUSTOM_OPENAI, CUSTOM_ANTHROPIC or CUSTOM_GOOGLE) and modelId "custom:<uuid>".
  None of those is a member of --model-provider and none is going to become one
  — a custom model is selected BY ID:
    --custom-model-id <the id from "nexus custom-model list">
  Pass --model-name / --model-provider alongside it naming the PLATFORM model to
  fall back to; they stay required, and a stored config missing either is
  discarded whole at inference, taking the custom model with it. Omit them and
  the fallback is gpt-5.6-sol / OPEN_AI.
  An id that is not your organization's is a 404, never a 403.
  --prompt accepts literal text, a file path (auto-detected), or '-' for stdin.
  A VALUE ENDING IN .md OR .txt IS READ AS A PATH AND REFUSED IF IT CANNOT BE
  READ, so a typo in a prompt file's name is an error rather than a one-line
  prompt. Any other existing path is still read; anything else is used as
  written.
  It publishes a CHECKPOINT version rather than writing a column; over 1,000,000
  characters is a 400. Omit it to start with no prompt at all.
  AN AGENT THAT TAKES OR PLACES CALLS CAN HAVE TWO MORE PROMPTS.
  --inbound-call-prompt is added to --prompt on the calls the agent RECEIVES,
  --outbound-call-prompt on the calls it PLACES. Every other channel runs
  --prompt alone, so put there only what is true everywhere. "nexus agent
  update --help" owns how they are kept and removed.
  --body accepts JSON string, .json file, or '-' for stdin. Flags override --body
  fields. It also takes shortBio, bio, tags, gender, playgroundFirstMessage,
  model (the legacy enum) and modelConfig{modelName, modelProvider, reasoningLevel,
  thinkingDisplay, temperature, customModelId}. thinkingLevel, reasoningEffort,
  geminiThinkingLevel and kimiReasoningEffort are retired: each is a 400 naming
  reasoningLevel.
  TAGS IS ONE STRING DESPITE THE PLURAL NAME. Sending an array is a 400 naming
  the field; put your own separator inside the string.
  AN UNKNOWN --body KEY IS SILENTLY STRIPPED, not refused. A typo returns 201
  having ignored the field, so check spelling against the list above.
  Only one flag per command may read standard input. Passing "-" to two of them
  — "--body -" alongside "--prompt -", say — is refused with an error naming
  both, and no request is sent. Give one of them a literal value or a file path.
  THE MODEL YOU PICK HERE DECIDES WHETHER SKILLS ARE AVAILABLE AT ALL.
  "nexus agent-skill" refuses with a 400 unless the agent's model supports the
  code interpreter, and that is settled by this command — so choose the model
  against what the agent will need to do, not after the 400 lands on a later
  command. Changing it afterwards is "nexus agent update --model-name".
  THIS DOES NOT ECHO THE AGENT. --json prints exactly
  {success, message, id, name, dashboardUrl} — and name is
  "<firstName> <lastName>" joined by this CLI, not a field the API returns.
  Nothing else you sent comes back, so read the stored agent with
  "nexus agent get <id>" before trusting a write.
  dashboardUrl IS ALSO THIS CLI'S, NOT THE API'S. It is the page for the agent
  you just made — open it, or hand it to whoever asked for the agent, instead
  of building a URL from a path pattern that can be renamed underneath you.`;
