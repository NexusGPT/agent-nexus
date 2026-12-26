import { Command } from "commander";

import { registerVersionCreateCommand } from "./version/create.command";
import { registerVersionDeleteCommand } from "./version/delete.command";
import { registerVersionGetCommand } from "./version/get.command";
import { registerVersionListCommand } from "./version/list.command";
import { registerVersionPublishCommand } from "./version/publish.command";
import { registerVersionRestoreCommand } from "./version/restore.command";
import { registerVersionUpdateCommand } from "./version/update.command";

export function registerVersionCommands(program: Command): void {
  const version = program
    .command("version")
    .description("Manage agent prompt versions — exactly one is production, publishing moves it");

  // 🔴 EVERY ROUTE BEHIND THIS NAMESPACE IS DEPRECATED, AND THE ANNOUNCEMENT HAS
  // TO REACH THE GENERATED DOCS PAGE AS WELL AS THE TERMINAL.
  //
  // NexusGPT/nexus `apps/backend/src/public/v1/v1-agent-versions.controller.ts` applies
  // `@DeprecatedForPromptVariants()` — `applyDecorators(Header("Deprecation", …),
  // Header("Sunset", …))` — to all seven of its handlers, which resolve to four
  // distinct served paths. NexusGPT/nexus `content/docs/cli/commands/version.mdx`
  // is a projection of this tree and cites one of those paths UNPREFIXED
  // (`/public/v1/...`), so it is outside that repository's
  // `scripts/verify-docs-deprecations.ts` population, and the page is
  // `generated: true`, so it is exempt from its `scripts/verify-docs-api-urls.ts`
  // route-path rule. Both exemptions are correct and neither gate reaches it, so
  // the disclosure belongs in the generator — which is this file. NexusGPT/nexus
  // `scripts/_lib/generated-docs-deprecation-disclosure.ts` reads the controller's
  // OWN headers and refuses a page in the pinned CLI release that cites a
  // deprecated route in silence, so a release without this declaration reds there.
  //
  // `beforeAll` rather than `after`: measured on commander 13.1.0, it reaches
  // this namespace AND every leaf under it from ONE registration and does not
  // leak to the root — so there is no per-command list to keep in step, the same
  // argument `applyKnownIssuesHelpLine` and `registerHelpScopeFooter` make. And
  // it reads FIRST, which is where `deprecation-notice.ts` puts an announcement,
  // for the reason it gives: every other block here is about how to use something
  // that is going away.
  //
  // ⚠️ NO DATE, DELIBERATELY. `SUNSET_HTTP_DATE` is computed in that controller at
  // module load from an anchor plus a notice period; a date typed here would be a
  // second copy of that arithmetic, which is the drift the controller's own
  // comments exist to prevent. The live `Deprecation`/`Sunset` headers carry the
  // schedule, and `route-deprecation-warnings.ts` surfaces them on any call this
  // binary actually makes.
  version.addHelpText(
    "beforeAll",
    `
DEPRECATED — THE PROMPT-VERSION ROUTES BEHIND THIS NAMESPACE ARE BEING REMOVED.
  Every route "nexus version" calls answers RFC 9745 "Deprecation" and RFC 8594
  "Sunset" headers. They still operate, and they are scheduled for removal.
  Read the live schedule off those headers rather than from this screen —
  "nexus api GET /agents/<agent-id>/versions" prints them — or from the API
  reference. Prompt variants replace this surface.
`
  );

  version.addHelpText(
    "after",
    `
AN AGENT HAS TWO PROMPTS, AND THEY ARE NOT THE SAME PROMPT:
  • the DRAFT — the agent's own prompt, what "nexus agent update --prompt"
    and "version restore" write;
  • the PRODUCTION VERSION — one row of history, and what the agent actually
    runs. Exactly one version is production at a time, so "version publish"
    is a MOVE: it un-marks whichever version was production before.

WHICH ONE RUNS: an agent that has NEVER published runs its draft. The moment
anything publishes a version, the draft stops being served and the published
version is what every conversation gets — until you publish another one.
"version restore" writes the DRAFT ONLY, so on a published agent it changes
nothing at runtime and reports no error. Publish afterwards, or it did not
happen.

TWO TYPES. AUTO versions are written for you whenever the prompt changes.
CHECKPOINT versions are the ones "version create" makes. Both can be renamed,
deleted and published — the type is a label about origin, not a protection.`
  );

  registerVersionListCommand(version, program);
  registerVersionGetCommand(version, program);
  registerVersionCreateCommand(version, program);
  registerVersionUpdateCommand(version, program);
  registerVersionDeleteCommand(version, program);
  registerVersionRestoreCommand(version, program);
  registerVersionPublishCommand(version, program);
}
