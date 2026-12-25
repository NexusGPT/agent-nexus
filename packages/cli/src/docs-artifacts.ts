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

import { discoverRootRegistrars } from "./command-universe";
import { buildDocNamespaces } from "./docs-page.model";
import { GENERATED_MARKER, renderNamespacePage } from "./docs-page.render";
import { isKnownIssuesRouteLabel } from "./known-issues-route-label.conformance";
import { allRouteIds } from "./util/route-id";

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
  /** The `.mdx` page, byte for byte what `generate-cli-docs.ts` writes. */
  readonly page: string;
}

export interface DocsArtifacts {
  readonly format: typeof DOCS_ARTIFACTS_FORMAT;
  /** The marker a generated page carries; a page without it is authored and held. */
  readonly generatedMarker: string;
  readonly routeIds: readonly string[];
  readonly pages: readonly DocsArtifactPage[];
}

/**
 * Every command's route id, sorted and unique.
 *
 * @throws when the walk is implausibly small, or when an id is one the known-issues
 *   read end refuses, because no `route:` label could ever reach that command.
 */
export async function cliRouteIds(): Promise<string[]> {
  const program = new Command();
  program.name("nexus").exitOverride();
  for (const registrar of await discoverRootRegistrars()) {
    registrar.register(program);
  }
  const routeIds = [...new Set(allRouteIds(program))].sort();

  if (routeIds.length < MINIMUM_PLAUSIBLE_ROUTES) {
    throw new Error(
      `the tree walk produced ${routeIds.length} route id(s), below the floor of ` +
        `${MINIMUM_PLAUSIBLE_ROUTES}. That is a broken walk, not a small CLI.`
    );
  }

  const unlabellable = routeIds.filter((id) => !isKnownIssuesRouteLabel(id));
  if (unlabellable.length > 0) {
    throw new Error(
      `${unlabellable.length} command(s) have a route id the known-issues read end cannot ` +
        `accept, so no \`route:\` label could ever reach them: ${unlabellable.join(", ")}. ` +
        "Rename the command to dot-separated lowercase, or widen " +
        "KnownIssuesForRouteParamsSchema in @nexus/types."
    );
  }
  return routeIds;
}

/**
 * The whole artifact.
 *
 * @throws when the namespace walk is empty (a broken walk would ship zero pages and
 *   read as "every page was removed") or when {@link cliRouteIds} refuses.
 */
export async function buildDocsArtifacts(): Promise<DocsArtifacts> {
  const [namespaces, routeIds] = await Promise.all([buildDocNamespaces(), cliRouteIds()]);
  if (namespaces.length === 0) {
    throw new Error("the tree walk produced 0 namespaces. That is a broken walk, not an empty CLI.");
  }

  return {
    format: DOCS_ARTIFACTS_FORMAT,
    generatedMarker: GENERATED_MARKER,
    routeIds,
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
