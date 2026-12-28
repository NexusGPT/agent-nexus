import { examplesIn, helpOf } from "./help-text";
import { type Invocation, invocationsIn } from "./invocations";
import type { TreeNode } from "./walk-tree";
import { yieldToEventLoop } from "./yield-to-event-loop";

/** One printed `$ …` invocation, carrying the example line it came from. */
export type ExampleInvocation = Invocation & { readonly example: string };

export interface PrintedHelp {
  /** command label → the `--help` bytes a caller reads. */
  readonly helpByLabel: Map<string, string>;
  /** command label → every runnable invocation printed in that help. */
  readonly invocationsByLabel: Map<string, ExampleInvocation[]>;
}

/**
 * What each command's `--help` prints, and the invocations in it.
 *
 * 🚨 THE POPULATION IS INVOCATIONS, NOT LINES. `examplesIn` returns every `$ …`
 * line, and a `$` line need not run this CLI at all — `workspace restore`'s help
 * shows `$ rm ~/nexus/support-docs/notes/probe.md` to set the scene. Counting lines
 * would let that satisfy R0, certifying a command as exampled on a line that
 * invokes `rm`.
 */
export async function printedHelpOf(nodes: readonly TreeNode[]): Promise<PrintedHelp> {
  const helpByLabel = new Map<string, string>();
  const invocationsByLabel = new Map<string, ExampleInvocation[]>();
  for (const node of nodes) {
    await yieldToEventLoop();
    const label = node.path.join(" ");
    const help = helpOf(node.cmd);
    helpByLabel.set(label, help);
    invocationsByLabel.set(
      label,
      examplesIn(help).flatMap((example) =>
        invocationsIn(example).map((invocation) => ({ example, ...invocation }))
      )
    );
  }
  return { helpByLabel, invocationsByLabel };
}
