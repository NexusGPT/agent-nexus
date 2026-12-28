import { color, isJsonMode, printTable } from "../../../output";
import { type ListEnvVarsResponse } from "../../../vibe-wire-types";
import { scopeRank, toCardBindingRow, toEnvVarRow } from "./env-table-row";
import { maskEnvVar, warnValuesMasked } from "./mask-env-value";

/** Print an app's environment, its variables' values masked unless `reveal` is set. */
export function printEnvVarList(data: ListEnvVarsResponse, options: { reveal: boolean }): void {
  const envVars = options.reveal ? data.envVars : data.envVars.map(maskEnvVar);

  if (isJsonMode()) {
    // The wire envelope, key for key: `.envVars[]` and `.cardBindings[]` stay
    // where every jq consumer reads them. Only `.value` changes when masked.
    console.log(JSON.stringify({ ...data, envVars }, null, 2));
    if (!options.reveal && envVars.length > 0) warnValuesMasked();
    return;
  }

  // `?? []` collapses "this server predates cards" into "this app has none"
  // for RENDERING only. The distinction is preserved on the wire and in
  // --json; here both correctly produce a table with no card rows.
  const bindings = data.cardBindings ?? [];

  if (envVars.length === 0 && bindings.length === 0) {
    console.log(color.dim("Nothing set in this app's environment."));
    return;
  }

  // Sorted here rather than trusted from the wire: the two kinds arrive as two
  // arrays, each ordered within itself, so a merged order only exists if this
  // side makes one. Scope then name is the order the deployer resolves in.
  const rows = [...envVars.map(toEnvVarRow), ...bindings.map(toCardBindingRow)].sort(
    (a, b) => scopeRank(a.scope) - scopeRank(b.scope) || a.name.localeCompare(b.name)
  );

  printTable(rows, [
    { key: "id", label: "Id" },
    { key: "name", label: "Name" },
    { key: "value", label: "Value" },
    { key: "source", label: "Source" },
    { key: "card", label: "Card" },
    { key: "scope", label: "Scope" },
    { key: "status", label: "Status" },
    { key: "updatedAt", label: "Updated" }
  ]);
}
