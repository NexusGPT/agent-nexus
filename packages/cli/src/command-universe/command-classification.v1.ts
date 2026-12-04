import { V1_ROUTE_COMMANDS } from "../commands/v1/generated/index.generated";
import type { CommandDisposition } from "./disposition";

/**
 * DECLARED DISPOSITIONS, every `nexus v1` leaf — all `registration-only`.
 *
 * ONE SLICE of the single table `./command-classification.ts` assembles. Unlike
 * the hand-written slices it is not a list, because its population is not
 * hand-written: one leaf per Public API v1 route, from the same generated tables
 * `commands/v1.ts` registers, so a route added to the contract is classified by
 * the same regeneration that makes it a command.
 *
 * WHY ALL OF THEM ARE `registration-only`. The sweep asserts such a leaf EXISTS
 * and never fires it. A generated leaf carries no human judgement that it is safe
 * to invoke blind against an environment, which is what `safe` means, and the
 * promotion rule on `COMMAND_CLASSIFICATION` is an INVOCATION against a live
 * environment, never a reading. The same routes' hand-written commands keep their
 * own, hand-made dispositions in the other slices.
 */
export const V1_ROUTES_CLASSIFICATION: Readonly<Record<string, CommandDisposition>> =
  Object.fromEntries(
    V1_ROUTE_COMMANDS.map((route): [string, CommandDisposition] => [
      `v1 ${route.domain} ${route.operation}`,
      "registration-only"
    ])
  );
