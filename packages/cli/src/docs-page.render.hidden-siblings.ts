import type { DocNamespace } from "./docs-page.model";

/**
 * The "## Aliases" section of a generated namespace page: the hidden siblings that run
 * the namespace's own action. Hidden means no `--help` output lists them, so this page is
 * the only place a reader finds them. Empty when the namespace has none.
 */
export function renderHiddenSiblings(namespace: DocNamespace): string[] {
  if (namespace.hiddenSiblings.length === 0) return [];

  return [
    "## Aliases",
    "",
    "These are registered hidden, so they appear in NO `--help` output and no " +
      "rendered-help scrape can find them. Each runs the same action as " +
      `\`nexus ${namespace.name}\`:`,
    "",
    namespace.hiddenSiblings.map((alias) => `\`nexus ${alias}\``).join(" · "),
    ""
  ];
}
