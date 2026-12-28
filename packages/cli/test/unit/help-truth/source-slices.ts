// Every `!` below follows an explicit bounds or length check, or a regex match already
// tested for null. A widening `?? ""` would turn an impossible index into a SILENTLY
// EMPTY value, the exact false green this scanner exists to prevent.
/* eslint-disable @typescript-eslint/no-non-null-assertion -- see the note above */

import { readFileSync } from "node:fs";

import type { TreeNode } from "./walk-tree";

/**
 * The source text belonging to one command: from its own `.command()` line to the
 * next command registered in the same FILE, or the end of it.
 *
 * A group's slice therefore stops at its first child, which is what makes an SDK
 * call found inside it belong to the group rather than to a subcommand.
 */
export function sourceSlices(nodes: readonly TreeNode[]): Map<TreeNode, string> {
  const byFile = new Map<string, TreeNode[]>();
  for (const n of nodes) {
    if (!n.file || !n.line) continue;
    const list = byFile.get(n.file) ?? [];
    list.push(n);
    byFile.set(n.file, list);
  }
  const out = new Map<TreeNode, string>();
  for (const [file, list] of byFile) {
    const lines = readFileSync(file, "utf8").split("\n");
    const sorted = [...list].sort((a, b) => a.line! - b.line!);
    for (let i = 0; i < sorted.length; i++) {
      const from = sorted[i]!.line! - 1;
      const to = i + 1 < sorted.length ? sorted[i + 1]!.line! - 1 : lines.length;
      out.set(sorted[i]!, lines.slice(from, to).join("\n"));
    }
  }
  return out;
}
