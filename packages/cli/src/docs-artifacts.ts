/**
 * What the published CLI carries for the repository that serves its docs and its
 * known-issues `route:` labels: every rendered `--help` page, each screen of it apart,
 * and the route id of every command.
 *
 * `pnpm build` writes it to `dist/docs-artifacts.json` (`scripts/emit-docs-artifacts.ts`),
 * and `files: ["dist"]` ships it. A consumer pins a release and reads that file; it never
 * reads this package's source, which lives in a different repository from the docs.
 *
 * Every field is built by the same functions the in-repo generators call
 * (`buildDocNamespaces`, `renderNamespacePage`, `allRouteIds`), so the artifact and a
 * fresh local projection cannot disagree.
 */
import { Command } from "commander";

import { invocationOf } from "./command-invocation";
import { discoverRootRegistrars } from "./command-universe";
import { buildDocNamespaces } from "./docs-page.model";
import { GENERATED_MARKER, renderNamespacePage } from "./docs-page.render";
import { routeIdOf } from "./util/route-id";

/** The file name under `dist/`. Consumers resolve it next to the package's `package.json`. */
export const DOCS_ARTIFACTS_FILE = "docs-artifacts.json";

/** Bumped on any change a consumer has to read differently. */
export const DOCS_ARTIFACTS_FORMAT = 1;

/**
 * Below this many route ids the tree walk is broken, not the CLI small: writing it
 * would turn every `route:` label in the consumer into a "no such command" warning.
 */
export const MINIMUM_PLAUSIBLE_ROUTES = 50;

/** One `--help` screen, exactly as `renderNamespacePage` fences it. */
export interface DocsArtifactScreen {
  readonly path: string;
  readonly hidden: boolean;
  readonly help: string;
}

/** One namespace page: its own screen, its leaf screens, and the rendered page. */
export interface DocsArtifactPage {
  readonly name: string;
  readonly help: string;
  readonly commands: readonly DocsArtifactScreen[];
  /** The `.mdx` page, byte for byte what the docs repository commits. */
  readonly page: string;
}

export interface DocsArtifacts {
  readonly format: typeof DOCS_ARTIFACTS_FORMAT;
  /** The marker a generated page carries; a page without it is authored and held. */
  readonly generatedMarker: string;
  readonly routeIds: readonly string[];
  /**
   * The line that runs each command, keyed by its route id — words, arguments and
   * mandatory options, as {@link invocationOf} assembles them. Added in format 1
   * without a bump: a reader that ignores it reads everything else unchanged.
   */
  readonly invocations: Readonly<Record<string, string>>;
  readonly pages: readonly DocsArtifactPage[];
}

/**
 * Every command's route id, sorted and unique, with the line that runs it.
 *
 * Whether each id is one the known-issues read end accepts is judged by
 * `known-issues-route-label.conformance.test.ts`, never here: this runs inside `pnpm build`,
 * including the public mirror's, which cannot install the private `@nexusgpt/types`.
 *
 * @throws when the walk is implausibly small.
 */
export async function cliCommands(): Promise<{
  readonly routeIds: string[];
  readonly invocations: Record<string, string>;
}> {
  const program = new Command();
  program.name("nexus").exitOverride();
  for (const registrar of await discoverRootRegistrars()) {
    registrar.register(program);
  }
  const invocations: Record<string, string> = {};
  const visit = (command: Command): void => {
    if (command.parent) {
      const id = routeIdOf(command);
      invocations[id] ??= invocationOf(command);
    }
    for (const child of command.commands as Command[]) visit(child);
  };
  visit(program);
  const routeIds = Object.keys(invocations).sort();

  if (routeIds.length < MINIMUM_PLAUSIBLE_ROUTES) {
    throw new Error(
      `the tree walk produced ${routeIds.length} route id(s), below the floor of ` +
        `${MINIMUM_PLAUSIBLE_ROUTES}. That is a broken walk, not a small CLI.`
    );
  }
  return { routeIds, invocations };
}

/** Every command's route id, sorted and unique. */
export async function cliRouteIds(): Promise<string[]> {
  return (await cliCommands()).routeIds;
}

/**
 * The whole artifact.
 *
 * @throws when the namespace walk is empty (a broken walk would ship zero pages and
 *   read as "every page was removed") or when {@link cliCommands} refuses.
 */
export async function buildDocsArtifacts(): Promise<DocsArtifacts> {
  const [namespaces, { routeIds, invocations }] = await Promise.all([
    buildDocNamespaces(),
    cliCommands()
  ]);
  if (namespaces.length === 0) {
    throw new Error(
      "the tree walk produced 0 namespaces. That is a broken walk, not an empty CLI."
    );
  }

  return {
    format: DOCS_ARTIFACTS_FORMAT,
    generatedMarker: GENERATED_MARKER,
    routeIds,
    invocations: Object.fromEntries(routeIds.map((id) => [id, invocations[id] as string])),
    pages: namespaces.map((namespace) => ({
      name: namespace.name,
      help: namespace.help,
      commands: namespace.commands.map((command) => ({
        path: command.path,
        hidden: command.hidden,
        help: command.help
      })),
      page: renderNamespacePage(namespace)
    }))
  };
}
