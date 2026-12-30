# @agent-nexus/mcp-server

## 1.4.1
### Patch Changes

- 66602c0: The internal types dependency is now named by its published name, `@nexusgpt/types`, in source comments and build configuration. No API change.

## 1.4.0
### Minor Changes

- 775dca3: A Vibe app can follow its load. A size takes an optional `minInstances` beside `maxInstances`: copies are added while their CPU is busy and removed once it has been quiet, always between the two. Without it the count stays fixed at `maxInstances`, as before. A size is written whole, so leaving `minInstances` out of a change makes the count fixed.
  
  `GET /vibe/apps/:appId/quote` prices both ends (`monthlyAtMinInstances` beside `monthly`, the most it can cost), the price is confirmed once at the top of the range, and the app is billed for the copies that ran. `GET /vibe/apps/:appId` answers `runningCopies`, the copies running now. `nexus apps update` and `nexus apps get` show all of it.

## 1.3.3
### Patch Changes

- 7d9f65a: Build and test tooling now comes from the published `@nexusgpt/config` and `@nexusgpt/types-testing` packages instead of the in-repo workspace copies. No change to what this package ships.

## 1.3.2
### Patch Changes

- 401bae7: The config module's doc comment names the oxlint config that arms `import/no-cycle`
  
  - `@agent-nexus/mcp-server`: the doc comment on `src/config.ts` now names
    `packages/config/lint/oxlint/workspace-files.json`, which the root `.oxlintrc.json`
    extends, as the source of `import/no-cycle` on this package, and the `lint` script
    runs `oxlint`. Documentation and tooling only; nothing a consumer imports or runs
    changed.
- abe2dd5: Split the mirrored prompt-stream predicate into `confirm.stream.ts` and a
  `confirm.stream.write.ts` leaf, so neither file sits against the 150-line cap.
  
  No exported symbol moves and no behaviour changes: `promptStream`, `promptLine`,
  `canAsk` and `askWouldHang` all stay reachable from `./confirm.stream`, because
  the stem re-exports the leaf. This is a patch rather than a `no-version-bump`
  because the published bytes genuinely move — `tsup` does not minify, so a new
  module boundary reaches the bundle even though behaviour is identical.

## 1.3.1
### Patch Changes

- ea89b36: The bridge's config layer is one file per precedence instead of one 330-line module.
  `config.ts` is now a re-export index declaring nothing, and the four chains sit in
  `config-store.ts` (the credential file, 116 lines), `config-profile-name.ts` (which
  profile the process is on, 35), `config-base-url.ts` (the API host, 115),
  `config-organization.ts` (the tenant, 89) and `config-api-key.ts` (the credential, 24).
  
  No behaviour change, and that is asserted rather than claimed: the 120 non-plumbing code
  lines of the old module and the 120 of the five leaves are identical except for one
  `export` keyword, which `selectedProfileName` needs now that it crosses a file boundary.
  The same comparator reports a coined line as missing, so its silence is a reading rather
  than an absence. Every specifier `./config` exported before is re-exported, in the same
  spelling, so no importer and no published declaration moved.
  
  A patch rather than a minor because nothing a consumer can name changed: the entry point
  is untouched, the resolver signatures are untouched, and the two types published through
  them are the same types. What does move is bytes — tsup does not minify, so a module
  boundary reaches the bundle.
  
  `resolveApiKey` gains the arm it never had. It is the one credential this bridge sends,
  every sibling precedence is pinned by a behavioural suite and by a cross-package gate,
  and this one was pinned by nothing: the forwarder's suite MOCKS it, and the only other
  mention in the package's specs is a sentence in a comment, both of which are compatible
  with the function being wrong. `config-api-key.test.ts` asserts its two levels in
  opposite directions, that the winning environment variable does not write over the stored
  file, and the two remedies its refusal names.
