/**
 * Appended to `nexus channel connect-api-key`: which services the server
 * verifies, where the returned id goes, and how to keep the token out of argv.
 * Checked against `CreateApiKeyConnectionUseCase` and the validators registered
 * in NexusGPT/nexus `apps/backend/src/deployments/validators/` (TWILIO, TELEGRAM, SLACK_BOT).
 */
export const CONNECT_API_KEY_NOTES = `
Examples:
  $ nexus channel connect-api-key --service TELEGRAM --credential botToken="$TELEGRAM_BOT_TOKEN"
  $ nexus channel connect-api-key --service SLACK_BOT --credential botToken="$SLACK_BOT_TOKEN" --credential signingSecret="$SLACK_SIGNING_SECRET" --name "Support bot"
  $ printf '{"credentials":{"botToken":"%s"}}' "$TELEGRAM_BOT_TOKEN" | nexus channel connect-api-key --service TELEGRAM --body - --json

Notes:
  THE id THIS PRINTS IS AN API-KEY-CONNECTION ID, AND IT IS NOT A CREDENTIAL ID.
  It is the value "nexus deployment create" takes as apiKeyConnectionId inside
  --body. "nexus credential list" shows the same connection under a DIFFERENT
  id (its credential row), and neither namespace accepts the other's — both are
  UUIDs, so pasting the wrong one is well-formed and still refused.

  ONLY THREE SERVICES ARE CHECKED WITH THE PROVIDER BEFORE ANYTHING IS STORED:
    TELEGRAM   credentials.botToken — Telegram's getMe must accept it
    SLACK_BOT  credentials.botToken (signingSecret optional) — Slack auth.test
    TWILIO     credentials.accountSid + authToken (region optional: us1 | ie1)
  A rejection there is a 400 and nothing is saved. Every OTHER service is
  stored after one check only — that credentials is not empty — so a wrong
  token for it is accepted here and fails later, on the channel.

  --name IS OPTIONAL. Omitted, a verified service names the connection itself
  (the Telegram bot's display name, the Slack team). A second connection with
  the same name for the same service is refused, so a re-run with an unchanged
  name answers that error rather than creating a duplicate.

  --credential VALUES ARE SENT BYTE FOR BYTE and never printed back; the
  response carries no secret. A value on the command line is in your shell
  history and in the process list while it runs. Expand it from the
  environment as above, or pipe the whole body on stdin with "--body -".

  --parent-connection-id makes a CHILD connection (e.g. FB_MESSENGER_PAGE under
  a parent you own). A child needs no credentials of its own — they are sent as
  {} when none is given — and its page settings go in --body under "settings".
  An unknown parent is a 404.

  AN EMPTY --parent-connection-id, --name OR --description IS REFUSED, and so
  is an empty apiKeyConnectionId inside --body unless --parent-connection-id
  supplies the parent; nothing is sent. An empty value
  is what an unset shell variable expands to, and the server reads a blank
  parent as NO parent — so sending it would store a top-level connection where
  you asked for a child. Omit the flag instead.

  A flag wins over the same field in --body; --credential pairs are merged over
  --body's own credentials key by key. Needs credentials:write.`;
