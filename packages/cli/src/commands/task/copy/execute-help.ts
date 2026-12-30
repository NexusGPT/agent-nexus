import { EXECUTE_DEFAULT_TIMEOUT_SECONDS } from "../_shared/execute-default-timeout";

/**
 * Appended to `nexus task execute`.
 *
 * Interpolates {@link EXECUTE_DEFAULT_TIMEOUT_SECONDS} so the number in `--help`
 * and the deadline the command actually uses cannot drift apart.
 *
 * 🚨 THE RUN AFTER `These have no flag: ` IS PINNED TO THE CONTRACT, AS A LIST.
 * `provider-tuning-fields-match-the-contract.test.ts` captures this command's
 * RENDERED help, slices on that exact marker up to the full stop, splits on
 * commas and set-compares the result against the provider-tuning fields derived
 * from `ModelConfigBaseShape`. Keep the names contiguous and comma-separated, and
 * keep the marker — a reworded marker reds that spec rather than going quiet,
 * which is the direction it is written to fail in. The list shipped naming five
 * of the six, omitting `reasoningLevel`, which is the field the other four are
 * `@deprecated` in favour of writing.
 */
export const TASK_EXECUTE_HELP = `
Examples:
  $ nexus task execute 11111111-1111-4111-8111-111111111111 --input "Summarize this email..."
  $ cat document.txt | nexus task execute 11111111-1111-4111-8111-111111111111 --input -
  $ nexus task execute 11111111-1111-4111-8111-111111111111 --input "Hello world" --json
  $ nexus task execute 11111111-1111-4111-8111-111111111111 --body '{"input":"Hello world"}'
  $ nexus task execute 11111111-1111-4111-8111-111111111111 --input "..." \\
      --model-name claude-haiku-4-5 --model-provider ANTHROPIC

Notes:
  --model-name/--model-provider RUN THIS ONE CALL ELSEWHERE AND CHANGE NOTHING.
  The task keeps its own model, its versions are untouched, and every other
  caller of it is unaffected — so one prompt can be swept in bulk on a cheap
  model and run on the frontier model when a human asks for it, instead of being
  copied into two tasks that then drift apart. Both flags are required together;
  one without the other is refused before any request is sent.

    temperature IS ALWAYS THE TASK'S, and is not overridable here. It is part of
    the reasoning rather than the routing, so a "same task, cheaper model" run
    that silently moved it would not be the same task.

    A CUSTOM MODEL IS NOT INHERITED BY AN OVERRIDE. If the task runs on a BYOM
    endpoint and you name a platform model here, the platform model runs; pass
    --custom-model-id to point this call at a custom endpoint instead.

    THE PROVIDER TUNING IS NOT INHERITED BY AN OVERRIDE — not even on the same
    provider. These have no flag: reasoningLevel, thinkingDisplay. Name the one you
    want under --body, or the call runs with none:
      --body '{"input":"...","modelOverride":{"modelName":"gpt-5","modelProvider":"OPEN_AI","reasoningLevel":"low"}}'
    thinkingLevel, reasoningEffort, geminiThinkingLevel and kimiReasoningEffort are
    retired: each is a 400 naming reasoningLevel.
    "task update" differs: there, --model-name alone keeps the stored tuning and
    only --model-provider clears it. These knobs are specific to a provider AND to
    a model generation, so carrying one across a model change is not the safe
    default it looks like.

  --input accepts literal text, a file path (auto-detected), or '-' for stdin.
  In non-JSON mode, only the output text is printed (not the full response object).
  Long generations are given ${EXECUTE_DEFAULT_TIMEOUT_SECONDS}s by default; override with the global --timeout <seconds>.

  "Prompt is required" HERE MEANS THE TASK WAS CREATED WITHOUT A PROMPT, not
  that --input is wrong. Check with "nexus task get <id> --json | jq -r .prompt"
  and set it with "nexus task update <id> --prompt ...".

  A TASK WHOSE inputFormat IS "JSON" ALSO TAKES A PLAIN STRING. The route
  accepts a string or an object whatever the task's inputFormat, and a
  json-input task fed --input "Paris" still produces the structured output. Send
  an object only when the task genuinely needs several named fields, and send it
  through --body: --body '{"input":{"city":"Paris","country":"FR"}}'. The shape
  the task expects is jsonInputSchema on "task get".

  A CLIENT TIMEOUT DOES NOT STOP THE SERVER. The generation keeps running and is
  still billed after this command gives up — raise --timeout rather than
  re-running, since a re-run starts a second generation.

  A jsonOutputSchema whose root is not an object (a top-level array or scalar)
  fails here with a 400 EVERY time, however well the task saved.

  AI_TASK_IMAGE_INPUT_REFUSED IS A 400 ABOUT ONE IMAGE IN THE INPUT, and no model
  ran. Its message names the image and the reason: not a PNG, JPEG, GIF or WebP,
  a data: URI that is not base64, over 20 MiB (over 10 MiB of base64 on
  ANTHROPIC), or the call's images together past the provider's budget. Replace
  or shrink the image named; re-running the same input is refused the same way.

  Only one flag per command may read standard input. Passing "-" to two of them
  — "--body -" alongside "--input -", say — is refused with an error naming
  both, and no request is sent. Give one of them a literal value or a file path.`;
