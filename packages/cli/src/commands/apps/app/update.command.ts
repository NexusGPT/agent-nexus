import type { Command } from "commander";

import { booleanFlag } from "../../../util/boolean-flag";
import { type AppsUpdateOptions, runAppsUpdate } from "./update.handler";

const UPDATE_HELP = `
Every field is optional; only the flags you pass are changed (the rest are
left untouched). At least one flag is required. --resource-quotas and
--health-check each replace the entire object atomically — the server
fully validates the new shape, so pass every field.

Examples:
  $ nexus apps update 11111111-2222-4333-8444-555555555555 --display-name "Customer Portal"
  $ nexus apps update 11111111-2222-4333-8444-555555555555 --display-name ""
  $ nexus apps update 11111111-2222-4333-8444-555555555555 --deploy-branch release/prod
  $ nexus apps update 11111111-2222-4333-8444-555555555555 --require-approvals true
  $ nexus apps update 11111111-2222-4333-8444-555555555555 --session-affinity true
  $ nexus apps update 11111111-2222-4333-8444-555555555555 --ship-gate warn
  $ nexus apps update 11111111-2222-4333-8444-555555555555 --build-size medium
  $ nexus apps update 11111111-2222-4333-8444-555555555555 --resource-quotas '{"cpuMhz":1000,"memoryMiB":1024,"maxInstances":5}'
  $ nexus apps update 11111111-2222-4333-8444-555555555555 --resource-quotas '{"cpuMhz":1000,"memoryMiB":1024,"minInstances":1,"maxInstances":10}'

Notes:
  --display-name SETS A LABEL AND NOTHING ELSE. The app's name stays its slug —
  the subdomain and the repo — and every command still takes the app id. The
  server trims the text and refuses more than 80 characters. An empty string
  (--display-name "") clears it, and people are then shown the slug again.
  --ship-gate IS THE FLAG THAT REACHES ALL THREE STATES. The app stores
  shipGateMode: OFF, WARN or ENFORCE, and this flag takes off, warn or enforce
  (any case).
    off      the gate never reads the repository.
    warn     the gate reads it, records what it found, and ships the deploy
             anyway. This is the on-ramp: turn it on across a fleet, then read
             "nexus apps audit list --type DEPLOYMENT_VERIFICATION_WARNED" to
             see how often ENFORCE would have refused before you enforce.
    enforce  a missing or red artifact refuses the deploy.
  --require-verification IS A TWO-STATE FLAG OVER A THREE-STATE FIELD, kept for
  scripts written before --ship-gate existed. true maps to ENFORCE and false to
  OFF, so it cannot reach WARN at all.
  PASSING BOTH IS REFUSED HERE, BEFORE THE REQUEST. The API resolves the
  contradiction in favour of shipGateMode — deliberately, since the boolean
  cannot express WARN — but a person who typed both flags on one command line
  made a mistake in that line, and silently discarding one of them is how the
  gate ends up in a state nobody chose. Pass --ship-gate alone.
  --build-size SETS WHAT THE IMAGE BUILDS ON, NOT WHAT IT SERVES ON: medium is
  7 GB and 4 vCPU, large is 15 GB and 8 vCPU (the default). A build that
  outgrows it fails with the step that ran out of memory named. It applies to
  the next build; a build already running keeps its size. It bites on the
  CodeBuild build executor only.
  --resource-quotas IS THE SIZE THE APP RUNS AT:
    cpuMhz        CPU per copy. 1000 is one vCPU. From 100.
    memoryMiB     memory per copy. 1024 is 1 GiB. From 128.
    maxInstances  how many copies run. From 1.
    minInstances  optional. The fewest copies that run. Set it below
                  maxInstances and the app follows its load: copies are added as
                  soon as their CPU is busy, and removed after five quiet
                  minutes, always between the two. LEFT OUT, THE COUNT IS FIXED
                  at maxInstances, so re-send it on every change to keep it.
  The largest size is the platform's to say and it grows as bigger machines come
  into service, so it is not written here: a value past it is refused, naming the
  field and its current maximum.
  --resource-quotas THAT RAISES THE MONTHLY ESTIMATE ASKS FIRST. Nothing changes
  until the new price is confirmed: at a terminal you are shown the month now,
  at the new size and the difference, and asked y/N. With minInstances you are
  shown the price at both ends and confirm the highest, once: the app is billed
  for the copies that ran. Pass --confirm-price to agree up front (scripts, CI);
  without a terminal and without it, the command prints the price and exits
  non-zero having changed nothing. A change that costs the same or less never
  asks.
`;

/** `nexus apps update` */
export function registerAppsUpdateCommand(apps: Command, program: Command): Command {
  const leaf = apps
    .command("update <appId>")
    .description("Update a Vibe app (partial — only the flags you pass change)")
    .option(
      "--display-name <text>",
      'Label people see for the app (≤80 characters). The slug never changes. Pass "" to clear it.'
    )
    .option(
      "--deploy-branch <branch>",
      "Branch whose pushes deploy (plain name, e.g. main or release/prod)."
    )
    .option("--description <text>", "Set the app description.")
    .option("--require-approvals <bool>", "Gate prod deploys behind approval. One of: true, false.")
    .option(
      "--session-affinity <bool>",
      "Pin each browser to one copy of the app (sticky cookie), for an app that keeps per-user state in memory. One of: true, false. Off by default.",
      booleanFlag
    )
    .option(
      "--ship-gate <mode>",
      "How hard the ship gate applies. One of: off, warn, enforce. warn checks the artifacts and ships anyway."
    )
    .option(
      "--require-verification <bool>",
      "Refuse deploys whose declared verification artifacts are missing or red. One of: true, false. Two-state: cannot reach warn — use --ship-gate."
    )
    .option(
      "--resource-quotas <json>",
      'Full Nomad quotas object, e.g. \'{"cpuMhz":1000,"memoryMiB":1024,"maxInstances":5}\'. Replaces the whole object.'
    )
    .option(
      "--build-size <size>",
      "Compute the app's image builds on, separate from its runtime quotas. One of: medium (7 GB), large (15 GB, the default). Applies from the next build."
    )
    .option(
      "--health-check <json>",
      "Full health-check policy object (path/port/timeouts/thresholds). Replaces the whole object."
    )
    .option(
      "--confirm-price",
      "Agree up front to the new monthly price a bigger --resource-quotas would cost. Without it you are asked."
    )
    .addHelpText("after", UPDATE_HELP)
    .action(async (appId: string, cmdOpts: AppsUpdateOptions) => {
      await runAppsUpdate(program, appId, cmdOpts);
    });

  return leaf;
}
