/**
 * `nexus vault set --help`, the hand-written half.
 *
 * A module-level const rather than a template literal inside the registrar:
 * this package's pattern, so the registrar reads as wiring.
 */
export const VAULT_SET_HELP = `
Examples:
  $ nexus vault set runway --body ./runway-key.json
  $ nexus vault set livekit --body ./livekit-key.json --json
  $ cat ./runway-key.json | nexus vault set runway --body -

  where ./runway-key.json is   {"secrets":{"apiKey":"<your Runway API key>"},"label":"production"}
  and ./livekit-key.json is    {"secrets":{"url":"wss://<project>.livekit.cloud","apiKey":"<key>","apiSecret":"<secret>"}}

Notes:
  🔴 DO NOT PASS THE SECRET INLINE. --body also accepts a JSON string typed on
  the command line, and a secret typed there is written to your shell history
  and is visible in the process list while the command runs. Use the file form
  (a path ending in .json) or the stdin form (--body -) instead, and delete or
  lock down the file afterwards.

  THE ANSWER IS METADATA ONLY. It prints the provider, category, source, label
  and dates of what was stored. The secret is never printed, by this command or
  by any other: no API route returns a stored value, whole or masked. A --body
  that cannot be read as JSON is refused WITHOUT quoting it, for the same
  reason.

  🔴 THIS REPLACES A PROVIDER KEY FOR YOUR WHOLE ORGANIZATION. Everything that
  uses the provider uses the new key from the next call on, and its usage is
  billed to that key's account. "secrets" is the WHOLE secret: a replace keeps
  no field of the previous one. "label" is optional; omitted on a replace, the
  stored label is kept.

  WHICH FIELDS "secrets" TAKES IS THE PROVIDER'S. "nexus vault providers" lists
  the REQUIRED and OPTIONAL field names for each provider. A LiveKit "url" must
  start with wss://.

  REFUSALS, each non-zero and with the code in the error document:
    400 VALIDATION_ERROR                 the body is not {secrets, label?}
    400 VAULT_PROVIDER_NOT_CONFIGURABLE  unknown provider, or one connected
                                         through its own flow (OAuth, webhook)
    400 VAULT_MISSING_REQUIRED_FIELD     a required field is absent or blank
    400 VAULT_UNKNOWN_SECRET_FIELD       a field the provider does not take
    400 VAULT_INVALID_SECRET_FIELD       a value that cannot be used
    409 VAULT_SECRET_POOL_MANAGED        the stored key is one Nexus lends you

  Needs the vault:write scope. A key holding it can replace or delete every
  provider key the organization has stored.`;
