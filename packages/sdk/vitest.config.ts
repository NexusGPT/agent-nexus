import { createRequire } from "node:module";

import { defineConfig } from "vitest/config";

import { WORKSPACE_SOURCE_ALIASES } from "./vitest.aliases";

const { anchoredAliasEntries }: typeof import("@nexusgpt/config/lib/source-aliases.cjs") =
  createRequire(__filename)("@nexusgpt/config/lib/source-aliases.cjs");

export default defineConfig({
  resolve: {
    alias: anchoredAliasEntries(WORKSPACE_SOURCE_ALIASES, __dirname)
  },
  test: {
    // Literal, not imported: this package is copied to NexusGPT/agent-nexus, which
    // strips `@nexusgpt/config`. `packages/cli/test/unit/test-runners-start-without-
    // sparkplug.test.ts` pins it to `V8_WORKAROUND_FLAGS` in `@nexusgpt/config`'s
    // `test-runner/v8-workaround.mjs`.
    poolOptions: { forks: { execArgv: ["--no-sparkplug"] } },
    environment: "node",
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"]
  }
});
