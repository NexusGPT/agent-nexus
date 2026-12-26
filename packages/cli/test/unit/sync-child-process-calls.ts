import { sameFileReach } from "@nexusgpt/types-testing/same-file-reach";
import ts from "typescript";

const { declarationOf, sameFileScope, testCallsReaching } = sameFileReach(ts);

/**
 * EVERY SYNCHRONOUS CHILD PROCESS A TEST CAN RUN WHILE IT IS IN FLIGHT, in one file —
 * read off its syntax tree, never matched as a word. `sync-child-process.ledger.test.ts`
 * runs it over every test-side file of every package and holds the result to
 * `sync-child-process.ledger.ts`.
 *
 * `execFileSync`, `execSync` and `spawnSync` hold the worker's event loop for the
 * child's whole life, and the worker answers vitest's RPC on that loop, so a long one
 * ends the run `Timeout calling "onTaskUpdate"` with every test passed and no file
 * named. `support/child-process-async.ts` is the awaited alternative.
 *
 * ── What counts ────────────────────────────────────────────────────────────
 *
 * A call of a sync spawner (`SYNC_SPAWNERS`: by its own name, as `cp.execSync`, or
 * through a local name an import or a `const` binds to one — and never a local the
 * file binds to something else, like a test's `const execFileSync = vi.fn()`) is a
 * finding when:
 *
 *  - TEST — a test or a hook reaches it: it sits in a callback handed to `it`,
 *    `test`, `bench` or a `before*`/`after*` hook, or in a same-file helper one of
 *    them reaches (`@nexusgpt/types-testing/same-file-reach` resolves helpers by declaration); or
 *  - EXPORTED — it sits in an exported helper no test in its own file reaches, or in
 *    a private helper one leads to. A support module's helpers are called from other
 *    files, which this scan does not follow, so they are counted rather than assumed
 *    safe; or
 *  - UNRESOLVED — it sits in a helper nothing in the file resolvably calls, like a
 *    method read through the interface its factory returns (`holderReach` below).
 *
 * ── What does not, and why ─────────────────────────────────────────────────
 *
 *  - Module scope and a `describe` body run at COLLECTION, before any test and
 *    with no test's RPC in flight; the stall guard exempts collection for the
 *    same reason. A helper only collection reaches is not counted either.
 *
 * ── What it cannot see ─────────────────────────────────────────────────────
 *
 *  - A sync spawner reached through another file's NON-exported function, or one
 *    handed in as a parameter (`run(execFileSync)`).
 *  - A child process run by a script a spec spawns — that is the child's loop.
 */

/** The child-process functions that block until the child exits. */
export const SYNC_SPAWNERS: ReadonlySet<string> = new Set([
  "execFileSync",
  "execSync",
  "spawnSync",
  "execaSync",
  "execaCommandSync"
]);

/** The calls that run under a test: the runner's own, never `describe` (collection). */
const TEST_TIME: ReadonlySet<string> = new Set([
  "it",
  "test",
  "bench",
  "beforeAll",
  "beforeEach",
  "afterAll",
  "afterEach"
]);

export interface SyncChildProcessCall {
  readonly line: number;
  readonly callee: string;
  readonly reached: "test" | "exported" | "unresolved";
}

/**
 * How a call no test in its file reaches can still run under one, through the named
 * helper holding it (`holder`, as `testCallsReaching` reports it), or undefined when
 * every way in ends at collection.
 *
 *  - EXPORTED — the helper, or any helper its uses lead out through, is exported, so
 *    another file may call it from a test. A private helper an exported one calls
 *    runs wherever the exported one does.
 *  - UNRESOLVED — the helper, or one its uses lead out through, has NO use this file
 *    resolves, so its caller is somewhere this scan cannot name. The ordinary shape
 *    is a test's: a method on the object a test-support factory returns, read through
 *    an interface the factory declares — `h.run()` resolves to the interface's
 *    signature, never to the method. The unknown caller is a reason to count it,
 *    never a reason to assume collection.
 *
 * A helper whose every use ends at module scope or in a `describe` body is
 * collection, and is not counted.
 */
