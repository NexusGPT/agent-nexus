import { promptLine } from "../confirm.stream";

/**
 * Ask the API whether it accepts `apiKey`, and return whether it did.
 *
 * A one-item authenticated read is the cheapest proof the key works: it needs no
 * dedicated endpoint, and it exercises the same `api-key` header every later
 * request will send, so a key that passes here cannot fail authentication later
 * for a reason this check skipped.
 *
 * The acknowledgement goes to the PROMPT STREAM and not to `console.log` —
 * `Validating...` is the other half of the question the operator just answered,
 * so it belongs with the dialogue. `confirm.stream.ts`'s `promptLine` header
 * owns that line, and `keeps the Validating acknowledgement OUT of the
 * redirected stdout` is the arm.
 *
 * Only `res.ok` is read. The body is not parsed: the key is being authenticated,
 * not the agent list consumed, and a 200 with a shape this command does not
 * understand is still a 200 the credential earned.
 */
export async function verifyKeyWithApi(baseUrl: string, apiKey: string): Promise<boolean> {
  promptLine("Validating...");

  const res = await fetch(`${baseUrl}/api/public/v1/agents?limit=1`, {
    headers: { "api-key": apiKey, Accept: "application/json" }
  });

  if (res.ok) return true;

  console.error(`Validation failed (HTTP ${res.status}). Check your key and try again.`);
  process.exitCode = 1;
  return false;
}
