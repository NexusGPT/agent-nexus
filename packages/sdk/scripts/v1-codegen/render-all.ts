import path from "node:path";

import { loadV1Domains } from "./contract-domains";
import { planV1 } from "./plan";
import { renderErrorCodesModule } from "./render-error-codes";
import { renderIdempotentWritesModule } from "./render-idempotent-writes";
import { renderOracleModule } from "./render-oracle";
import { renderResourcesModule } from "./render-resources";
import { renderTypesModule } from "./render-types";

/**
 * Every file the v1 generator owns, keyed by absolute path, rendered in memory.
 *
 * The writer (`../generate-v1-sdk.ts`) and the drift gate
 * (`../v1-sdk.codegen.test.ts`) both call this and nothing else, so the bytes a
 * person writes and the bytes CI compares come from one function.
 *
 * Paths resolve from THIS FILE, never from the working directory.
 */

const SDK_ROOT = path.resolve(__dirname, "../..");

export const V1_GENERATED_FILES = {
  types: path.join(SDK_ROOT, "src/v1/types.generated.ts"),
  resources: path.join(SDK_ROOT, "src/v1/resources.generated.ts"),
  errorCodes: path.join(SDK_ROOT, "src/v1/error-codes.generated.ts"),
  idempotentWrites: path.join(SDK_ROOT, "src/v1/idempotent-writes.generated.ts"),
  oracle: path.join(SDK_ROOT, "scripts/v1-sdk-types-equal-the-contract.generated.ts")
} as const;

export async function renderV1Files(): Promise<Record<string, string>> {
  const domains = await loadV1Domains();
  const plan = planV1(domains);
  return {
    [V1_GENERATED_FILES.types]: renderTypesModule(plan),
    [V1_GENERATED_FILES.resources]: renderResourcesModule(plan),
    [V1_GENERATED_FILES.errorCodes]: renderErrorCodesModule(),
    [V1_GENERATED_FILES.idempotentWrites]: renderIdempotentWritesModule(domains),
    [V1_GENERATED_FILES.oracle]: renderOracleModule(plan)
  };
}
