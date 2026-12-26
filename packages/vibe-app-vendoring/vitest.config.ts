import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Literal, not imported: this package is copied to NexusGPT/agent-nexus, which
    // strips `@nexusgpt/config`. `packages/cli/test/unit/test-runners-start-without-
    // sparkplug.test.ts` pins it to `V8_WORKAROUND_FLAGS` in `@nexusgpt/config`'s
    // `test-runner/v8-workaround.mjs`.
    poolOptions: { forks: { execArgv: ["--no-sparkplug"] } },
    environment: "node",
    include: ["src/**/*.test.ts"]
  }
});
