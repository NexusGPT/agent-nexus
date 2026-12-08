/**
 * THE LEDGER of hand-written SDK resource methods that no CLI command calls —
 * DATA ONLY, so two gates can read one list.
 *
 * `sdk-methods-reach-the-cli.test.ts` holds every hand-written resource method to
 * a CLI caller or a row here. `test/unit/v1-methods-reach-a-hand-written-command.test.ts`
 * holds every generated `client.v1` method to a hand-written command, and a v1
 * route whose hand-written twin is ledgered HERE inherits that row's reason
 * rather than repeating it — one decision, one place, so closing the gap on the
 * twin moves both gates in the same edit.
 *
 * A row comes out when the method gains a caller; both gates red on a row that
 * outlives its reason.
 */
/**
 * SDK methods with no CLI caller, on purpose. Each line says WHY, because
 * "unexposed" and "forgotten" look identical from here.
 */
export const SDK_METHODS_WITHOUT_A_CLI_COMMAND: Record<string, string> = {
  // The variant-scoped fork door. The CLI's `prompt variant create
  // --from-version <verId>` reaches the SAME behavior through the collection
  // route (the phase-1 test plan fixes the command tree to that one spelling);
  // the /fork route exists for API/SDK callers holding a variant rather than a
  // version. A `prompt variant fork` verb would be a second spelling of create.
  "promptVariants.fork": "covered by `prompt variant create --from-version` — one CLI spelling",
  // The v1 channels resource carries phone-number methods that the dedicated
  // `phoneNumbers` resource also carries; `nexus phone-number` drives that one.
  "channels.searchAvailablePhoneNumbers": "duplicated by phoneNumbers.searchAvailable",
  "channels.buyPhoneNumber": "duplicated by phoneNumbers.buy",
  "channels.listPhoneNumbers": "duplicated by phoneNumbers.list",
  "channels.getPhoneNumber": "duplicated by phoneNumbers.get",
  // The RAW streaming door. `nexus chat send` drives `chat.stream`, which parses
  // frames — a terminal renders text, not headers. `streamRaw` hands back the
  // undecoded `Response` so a customer can forward it to a browser's `useChat`,
  // and there is nothing a CLI verb would do with one that `stream` does not do
  // better.
  "chat.streamRaw": "raw Response for a browser proxy — the CLI drives chat.stream instead",
  // Same door, resume side. `nexus chat resume` drives `chat.resume`, which
  // parses frames and prints the cursor; `resumeRaw` exists so a customer can
  // forward the undecoded body to `useChat({ resume: true })` from their own GET
  // handler. There is nothing a terminal would do with the bytes.
  "chat.resumeRaw": "raw Response for a browser proxy — the CLI drives chat.resume instead",
  // The token EXCHANGE. It exists because a browser holds no org API key, so a
  // stale token is the only way it can keep its conversation. Every `nexus chat`
  // invocation is the opposite case by construction — `createClient` throws
  // without an api key — so the terminal's answer to a stale token is
  // `--chat-id`, which re-mints onto the SAME conversation and is a command
  // that already exists. A `nexus chat refresh` would be a second spelling of
  // it, for a principal this CLI cannot be.
  //
  // What would have to change: a caller here holding a session token and NO api
  // key. On the day one exists, this row comes out and the command is four
  // lines.
  "chat.refresh": "the terminal re-mints with --chat-id; refresh is for a caller with no api key",
  // Typed shorthands over `cloudImports.import()`, which the CLI does call with
  // the provider as an argument.
  "cloudImports.importGoogleDrive": "provider shorthand for cloudImports.import",
  "cloudImports.importSharePoint": "provider shorthand for cloudImports.import",
  "cloudImports.importNotion": "provider shorthand for cloudImports.import",
  // `nexus auth orgs` predates this method and reads the endpoint through its
  // own fetch, because it must run before a NexusClient is built.
  "me.organizations": "auth orgs calls the endpoint directly, pre-client",
  // `nexus auth whoami` and `nexus auth status` send GET /me through the auth
  // probe's own fetch (`auth-probe-request.ts`), because proving the key is
  // what they are for and it has to answer before a NexusClient is trusted.
  "me.get": "auth whoami / auth status send GET /me through the auth probe, pre-client",
  // `nexus workspace files` drives the GENERATED `client.v1` twin,
  // `workspaceListFolder`, on purpose: this hand-written method's return type
  // omits the listing's `references` and both folder stats, a divergence
  // `v1-response-types-match-the-contract.test.ts` pins, and its params carry
  // no `workspaceId`, so `--shared` could not be expressed through it.
  "workspaces.listFiles":
    "`workspace files` calls the generated workspaceListFolder, whose type carries what this one omits",
  // The skills CATALOG re-reads workflows and tasks the CLI already lists
  // through their own resources (`nexus workflow list`, `nexus task list`).
  // `nexus skills` is a different thing entirely — it installs skill bundles.
  "skills.listWorkflows": "duplicated by workflows.list",
  "skills.getWorkflow": "duplicated by workflows.get",
  // A blocking client-side poll loop over pollStatus. `nexus tool
  // poll-handshake` exposes the single-shot call, so the CLI never blocks.
  "credentials.waitForConnection": "CLI exposes the single-shot connectStatus",
  "toolConnection.waitForConnection": "CLI exposes the single-shot pollStatus",
  // The workflows resource repeats three execution reads that the dedicated
  // workflowExecutions resource also carries; `nexus execution` drives that one.
  "workflows.getExecutionStatus": "duplicated by workflowExecutions.get",
  "workflows.getNodeExecutionResult": "duplicated by workflowExecutions.getNodeResult",
  "workflows.stopExecution": "duplicated by workflowExecutions.cancel",
  // The BATCHED roll-up. `nexus tracks rollup <trackId>` drives `readRollups`'
  // single-track sibling, which is the shape a person at a terminal asks for.
  // This one exists to collapse a BOARD's `1 + N` requests into two, so its
  // caller is a UI rendering many tracks at once; a CLI flag taking a
  // comma-separated id list would be a second spelling of a command that
  // already exists, for a caller that is not at a terminal. Deliberate, not
  // forgotten — if a `nexus tracks list` ever grows a progress column, that
  // column is this method's CLI caller and this line comes out.
  "tracks.readRollups": "the single-track readRollup is the CLI shape; this batches for a UI"
};
