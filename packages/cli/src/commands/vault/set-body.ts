import type { SetVaultSecretBody } from "@agent-nexus/sdk";

import { invalidInput } from "../../errors";
import { asRequestBody, BodyJsonParseError, resolveRequiredBody } from "../../util/body";
import { isJsonObject } from "../../util/is-json-object";

/**
 * Turn `vault set --body` into the request body, WITHOUT EVER REPEATING IT.
 *
 * 🔴 THIS IS THE ONE PLACE IN THE CLI WHERE THE BODY IS A CREDENTIAL, and the
 * shared resolver was written for bodies that are not. Its JSON failure reads
 * `Invalid JSON in --body: <the first 120 characters of the document>`, which
 * is useful help for a deployment patch and, here, prints the key the operator
 * just mistyped a brace around: to the terminal, to a CI log, to whatever
 * captures stderr. So that failure is caught BY TYPE and reported without the
 * quote. The file-read failure is left as it is: it names the path, which the
 * operator typed as a path and which holds no secret.
 *
 * The shape refusals below exist for the same reason rather than for
 * validation. The server validates, and its 400 already names only the two
 * top-level fields. What a local refusal buys is that a document which is
 * plainly not the body (a bare quoted key, an array, an object with no
 * `secrets`) is not sent anywhere, and the sentence that says so is ours and
 * cannot quote it.
 *
 * Every message here is a constant. None interpolates the input.
 */
const EXPECTED = 'Expected {"secrets":{"<field>":"<value>"},"label":"<optional name>"}.';

export const SECRET_NOT_SHOWN = "The content is not shown, because it may hold a secret.";

export async function readVaultSecretBody(raw: string): Promise<SetVaultSecretBody> {
  let parsed: unknown;
  try {
    parsed = await resolveRequiredBody(raw);
  } catch (err) {
    if (err instanceof BodyJsonParseError) {
      throw invalidInput(`--body is not valid JSON. ${SECRET_NOT_SHOWN}`, EXPECTED);
    }
    throw err;
  }

  if (!isJsonObject(parsed)) {
    throw invalidInput(`--body must be a JSON object. ${SECRET_NOT_SHOWN}`, EXPECTED);
  }
  if (!isJsonObject(parsed.secrets)) {
    throw invalidInput(
      `--body must carry a "secrets" object of field names and values. ${SECRET_NOT_SHOWN}`,
      EXPECTED
    );
  }

  return asRequestBody<SetVaultSecretBody>(parsed);
}
