/**
 * Refuse an answer that cannot be a Nexus API key, having said which way it is
 * wrong. Returns whether it refused, so the caller returns on `true`.
 *
 * TWO refusals rather than one message covering both, because they call for
 * different acts: an empty answer means nothing was typed, and a non-empty one
 * without the prefix means the wrong string was pasted — a workspace id, a URL,
 * a key from another product. Collapsing them into "invalid key" would leave the
 * operator to work out which.
 *
 * The caller trims before calling, so a line that is only whitespace arrives
 * here as empty — `""` is the measured answer to «the operator pressed return».
 */
export function refuseMalformedKey(apiKey: string): boolean {
  if (!apiKey) {
    console.error("No key entered. Aborting.");
    process.exitCode = 1;
    return true;
  }

  if (!apiKey.startsWith("nxs_")) {
    console.error('Invalid key format — API keys start with "nxs_".');
    process.exitCode = 1;
    return true;
  }

  return false;
}
