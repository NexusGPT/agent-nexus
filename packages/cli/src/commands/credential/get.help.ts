/**
 * `nexus credential get --help`, the hand-written half.
 *
 * A module-level const rather than a template literal inside the registrar, for
 * the reason `list.help.ts` gives beside it: the registrar then reads as wiring
 * and the prose is editable without scrolling past a command tree. `get` was the
 * one credential verb still carrying its block inline.
 *
 * Extracted rather than exempted. `max-lines-per-function` refused the registrar
 * at 85 lines and the cap was right — this is reference prose about the OUTPUT,
 * not part of declaring the command, and it is the half that grows.
 */
export const CREDENTIAL_GET_HELP = `
Examples:
  $ nexus credential get 11111111-1111-4111-8111-111111111111
  $ nexus credential get 11111111-1111-4111-8111-111111111111 --json

Notes:
  SOURCE IS THE FIELD THAT DECIDES WHAT ELSE WORKS, and it is the one printed
  here that nothing on this screen explains. It says which record backs the row —
  oauth_connection, api_key_connection or tool_credential — and it settles two
  separate questions: what "credential delete" has to tear down on the way out,
  and which of name/description "credential update" can actually store. Only
  api_key_connection stores both; see "credential update --help".
  A null description is normal rather than empty: two of the three sources have
  no description column at all, so the field is null for every row backed by one.
  NO SECRET MATERIAL IS RETURNED and none ever will be — this is the inventory
  record, not the token. Use "external-tool test-auth" to find out whether the
  stored credentials still work.
  ACCESS CARDS ARE A SEPARATE READ: "nexus access-card list --credential-id
  <id>". This record does not say how many policies hang off it.
  🔴 OAUTH CONNECTION ID IS NOT THE ID AT THE TOP, AND IT IS THE ONE THE
  CLOUD-IMPORT COMMANDS WANT. "ID" is the credential's own id; this is the
  OAuth connection that credential wraps, and it is the value
  "cloud-import browse|search|import --connection-id" resolves. Both are UUIDs
  on the same record, so passing the wrong one is refused with nothing naming
  the cause — the refusal reads as an API-key failure and tells you to run
  "nexus auth login", which cannot fix it.
  It is "—" for api_key_connection and tool_credential rows: those wrap no
  OAuth connection, so there is no id to publish.
  ⚠️ It is also NOT the "Connection ID" that "credential connect-status"
  prints. That field is polymorphic — it carries an OAuth connection id for a
  built-in provider and a tool-credential id on the Pipedream branch — so a
  value read there is only sometimes the one a cloud-import route accepts.
  This field is one entity's id or nothing, and never the other's.
  STATUS is the stored connection state, not a live probe.`;
