import type { Command } from "commander";

import { discoverRootRegistrars } from "../../../src/command-universe";
import { buildRootProgram } from "../../../src/root-program";
import { countBuild } from "./build-counters";
import { installOriginRecorder, recordingOriginsWhile } from "./origin-recorder";

/**
 * THE POPULATION BEHIND THE `--help` TRUTH GATE.
 *
 * `--help` is this CLI's contract, so every sentence in it can be WRONG, and the
 * expensive kind of wrong is an EXAMPLE: a reader copies it, the CLI or the API
 * refuses it, and the help that was meant to make the command usable first time
 * is what broke the attempt. An empirical audit of 674 shipped claims found 75
 * contradicted by observed behaviour. This folder is the STATIC half of that
 * audit, re-run on every commit, over every namespace.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * ONE POPULATION, TWO GATES
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * The tree is the REAL root program, from `src/root-program.ts` — the same object
 * `index.ts` parses with, program-level options included. A second walk beside it
 * would be a second thing to drift, so `help-truth.test.ts` asserts this
 * scanner's leaf set equals `command-universe`'s `deriveCommandLeaves()` exactly.
 * Two consumers, one population, and a disagreement is a RED rather than silence.
 *
 * Reading the REAL root matters beyond tidiness. A command-level option colliding
 * with a global (`custom-model --base-url`) never receives its value, because the
 * root consumes it across the whole of argv first. A tree rebuilt from the
 * namespace registrars carries no program-level options and is blind to that
 * entire class, and scraping them out of `index.ts` breaks on the next refactor.
 *
 * ⚠️ THE POPULATION MUST REFUSE, NOT DEGRADE. Every assertion over an empty tree
 * is VACUOUSLY TRUE — a gate reporting a clean pass over nothing. So every
 * discovery here throws on an empty result rather than returning one, and the
 * gate re-floors all of it.
 */

/**
 * The real root program, freshly built.
 *
 * Fresh on every call, and building one costs the whole CLI's registration — so a
 * caller parsing many argvs builds one and hands it to `exampleParser`.
 */
export function buildProgram(options: { recordOrigins?: boolean } = {}): Command {
  installOriginRecorder();
  const recordOrigins = options.recordOrigins ?? true;
  // Counted from the EFFECTIVE flag, never from `options`, so an absent option and
  // an explicit `true` are recorded as the same thing — which is what makes the
  // count blind to how a call site spells its opt-IN and sensitive only to whether
  // it opted OUT.
  countBuild(recordOrigins);
  return recordingOriginsWhile(recordOrigins, () => {
    const program = buildRootProgram();
    program.exitOverride();
    program.configureOutput({ writeOut: () => {}, writeErr: () => {} });
    if (program.commands.length === 0) {
      throw new Error("buildRootProgram() registered no commands — the population is empty");
    }
    return program;
  });
}

/**
 * How many root registrars `command-universe` discovers — for the CONTROL that
 * compares the two derivations. Memoised: that function re-reads the directory
 * and re-`import()`s every module on each call.
 */
let cachedRegistrars: Awaited<ReturnType<typeof discoverRootRegistrars>> | undefined;
export async function registrarCount(): Promise<number> {
  cachedRegistrars ??= await discoverRootRegistrars();
  return cachedRegistrars.length;
}