function holderReach(
  holder: ts.Identifier,
  scope: ReturnType<typeof sameFileScope>,
  seen: ReadonlySet<ts.Node> = new Set()
): "exported" | "unresolved" | undefined {
  if (isExported(holder)) return "exported";
  const helper = holder.parent;
  // `same-file-reach` names a helper by exactly these four holders.
  if (
    !ts.isFunctionDeclaration(helper) &&
    !ts.isMethodDeclaration(helper) &&
    !ts.isVariableDeclaration(helper) &&
    !ts.isPropertyAssignment(helper)
  ) {
    return "unresolved";
  }
  const uses = scope.references.get(helper) ?? [];
  if (uses.length === 0) return "unresolved";
  const outward = uses.map((use) => {
    const outer = testCallsReaching(use, scope, TEST_TIME).holder;
    return outer === undefined || seen.has(outer.parent)
      ? undefined
      : holderReach(outer, scope, new Set([...seen, helper]));
  });
  return outward.includes("exported")
    ? "exported"
    : outward.includes("unresolved")
      ? "unresolved"
      : undefined;
}

/** The sync spawner a callee names, through an import alias or a `const` binding. */
function spawnerOf(callee: ts.Expression, checker: ts.TypeChecker): string | undefined {
  if (ts.isPropertyAccessExpression(callee)) {
    return SYNC_SPAWNERS.has(callee.name.text) ? callee.name.text : undefined;
  }
  if (!ts.isIdentifier(callee)) return undefined;
  // An import binds an ALIAS symbol, which has `declarations` and no `valueDeclaration`.
  const imported = checker.getSymbolAtLocation(callee)?.declarations?.find(ts.isImportSpecifier);
  if (imported !== undefined) {
    const name = (imported.propertyName ?? imported.name).text;
    return SYNC_SPAWNERS.has(name) ? name : undefined;
  }
  // A name this file binds is what it was bound TO, never its spelling: a test's
  // `const execFileSync = vi.fn()` spawns nothing, and `const run = execFileSync` does.
  const declared = declarationOf(checker, callee);
  if (declared !== undefined && ts.isVariableDeclaration(declared) && declared.initializer) {
    return spawnerOf(declared.initializer, checker);
  }
  if (declared !== undefined && ts.isFunctionDeclaration(declared)) return undefined;
  // Unbound here, or bound where the value cannot be read (a destructured `require`):
  // the spelling is all there is, and it is counted.
  return SYNC_SPAWNERS.has(callee.text) ? callee.text : undefined;
}

/** Whether a named helper is exported from its file. */
function isExported(holder: ts.Identifier): boolean {
  for (let at: ts.Node | undefined = holder; at !== undefined; at = at.parent) {
    if (ts.isVariableStatement(at) || ts.isFunctionDeclaration(at)) {
      return ts.getModifiers(at)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false;
    }
  }
  return false;
}

/** Every sync child-process call in one file that a test can run. */
export function findSyncChildProcessCalls(
  fileName: string,
  source: string
): SyncChildProcessCall[] {
  const scope = sameFileScope(fileName, source);
  const found: SyncChildProcessCall[] = [];
  const visit = (node: ts.Node): void => {
    const callee = ts.isCallExpression(node)
      ? spawnerOf(node.expression, scope.checker)
      : undefined;
    if (callee !== undefined) {
      const { calls, holder } = testCallsReaching(node, scope, TEST_TIME);
      const reached =
        calls.length > 0 ? "test" : holder === undefined ? undefined : holderReach(holder, scope);
      const line = scope.tree.getLineAndCharacterOfPosition(node.getStart(scope.tree)).line + 1;
      if (reached !== undefined) found.push({ line, callee, reached });
    }
    ts.forEachChild(node, visit);
  };
  visit(scope.tree);
  return found;
}