- 95dfe08: `proxy.ts` is decomposed into one file per concern — the per-message deadline, JSON-RPC envelope reading and writing, the HTTP failure's user-facing copy, the per-message headers, the in-flight/cancellation registry, the one-message exchange, the forwarder, and the caller's option types — so no file exceeds 150 lines and no function 80.
  
  Patch rather than no-version-bump. The published surface is unchanged: `index.ts` still exports `startStdioProxy` and `ProxyOptions`, both signatures are identical, and the bridge's behaviour is untouched. But `tsup` does not minify and the bundle is assembled from nine modules instead of one, so the bytes in `dist/` do move and `tsc` emits a declaration per new module — a no-version-bump label would be a false claim about the published artifact.
- 67cd1ba: `nexus-mcp login` is one file per concern
  
  - `@agent-nexus/mcp-server`: `commands/login.ts` was 215 lines holding one 87-line
    `loginCommand`, and it now holds the SEQUENCE only — 84 lines, a 36-line
    `loginCommand`. Each step is its own module: `login.ask-gate.ts` (the gate that
    refuses when no stream can show the question), `login.settings-page.ts` (the
    preamble and the browser open), `login.read-key.ts` (the ask, raced against input
    ending), `login.key-format.ts` (empty and wrong-prefix refusals),
    `login.verify-key.ts` (the authenticating API call), `login.key-prompt.ts` (the
    question's one spelling, which two refusals quote), and `open-url.ts` (the
    platform's browser command, which is a platform concern and not a login one).
  
    No behaviour changes and no message changes: every one of the command's 30 code
    string literals, its 5 exit-code refusals and its 7 `console.error` calls are
    carried over unaltered. The gate still runs BEFORE the browser opens — the order
    two earlier fixes bought, now stated at the call site and in the gate's own header.
  
    One deliberate difference: the readline interface closes as soon as the answer is
    in hand rather than after the validation call, because asking one question is its
    whole job and the old scope was an artifact of a single `try` block. Every path
    still closes it.
  
    `patch` rather than `minor`: nothing is added to the published module surface —
    `src/index.ts` does not export `loginCommand` and is untouched, and
    `loginCommand`'s own signature is unchanged. The bytes do move, because the new
    modules are bundled into `dist/cli.js` and declarations are emitted for them, and
    tsup does not minify — so this is not a no-version-bump change.
- 0b580a3: `nexus-mcp whoami` decides both of the lines an API key governs from ONE resolution, so an empty `NEXUS_API_KEY` no longer makes the key line and the organization line describe different credentials
  
  `whoami` prints two things the API key decides: the masked `API Key:` line with the selector that
  supplied it, and — when nothing has selected an organization — the `Org:` line's fallback, which
  says whether the key reaches one tenant by construction or leaves the SERVER to pick. Those came
  out of **two separate resolutions of the same credential**, written a few lines apart, and they
  did not agree on every input.
  
  The key line tested `process.env.NEXUS_API_KEY` for **truthiness** and fell through to the config
  file when it was empty. The organization fallback resolved the key again with `??`, which keeps an
  empty string. So with `NEXUS_API_KEY` **set and empty** the two lines described different
  credentials in one run: the key line reported the config file's key, while the fallback judged
  `""`, found no `nxs_p_` / `nxs_o_` prefix on it, and printed `(none — the key's own organization
  decides)`.
  
  ⚠️ **The case that was wrong is the one the fallback exists for.** Where the config file holds an
  **org-unbound** key (`nxs_p_` personal, `nxs_o_` platform-operator) and no organization is
  selected, the tenant is chosen by the server — and that run printed the reassuring line instead,
  which is precisely the wrong-tenant case the label was added to surface. It now reads
  `(NONE SELECTED — this key is org-unbound, so the server picks the tenant)`.
  
  `NEXUS_API_KEY=` in a shell, a `.env` line with nothing after the `=`, and a CI secret that
  resolved empty all produce that state, so this is a reachable input rather than a synthetic one.
  
  **An empty environment variable is not a credential, and both answers now come off one branch.**
  The precedence is written once, in `whoami.api-key-line.ts`, which resolves the key and returns
  the masked display, its attribution and the organization fallback together. `config.ts`'s
  `resolveApiKey` is deliberately not reused: it throws when no key is configured, where this
  surface has to print `(none)` and carry on.
  
  **Why patch.** No exit code changes — `whoami` reports configuration and does not gate on it. The
  only output that moves is the `Org:` fallback on runs where `NEXUS_API_KEY` is set to an empty
  string, and in that case it moves from a wrong line to a right one. Every other invocation prints
  exactly what it printed before, including the `(none)` and `(none — the key's own organization
  decides)` texts themselves, which are unchanged.
  
  The key line had no test coverage at all, while the organization line and the base-URL line
  beside it were both already pinned against this same shape — a label derived independently of the
  thing it labels. `whoami.api-key-line.test.ts` now covers the precedence, the masking, and the
  empty-variable case that separates the two spellings.

## 1.3.0
### Minor Changes

- 8c8ed46: The bridge accepts `--base-url <url>` and `--region <eu|us>` on its own command line, and `nexus-mcp whoami` accepts the same two flags. Precedence is `--base-url` > `--region` > `NEXUS_BASE_URL` > the stored config > `NEXUS_ENV` > the EU default (`https://api.nexusgpt.io`), so a host configured with no flags talks to the same deployment as before. An unknown region is refused rather than resolved to the default. `resolveBaseUrl()` takes an optional `{ override, region }` selection, typed as the newly exported `BaseUrlSelection`.

## 1.2.4
### Patch Changes

- 77a9553: `nexus-mcp login` shows its prompt and the page to copy a key from when stdout is redirected, instead of blocking on a question written into the log file
  
  `nexus-mcp login > out.log`, typed at a real keyboard, hung. stdin was a terminal, so nothing in
  the run doubted there was an operator to ask — and the readline interface's `output` was
  `stdout`, so `rl.question()` wrote `Paste your API key (nxs_...):` into out.log. The terminal
  showed nothing and the process waited for a keystroke nobody had been shown. **One redirect was
  enough**, because the interface chose no stream: it named `stdout` directly.
  
  **Routing first, then the gate, and the order is the fix rather than a detail.** The interface
  now opens on the prompt stream, so with stdout alone redirected the question lands on the
  terminal and the login SUCCEEDS — the operator is right there and can answer, which is a better
  outcome than a refusal. Only where NO stream can carry a question — a keyboard with stdout AND
  stderr both redirected — is there nothing to ask on, and that now refuses: two stderr lines
  naming the question it could not show and the remedy, and exit code `1`. A gate without the
  routing would have turned the working single-redirect run into a refusal.
  
  **The whole DIALOGUE moves, not just the question, because routing the question alone makes it
  unanswerable instead of invisible.** The preamble names the page the key is copied from, so left
  on stdout it goes into out.log while `Paste your API key (nxs_...):` sits on the terminal with no
  address beside it. So `Opening <address> ...`, `Create or copy an API key …` and `Validating...`
  now go to the prompt stream — stderr, except in the one combination where stderr is redirected
  and stdout is a terminal. `Logged in successfully. Config saved to …` is this command's RESULT
  and stays on stdout, which is what a `>` redirect exists to capture; the three existing
  refusals were already on stderr and are unchanged.
  
  ⚠️ **One observable move for a script that parses stdout.** On a run with no terminal — a pipe or
  CI — `Opening <address> ...` / `Create or copy an API key at <address>` and `Validating...` used
  to appear on stdout and now appear on stderr. A script matching those lines on stdout must read
  stderr, or match `Logged in successfully` instead, which is the line that actually reports the
  outcome. Release `1.2.3` changed the text of that same preamble line for the same reason and
  named the same obligation.
  
  **A piped run is untouched.** Measured against the pre-fix code: `printf 'nxs_…\n' | nexus-mcp
  login` resolves the question off the pipe and saves the key, so the gate is deliberately NOT
  `canAsk()` — which also demands a terminal on stdin and would refuse every one of those runs even
  though nothing hangs. The refusal is `canAsk()`'s question half, asked only when stdin is a
  terminal and a person is therefore waiting for something to appear.
  
  **Why patch and not major.** The STABLE exit-code surface names a break as "making a
  currently-failing invocation exit 0, making a currently-succeeding one exit non-zero, or giving
  one of these numbers a different meaning". None of the three happens. The only invocations whose
  behaviour changes are the two that previously BLOCKED FOREVER — a keyboard with stdout
  redirected, and a keyboard with both outputs redirected — and a run that never terminates has no
  exit code to change. The first now completes the login it used to hang on; the second now exits
  `1` where it used to hang. Every other invocation keeps its code. (`@agent-nexus/mcp-server`
  carries no compatibility document of its own; this is `packages/cli/COMPATIBILITY.md`'s
  definition, applied to the sibling binary that ships the same login.)
  
  **How the predicate got here, and why `@agent-nexus/cli` declares no release for it.** The
  predicate that decides which stream a question goes on — `promptStream`, `canAsk`, `promptLine`
  in `confirm.stream.ts` — is now MIRRORED byte for byte into `@agent-nexus/mcp-server`. The two
  packages both ask for an API key, both write the same `~/.nexus-mcp/config.json`, and have no
  dependency edge: neither depends on the other, and the CLI declares no `main`, `types` or
  `exports` at all, so nothing can import from it. This hang existed precisely because that
  reasoning sat one package away and could not be reached. Both copies now carry the mirror
  obligation and one `debt:` marker in their shared header, and a gate in
  `packages/mcp-server/src/confirm.stream.mirrored.test.ts` fails when they drift or when one side
  gains a `confirm.stream.*` leaf the other lacks — the same arrangement, for the same reason, as
  the `secret-file.*` family beside them.
  
  The CLI's own copy gains only that header, so nothing a CLI consumer installs moved — measured by
  `scripts/check-release-intent.mjs`, which reports the file _inert_ ("only whole-line comments in
  statement lists changed") and reaching the published package not at all, so it requires no release
  declaration and gets none. Nothing is added to `@agent-nexus/mcp-server`'s published surface
  either: the mirrored file is not re-exported from its `index.ts`.

## 1.2.3
### Patch Changes

- 76829b0: `nexus auth login` on Windows opens the API keys page instead of an empty Command Prompt, and opens nothing when a program answers the prompt
  
  - On Windows the page was opened with `start "<address>"`, which Windows reads as "a new Command Prompt titled `<address>`". That window appeared in place of the browser, and the login did not exit until someone closed it. The command is now `start "" "<address>"`, run with no console window. `nexus channel connect-waba` and `nexus-mcp login` opened pages the same way and are fixed with it.
  - `nexus auth login` and `nexus-mcp login` open the page only when a person is at a terminal. When stdin is not a terminal, a program is answering the key prompt, so the login prints `Create or copy an API key at <address>` where it printed `Opening <address> ...`, and opens nothing. A script that matched the `Opening` line on piped input must match the new one.

## 1.2.2
### Patch Changes

- 3e23d4f: Move `@modelcontextprotocol/sdk` to `^1.32.2`.
  
  This reaches consumers: the published package's `dependencies` decide what an install
  resolves, and every release in the `~1.25.3` range it replaces carries five HIGH advisories
  fixed between 1.26.0 and 1.32.0 — GHSA-345p-7cg4-v4c7 (cross-client data leak through a
  shared server/transport instance), GHSA-f897-62hf-6gxq (no request-body size limit on the
  HTTP transports), GHSA-6qxp-vccf-f47h (OAuth credentials sent to an authorization server the
  server chose), GHSA-46jr-4wx8-v453 (one request within the default size limit exhausting
  memory) and GHSA-22jm-h49p-29qw (experimental tasks not tied to the session that created
  them). The server talks stdio and imports the same SDK subpaths as before.

## 1.2.1
### Patch Changes

- 460b03a: The last three CLI trees are decomposed, and the 150/80 caps are armed over them
  
  No behaviour changes. 44 files in `packages/cli/src/` flat, `packages/cli/src/util/`
  and `packages/cli/src/skills-corpus/` went from 15,077 lines to their own trees, and
  the `max-lines` 150 / `max-lines-per-function` 80 ratchet now covers all three
  directories. With this the ratchet reaches every production file the package ships.
  
  Before → after, by family:
  
  | family                                                                           | before          | after         |
  | -------------------------------------------------------------------------------- | --------------- | ------------- |
  | `errors` · `exit-codes`                                                          | 826 · 304       | 59 · 86       |
  | `output` · `json-terminal-contract`                                              | 751 · 369       | 57 · 72       |
  | `config` · `auth-probe` · `client`                                               | 754 · 318 · 246 | 77 · 51 · 131 |
  | `index` · `contract-binding`                                                     | 686 · 443       | 149 · 78      |
  | `mount-registry` · `deprecation-cycle`                                           | 718 · 660       | 68 · 89       |
  | `vibe-wire-types` and its conformance                                            | 494 · 518       | 69 · 101      |
  | the six docs generators                                                          | 1,109           | 601           |
  | the four `id-graph` trees                                                        | 752             | 436           |
  | `util/version-check` · `util/tenant-http` · `util/destructive-confirmation.scan` | 677 · 530 · 552 | 56 · 58 · 102 |
  | the six body and blocker trees                                                   | 1,243           | 510           |
  | the five mcp and resolution trees                                                | 872             | 208           |
  | the seven util tail trees and `skills-corpus`                                    | 1,255           | 608           |
  
  The shape is the one the earlier waves settled on: a root file keeps the public
  names and re-exports, and each concern moves to `<stem>.<concern>.ts`. Shared values
  are declared in the LEAVES rather than in the root, because `import/no-cycle` is
  armed on this package and an index whose siblings import back from it costs one
  warning per sibling.
  
  `packages/mcp-server/src/secret-file.ts` is a byte-for-byte mirror of the CLI's, so
  it was split the same way and is declared here with it.
  
  Every family's published surface was proved unchanged, and three path-keyed gates
  that would have gone vacuous over the new file names were repaired at their input
  and proved with a two-tree control — the repaired key refusing a planted violation
  that the old key passed over.
  
  The size ledger that capped these files shrank by 44 rows and its ceiling fell from
  66 to 22.

## 1.2.0
### Minor Changes

- e2ad8ff: `whoami` now derives its base-URL source label from the resolution itself instead of
  re-testing the environment to guess at it. The two could disagree: with `NEXUS_ENV` set
  to a name no environment maps to, the resolver correctly fell back to production while
  the label reported `NEXUS_ENV=<that name>` as the source — so the line whose job is to
  say where you are pointed named a source that decided nothing.

## 1.1.4
### Patch Changes

- be6f4e2: Pin `@modelcontextprotocol/sdk` to the `~1.25.3` line.
  
  This reaches consumers: the published package's `dependencies` decide what an
  install resolves, so this is a release rather than a bytes-only change.
  
  From 1.29 the SDK adds a `types` condition to every `exports` entry, the `./*`
  wildcard included. The wildcard captures the specifier's `.js` suffix, so
  `server/stdio.js` resolves its types to `dist/esm/server/stdio.js.d.ts`, which
  the tarball does not contain — it ships `stdio.d.ts`. Node never reads `types`
  and `tsc` does its own `.js` -> `.d.ts` rewrite, so only a resolver that prefers
  `types` misses. 1.25.3 is the last release before that condition, and it still
  satisfies `@google/genai`'s `^1.25.2`.
  
  `~` and not `^` is deliberate: a caret admits 1.30.0 and walks straight back into
  it. The pin's ceiling and the event that lifts it are recorded beside the
  `Upgrade trigger:` marker in `pnpm-workspace.yaml`.

## 1.1.3
### Patch Changes

- 2af4940: The published types are one file per module, and the duplicate `.d.mts` copy is gone
  
  The shape of `dist/` in the published tarball changes. Nothing you import changes
  with it — this is the same API, emitted differently and shipped smaller.
  
  **`dist/index.d.ts` was one rolled-up file and is now a tree.** On
  `@agent-nexus/sdk` a single 741,380-byte declaration becomes 112 declarations
  mirroring `src/`, so `dist/` goes from 4 files to 114. On
  `@agent-nexus/mcp-server` three rolled-up declarations become 9, and `dist/` goes
  from 12 files to 15. The entry point is unchanged in both: `exports["."].types`
  still names `./dist/index.d.ts`, and that file still exists.
  
  **`dist/index.d.mts` no longer ships, and nothing ever read it.** It was a
  byte-for-byte duplicate of `index.d.ts` — both 741,380 bytes on the SDK — emitted
  only because the bundler wrote one declaration per output format. No resolver
  reached it: the `types` condition in `exports` is unconditional and listed first,
  so it answers `import` and `require` alike, and it names `index.d.ts`. Dropping
  the copy takes **708,166 bytes** off an SDK install, about 30% of `dist/`.
  
  **Your types are the same types.** The SDK's entry point exports **908** names
  before and after, and the two sets are identical in both directions. Resolution
  was checked from a consumer's side rather than argued: a project importing
  `NexusClient`, `NexusClientOptions` and a list method typechecks with **0 errors**
  against both the old and the new output, under `moduleResolution` `bundler`,
  `node16` and `node10`, with `skipLibCheck` off so that a declaration that failed
  to resolve its own neighbours would be reported. Importing a name the package does
  not export fails in all six of those runs, which is what makes the zeros mean
  something.
  
  **Your JavaScript is the same bytes.** `dist/index.js` and `dist/index.mjs` are
  sha256-identical either side of this change on both packages, as are the
  `mcp-server` `cli.js` and `stdio.js` bundles and the shebang on the `nexus-mcp`
  binary. Only declaration emission moved.
  
  **What you gain besides the smaller install:** go-to-definition now lands in the
  module that declares the symbol instead of at a line number inside one enormous
  file, and an editor no longer parses three quarters of a megabyte to answer a
  hover.
  
  **The one way to be affected** is a deep import of `@agent-nexus/sdk/dist/index.d.mts`
  by path. The `exports` map never offered that path, so an exports-aware resolver
  could not have reached it; if you reference it directly, point at
  `dist/index.d.ts`.
  
  **A new guarantee comes with the split.** `@nexus/types` is a private package and
  one of the SDK's development dependencies. A single rolled-up declaration inlined
  everything and could not name it; per-file declarations can, and a declaration
  naming a package that is not on the registry is broken for everyone who installs
  this one. The SDK build now reads its own emitted output and requires every module
  specifier in it to be relative, a Node builtin, or a package this manifest
  declares as a runtime dependency — 323 specifiers across 114 files on this
  release, all resolvable. A build that would ship an unresolvable one fails instead.

## 1.1.2
### Patch Changes

- 748f32e: One rule decides which organization you are in
  
  The precedence that picks the acting organization — `NEXUS_ORGANIZATION_ID`
  first, then the profile's stored `orgId`, then nothing and the key's own
  organization decides — had four production spellings across the CLI and the MCP
  bridge. Two were hand-rolled copies of the other two. Both copies agreed with
  the rule on the day they were written, which is exactly why nothing would have
  reported the day they stopped: a duplicated SELECTION rule does not fail when it
  drifts, it picks a different tenant.
  
  ## `@agent-nexus/cli`
  
  **`nexus workspace mount` records the acting organization through the same
  resolver the API calls use.** It picked the mount's org with its own copy of the
  precedence, beside a client that asked the canonical resolver — so a mount could
  be filed under one organization while the requests filling it went to another.
  No flag, no output and no registry format changes; the resolution is now the one
  the rest of the CLI already used.
  
  ## `@agent-nexus/mcp-server`
  
  **`nexus-mcp whoami` derives the `Org:` source label from the resolution it is
  labelling**, instead of re-reading the environment to guess which selector had
  answered. The printed value could not disagree with the header being sent
  today — but a status surface whose label is computed separately from the thing
  it labels is the shape that once had `nexus auth status` reporting one
  organization while every request went to another.
  
  An empty `NEXUS_ORGANIZATION_ID` or an empty stored `orgId` now resolves to "no
  selection" rather than to an empty string, matching the CLI. An empty
  organization header is refused server-side, so this replaces a request that
  could only fail with one that lets the key's own organization decide.
  
  `resolveOrganizationId()` keeps its exact signature — it is exported from the
  package entry point and delegates to the new resolver.

## 1.1.1
### Patch Changes

- 156139c: `~/.nexus-mcp/config.json` holds your API key in plaintext, and its permissions were set once —
  when the file was first created — and never again. Every write since passed `mode: 0o600`, which
  reads as hardening and is not: `open(2)` applies that argument only when it has to CREATE the
  file, and ignores it entirely when the path already exists. The same is true of
  `mkdirSync(dir, { mode: 0o700 })` on a directory that is already there.
  
  So a config file that reached `0644` by any route stayed world-readable through every
  `nexus auth login` after it, with a live key inside. The routes are ordinary: an installer or a
  provisioning script that created the file, a restored backup, a hand-created `~/.nexus-mcp`, or a
  version of this CLI old enough to predate the `mode:` argument. Nothing in either binary ever
  checked, so nothing ever said so.
  
  Both binaries now `chmod` after the write. Every write of a credential-bearing file leaves the
  file at `0600` and `~/.nexus-mcp` at `0700`, whether either existed beforehand or not — including
  the two write paths in `nexus-mcp`, the scoped git credential file `nexus vibe clone` and
  `nexus vibe pull` hand to `git`, the workspace mount registry, and the update-check cache. The
  last two carry no secret of their own; they are here because creating `~/.nexus-mcp` is what
  decides the mode the credential file sits behind.
  
  **Reading a loose config now prints one line to stderr.** Repairing the mode does not undo the
  exposure: while the file was `0644`, every user on the machine could read the key, and a `chmod`
  cannot un-read it. So the CLI says so once per invocation, names the file and its mode, and tells
  you to rotate the key. It is a warning and never a refusal — the command runs, and the line goes
  to stderr, so `--json` output stays a single parseable document.
  
  If you see it, rotate your API key.

## 1.1.0
### Minor Changes

- 4616c7a: An operation that runs a model gets the minutes it needs
  
  `client.skills.executeTask()` aborted after 30 seconds. On a frontier model with
  structured JSON output a generation takes 60–90 s, so the SDK stopped waiting on
  every correct answer and returned only the fast or degenerate ones — while the
  server ran the generation to completion and billed it.
  
  The same wall stood in front of `nexus-mcp`, where every tool call shared one
  60 s deadline. `skills_execute_task` needs longer than that by design, so the
  tool most likely to be slow was the one the default could not accommodate.
  
  ## A deadline belongs to the operation, not to the transport
  
  `HttpClient` had ONE number and every route inherited it. Under one number the
  two classes of route cannot both be served: 30 s kills a generation, and raising
  the shared value to ten minutes would hang a script for ten minutes on an
  unreachable `GET /models`.
  
  So each long-running method now states the deadline its own route needs:
  
  |                              | Deadline | Applies to                                                                                                         |
  | ---------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
  | `DEFAULT_REQUEST_TIMEOUT_MS` | 30 s     | Ordinary reads and writes                                                                                          |
  | `LONG_RUNNING_TIMEOUT_MS`    | 10 min   | `skills.executeTask` · `skills.testExternalTool` · `tools.execute` · `workflows.testNode` · `promptAssistant.chat` |
  
  Both constants are exported from the package root.
  
  ## An explicit `timeout` still wins, in both directions
  
  `new NexusClient({ timeout })` governs every request, long-running routes
  included — that is the contract the CLI's global `--timeout <seconds>` flag rests
  on, and it is why the client's own timeout is no longer collapsed to `30_000` in
  the constructor: "the caller asked for 30 s" and "nobody said anything" had
  become the same value, which is what made the long routes unfixable.
  
  `NEXUS_MCP_REQUEST_TIMEOUT_MS` plays the same role for the MCP bridge.
  
  ## Deliberate omissions
  
  A route only qualifies if the server holds the connection open across the model
  run itself, so several near misses stay on 30 s: `emulator.sendMessage`, because
  the SERVER bounds its own wait at 25 s and answers `status: "processing"` for a
  slow turn; `evaluations.execute`, `evaluations.judge` and `workflows.testWorkflow`,
  because they acknowledge and run in the background (`testWorkflow` returns
  `{ executionId, status: "RUNNING" }` — its sibling `testNode`, which answers with
  the node's own output, IS in the set); and
  `skills.generateDocumentTemplate`, which renders a docx/pptx rather than
  generating anything with a model. The membership is held by a test, so a new
  synchronous model-running route cannot quietly inherit 30 s again.
  
  ## For the CLI
  
  `task execute` already carried a local 600 s constant; it now derives that number
  from the SDK rather than restating it, and the sibling commands that reach a
  long-running route (`workflow test-node`, `tool execute`, `external-tool test`,
  `prompt-assistant chat`) get the same deadline without each having to remember.
  `--help` and the docs pages say so.
  
  ## Additive
  
  No signature changes. A caller who set `timeout` keeps exactly the behaviour they
  had; a caller who did not gets a deadline that fits the operation.

### Patch Changes

- fa0caec: `nexus mcp` — the outbound MCP endpoint is reachable, and the bridge stops
  losing the organization.
  
  `POST /api/public/v1/mcp` has worked for months and was invisible from the CLI:
  no `mcp` command, nothing in `nexus docs`, and the only way in was
  `nexus api POST /mcp` with a hand-written JSON-RPC envelope. Anyone who found the
  surface found it as a separate npm package and logged in a second time, into a
  second credential store, with a key the CLI was already holding.
  
  `nexus mcp tools list` and `nexus mcp tools get <tool>` read the catalog the
  calling key can see, `nexus mcp call <tool> --input '{…}'` invokes one, and
  `nexus mcp serve` is the stdio bridge running on the active CLI profile.
  `nexus mcp install --client claude-code|claude-desktop|cursor` writes the host
  config block for it — a block that launches this binary and therefore carries no
  API key at all, so a project-scoped `.mcp.json` can be committed.
  
  The parity gap was not only ergonomic. `@agent-nexus/mcp-server` sent `api-key`
  and nothing else, so a personal cross-org token — which belongs to no
  organization, and acts on whichever `organization-id` names — drove MCP against
  the server's default while every other command in the same shell acted on the one
  `nexus auth use-org` selected. Reads answered from another tenant and writes
  landed in it, silently. Both bridges now send the header, and the standalone one
  also honours `NEXUS_PROFILE` and reports the organization in `nexus-mcp whoami`.
