import { writeFile } from "node:fs/promises";

import { invalidInput } from "../../errors";
import { emitDocument, isJsonMode } from "../../output";

/**
 * Refuse `--json` without `--output` for a route that answers raw bytes.
 *
 * Under `--json` stdout carries exactly ONE document (`json-one-document.test.ts`
 * drives every leaf to hold that), so raw bytes cannot go there: the route needs
 * `--output`, and the document says what was written.
 *
 * 🔴 CALL IT BEFORE THE REQUEST, not only after. A refusal raised once the
 * response is in hand has already spent the call: `GET /tracing/analytics/export`
 * draws on a 5-a-minute organization budget it shares with `export-bulk`, so a
 * forgotten `--output` cost a slot and could 429 the next real export.
 * {@link writeRawResponse} calls it again, so a caller that forgets still refuses.
 */
export function refuseRawWithoutOutputUnderJson(output: string | undefined): void {
  if (output === undefined && isJsonMode()) {
    throw invalidInput(
      "This route answers raw bytes, not JSON, so --json needs --output <file>.",
      "Add --output <file>; the JSON document then names the file and its size."
    );
  }
}

/** An undecoded response: bytes to a file, or streamed to stdout. */
export async function writeRawResponse(
  response: Response,
  output: string | undefined
): Promise<void> {
  refuseRawWithoutOutputUnderJson(output);
  if (output !== undefined) {
    const bytes = Buffer.from(await response.arrayBuffer());
    await writeFile(output, bytes);
    if (isJsonMode()) {
      emitDocument({
        output,
        bytes: bytes.length,
        contentType: response.headers.get("content-type")
      });
    } else {
      process.stderr.write(`Wrote ${bytes.length} bytes to ${output}\n`);
    }
    return;
  }
  if (response.body === null) return;
  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    process.stdout.write(value);
  }
}
