import type { Command } from "commander";

import { originOf } from "./origin-recorder";

export interface TreeNode {
  /** `["workflow", "node", "create"]` — what a caller types after `nexus`. */
  readonly path: readonly string[];
  readonly cmd: Command;
  /** A command with no subcommands of its own: where a caller lands. */
  readonly isLeaf: boolean;
  /** Absolute path of the module that registered it, when the stack named one. */
  readonly file?: string;
  /** 1-based line of the `.command()` call. */
  readonly line?: number;
}

/** Every command under the root, depth-first. Commander's own `help` excluded. */
export function walkTree(root: Command): TreeNode[] {
  const out: TreeNode[] = [];
  const visit = (cmd: Command, prefix: readonly string[]): void => {
    for (const sub of cmd.commands) {
      if (sub.name() === "help") continue;
      const p = [...prefix, sub.name()];
      const children = sub.commands.filter((c) => c.name() !== "help");
      const origin = originOf(sub);
      out.push({
        path: p,
        cmd: sub,
        isLeaf: children.length === 0,
        file: origin?.file,
        line: origin?.line
      });
      visit(sub, p);
    }
  };
  visit(root, []);
  return out;
}

/**
 * Does this tree carry command origins? For the CONTROL that says
 * `recordOrigins: false` actually did something — an optimisation that is
 * secretly a no-op is indistinguishable from one that works, if you only time it.
 *
 * 🚨 THIS IS THE CONTROL ON THE INSTRUMENT, NOT THE GATE. It reads a tree this
 * function's own caller built, so it can say the OPTION works and can say nothing
 * about which option the scan's call sites pass. `help-truth.test.ts` asserts both:
 * `buildCounters` for what the scan actually did, and this for the fact that
 * a zero there measures something — a counter reading zero because the recorder is
 * broken and one reading zero because the opt-out works are otherwise the same
 * number.
 */
export function originCount(root: Command): number {
  return walkTree(root).filter((n) => n.file !== undefined).length;
}
