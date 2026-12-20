import {
  installStallGuard,
  STALL_GUARD_INSTALLED
} from "@nexusgpt/types-testing/event-loop-stall-guard";
import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";

// Binds the guard to THIS runner's hooks, in every worker `vitest.config.ts` starts, and
// leaves the marker `unit/event-loop-stall-guard-is-installed.test.ts` reads to prove it ran.
// The binding is per runner because the guard's package imports none.
const guard = installStallGuard({ beforeAll, beforeEach, afterEach, afterAll });

Reflect.set(globalThis, STALL_GUARD_INSTALLED, {
  boundCpuMs: guard.boundCpuMs,
  warnCpuMs: guard.warnCpuMs
});
