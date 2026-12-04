import path from "node:path";

import { loadV1Domains } from "../../../sdk/scripts/v1-codegen/contract-domains";
import { planV1 } from "../../../sdk/scripts/v1-codegen/plan";
import { moduleName, renderDomainModule, renderIndexModule } from "./render";
import { buildRouteModels } from "./route-model";

/**
 * Every file the `nexus v1` generator owns, keyed by absolute path, rendered in
 * memory. The writer (`../generate-v1-commands.ts`) and the drift spec
 * (`test/unit/v1-commands.codegen.test.ts`) both call this and nothing
 * else, so the bytes written and the bytes compared come from one function.
 *
 * The plan is the SDK generator's own (`planV1` over `loadV1Domains`), imported
 * by source path from `packages/sdk/scripts/` — never re-derived here — so a
 * domain, a method name or an argument order cannot differ between `client.v1`
 * and the command that calls it.
 */

export const V1_GENERATED_DIR = path.resolve(__dirname, "../../src/commands/v1/generated");

export async function renderV1CommandFiles(): Promise<Record<string, string>> {
  const groups = buildRouteModels(planV1(await loadV1Domains()));
  const files: Record<string, string> = {};
  for (const { domain, routes } of groups) {
    files[path.join(V1_GENERATED_DIR, `${moduleName(domain.domain.file)}.ts`)] = renderDomainModule(
      domain.domain.file,
      domain.propertyName,
      routes
    );
  }
  files[path.join(V1_GENERATED_DIR, "index.generated.ts")] = renderIndexModule(
    groups.map((g) => g.domain.domain.file)
  );
  return files;
}
