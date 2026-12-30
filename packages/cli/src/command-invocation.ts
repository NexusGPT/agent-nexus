import type { Command } from "commander";

/**
 * The line a reader pastes to run `command`, assembled from the node itself and
 * nothing typed:
 *
 * - the words are the parent chain, root first, with the program's own name;
 * - each registered argument contributes its usage form (`<taskId>`, `[path]`);
 * - each MANDATORY option (`requiredOption`) contributes its long flag and its
 *   placeholder. Commander's `required` means something else — the option takes a
 *   value when given — so it is never the test here.
 *
 * Optional options are left out on purpose: an instruction a reader should be able
 * to paste wraps and gets ignored once every optional flag rides along.
 *
 * `docs-artifacts.json` ships one per route id, so a consumer in another repository
 * (the track banner in `@nexusgpt/types`) names a runnable command without reading
 * this package's source.
 */
export function invocationOf(command: Command): string {
  const words: string[] = [];
  for (let node: Command | null = command; node !== null; node = node.parent) {
    words.unshift(node.name());
  }

  const parts = [...words];
  for (const argument of command.registeredArguments) {
    parts.push(argument.required ? `<${argument.name()}>` : `[${argument.name()}]`);
  }
  for (const option of command.options) {
    if (!option.mandatory) continue;
    // `option.flags` is the whole declaration (`-a, --agent <name>`); the short
    // alias is dropped so the line names the long flag, placeholder included.
    parts.push(option.flags.replace(/^-\w,\s*/, ""));
  }
  return parts.join(" ");
}
