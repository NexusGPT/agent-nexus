import { type DeclarationSite, markSeen, shortName, type SourceIndex } from "./module-index";

/**
 * Which DECLARATION does a call written in `file` actually reach?
 *
 * The file's own declarations win, then its own imports. 🚨 A NAME THAT IS
 * NEITHER IS UNRESOLVED, AND THE EDGE IS DROPPED RATHER THAN GUESSED — falling
 * back to a tree-wide lookup would reinstate the exact collision this index
 * exists to remove, and it would do it only on the names most likely to collide.
 *
 * `transport.send` in a file that neither declares nor imports `send` therefore
 * ends the walk, which is the correct reading: nothing syntactic here knows what
 * `transport` is.
 */
/**
 * Follow a site to the module that DECLARES it, hopping re-export barrels.
 *
 * 🚨 A BARREL IS A WAYPOINT, NOT A DESTINATION. `export { x } from "./y"` declares
 * nothing, so asking the barrel's `calls` for `x` misses and the walk ends — which
 * reports an action as reaching no printer and makes the command abstain from a
 * `--json` shape line it should carry. `index-reexports.ts`'s header owns the
 * measured case.
 *
 * ⚠️ A `seen` SET RATHER THAN A HOP BUDGET. A barrel cycle — two modules each
 * re-exporting the other's name — is a real shape `export *` makes easy, and a
 * budget turns an infinite loop into a silently truncated walk at whatever number
 * someone picked. Visiting each (file, name) once terminates on the graph's own
 * size and needs no constant.
 *
 * 🔴 THE CHAIN ENDS UNRESOLVED RATHER THAN AT THE LAST BARREL, which is the same
 * discipline `resolveDeclaration` keeps for an unknown name: a barrel has no body,
 * so returning one would hand the walk a module with nothing in it to read and
 * classify the leaf from an empty scope.
 */
function declarationOf(index: SourceIndex, from: DeclarationSite): DeclarationSite | null {
  const seen = new Map<string, Set<string>>();
  let site: DeclarationSite | undefined = from;

  while (site !== undefined) {
    if (!markSeen(seen, site)) return null;

    const module = index.get(site.file);
    if (module === undefined) return null;
    if (module.calls.has(site.name)) return site;

    site = module.reexports.get(site.name);
  }

  return null;
}

export function resolveDeclaration(
  index: SourceIndex,
  file: string,
  call: string
): DeclarationSite | null {
  const module = index.get(file);
  if (module === undefined) return null;

  const parts = call.split(".");

  if (parts.length > 1) {
    const namespaceFile = module.namespaces.get(parts[0]);
    if (namespaceFile !== undefined) {
      const declared = declarationOf(index, { file: namespaceFile, name: parts[1] });
      if (declared !== null) return declared;
    }
  }

  for (const candidate of parts.length > 1 ? [call, shortName(call)] : [call]) {
    if (module.calls.has(candidate)) return { file, name: candidate };

    const imported = module.imports.get(candidate);
    if (imported !== undefined) {
      const declared = declarationOf(index, imported);
      if (declared !== null) return declared;
    }
  }

  return null;
}
