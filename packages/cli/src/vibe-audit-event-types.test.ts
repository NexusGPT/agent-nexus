import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { ENUM_NAME, renderGeneratedModule } from "./vibe-audit-event-types.codegen";
import { PUBLISHED_VIBE_AUDIT_EVENT_TYPES } from "./vibe-audit-event-types.conformance";
import { VIBE_AUDIT_EVENT_TYPES } from "./vibe-audit-event-types.generated";

const SRC_DIR = dirname(fileURLToPath(import.meta.url));
const GENERATED_PATH = join(SRC_DIR, "vibe-audit-event-types.generated.ts");

/**
 * The drift gate for `nexus vibe audit list --type`.
 *
 * The CLI cannot depend on `@nexusgpt/types` at runtime, so its copy of the
 * `VibeAuditEventType` enum is generated and committed. That is safe only
 * while something fails when the copy stops matching the published contract —
 * otherwise a new event type ships, the feed emits it, and the CLI refuses to
 * filter for a value it is printing on the very next line.
 *
 * The stale copy held 7 of 34 members. Every terminal deploy state was
 * missing, so a watcher written from `--help` could not detect a failure.
 */
describe("VIBE_AUDIT_EVENT_TYPES", () => {
  it(`reads a non-empty ${ENUM_NAME} from the published contract`, () => {
    // Guards the gate itself. An enum the published package stopped exporting
    // would yield an empty list on both sides, and every assertion below would
    // pass while checking nothing at all.
    expect(PUBLISHED_VIBE_AUDIT_EVENT_TYPES.length).toBeGreaterThan(0);
  });

  it("matches the published enum exactly, in declaration order", () => {
    expect([...VIBE_AUDIT_EVENT_TYPES]).toEqual([...PUBLISHED_VIBE_AUDIT_EVENT_TYPES]);
  });

  it("has a committed file byte-identical to a fresh render", () => {
    // Catches a hand-edit of the generated module — a reordered entry, a
    // changed doc comment — that the array comparison above cannot see.
    expect(readFileSync(GENERATED_PATH, "utf-8")).toBe(
      renderGeneratedModule(PUBLISHED_VIBE_AUDIT_EVENT_TYPES)
    );
  });

  it("covers the event types a deploy watcher must detect", () => {
    // Named explicitly rather than left to the comparison above: these four
    // are the terminal states of a deploy, and they are the ones whose absence
    // made a failure undetectable. A future refactor that narrows the
    // generated list has to fail on the names, not on a count.
    expect(VIBE_AUDIT_EVENT_TYPES).toContain("DEPLOYMENT_HEALTHY");
    expect(VIBE_AUDIT_EVENT_TYPES).toContain("DEPLOYMENT_FAILED");
    expect(VIBE_AUDIT_EVENT_TYPES).toContain("DEPLOYMENT_ROLLED_BACK_HEALTH_CHECK");
    expect(VIBE_AUDIT_EVENT_TYPES).toContain("DEPLOYMENT_ROLLED_BACK_COST_SAFETY");
  });
});
