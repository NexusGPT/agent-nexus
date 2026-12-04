import { writeFile } from "node:fs/promises";

import { invalidInput } from "../../errors";
import { emitDocument, isJsonMode } from "../../output";

/**
 * An undecoded response: bytes to a file, or streamed to stdout.
 *
 * Under `--json` stdout carries exactly ONE document (`json-one-document.test.ts`
 * drives every leaf to hold that), so raw bytes cannot go there: the route needs
 * `--output`, and the document says what was written.
 */
export async function writeRawResponse(
  response: Response,
  output: string | undefined
): Promise<void> {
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
  if (isJsonMode()) {
    throw invalidInput(
      "This route answers raw bytes, not JSON, so --json needs --output <file>.",
      "Add --output <file>; the JSON document then names the file and its size."
    );
  }
  if (response.body === null) return;
  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    process.stdout.write(value);
  }
}
