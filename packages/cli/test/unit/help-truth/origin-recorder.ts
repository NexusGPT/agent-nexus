import path from "node:path";

import { Command } from "commander";

import { countStackCapture } from "./build-counters";

/** `Command` → `<absolute file>|<line>` of the `.command()` call that made it. */
const ORIGIN = new WeakMap<Command, string>();
let originInstalled = false;

/**
 * Whether the recorder below actually captures a stack, or just gets out of the way.
 *
 * 🚨 THIS FLAG IS MOST OF WHAT A BUILD COSTS. `new Error().stack` is captured once
 * per `.command()` call, so one tree pays one capture per command in the CLI, and
 * that capture is the majority of a build. `runHelpTruthScan` builds ONE tree it
 * reads origins from and ONE it parses every example against, which opts out.
 *
 * Re-derive both sides rather than trusting a figure here, from `packages/cli`:
 *
 * ```
 * pnpm exec tsx -e 'import {buildProgram} from "./test/unit/help-truth/build-program";
 *   for (const recordOrigins of [true, false]) {
 *     const t = performance.now();
 *     for (let i = 0; i < 40; i++) buildProgram({ recordOrigins });
 *     console.log(recordOrigins, (performance.now() - t) / 40, "ms/build");
 *   }'
 * ```
 *
 * DEFAULTS TO ON, and that direction is deliberate: a caller that forgets to say
 * anything gets the recording behaviour, and only a call site proved not to read
 * `TreeNode.file`/`.line` opts out. The failure of a wrong opt-out is then a
 * missing origin — loud, because `sourceSlices` silently drops a node with
 * no file and the scan's own `locatedNodes` floor would fall.
 *
 * 🔴 THE OPT-OUT IS HELD IN PLACE BY `buildCounters`, AND NOTHING ELSE COULD
 * HOLD IT. Reverting one call site to a bare `buildProgram()` changes no output,
 * breaks no assertion about the tree, and only makes the scan slower — as does going
 * back to a build per example. So the build counters are reported by the scan and
 * pinned by the gate, which is the only shape that observes what a CALL SITE passed
 * rather than what the option does when a spec calls it directly.
 */
let recordingOrigins = true;

/**
 * Tie every command commander creates to the source line that created it.
 *
 * Wrapping the prototype rather than matching source order: a file declares a
 * group and then its children, but nothing enforces that, and an ordering
 * assumption fails SILENTLY by attributing one command's source to another. The
 * stack frame is exact or absent, and absent is reported.
 */
export function installOriginRecorder(): void {
  if (originInstalled) return;
  originInstalled = true;
  const real = Command.prototype.command;
  (Command.prototype as unknown as { command: unknown }).command = function (
    this: Command,
    ...args: unknown[]
  ) {
    const created = (real as (...a: unknown[]) => Command).apply(this, args);
    if (!recordingOrigins) return created;
    // Counted HERE rather than beside the `ORIGIN.set` below, so it counts every
    // capture and not only the ones whose frame matched. The capture is the cost;
    // whether a frame was found afterwards is a different question.
    countStackCapture();
    const frame = (new Error().stack ?? "")
      .split("\n")
      .slice(2)
      .find((l) => l.includes(`${path.sep}commands${path.sep}`));
    if (frame) {
      // The parenthesised form FIRST, and as its own regex. As one alternation
      // the bare `at <file>:<line>` branch matches earlier in the string and
      // swallows the function name into the path — which produced a file called
      // `registerAccessCardCommands (/…/access-card.ts` that still LOOKED right
      // once the directory prefix was trimmed for display.
      const m =
        /\(([^()]*?):(\d+):\d+\)\s*$/.exec(frame) ?? /\bat\s+([^\s()]*?):(\d+):\d+\s*$/.exec(frame);
      if (m?.[1] && m[2]) ORIGIN.set(created, `${m[1]}|${m[2]}`);
    }
    return created;
  };
}

/** Where the source created this command, when the stack named a file. */
export function originOf(command: Command): { file: string; line: number } | undefined {
  const origin = ORIGIN.get(command)?.split("|");
  return origin?.[0] ? { file: origin[0], line: Number(origin[1]) } : undefined;
}

/**
 * Run one build with the recorder on or off.
 *
 * Saved and restored rather than set-then-forced-true, so a nested build cannot
 * strand the flag off and silently unlocate every later tree.
 */
export function recordingOriginsWhile<T>(record: boolean, build: () => T): T {
  const previous = recordingOrigins;
  recordingOrigins = record;
  try {
    return build();
  } finally {
    recordingOrigins = previous;
  }
}
