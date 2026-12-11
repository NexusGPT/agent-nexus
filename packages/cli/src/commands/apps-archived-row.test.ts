import { describe, expect, it, vi } from "vitest";

import type { VibeAppDto } from "../vibe-wire-types";
import { printVibeApp } from "./apps/_shared/print-vibe-app";

/**
 * `apps get` says an app is archived, and since when. Without the row an archived
 * app prints exactly like one nobody has deployed to lately.
 */
const APP: VibeAppDto = {
  id: "11111111-1111-4111-8111-111111111111",
  organizationId: "22222222-2222-4222-8222-222222222222",
  name: "greeter",
  description: null,
  requireApprovals: false,
  requireVerification: false,
  shipGateMode: "OFF",
  deployBranch: "main",
  resourceQuotas: { cpuMhz: 1000, memoryMiB: 1024, maxInstances: 5 },
  buildComputeSize: "MEDIUM",
  healthCheckConfig: {},
  publicUrl: null,
  visibility: "PRIVATE",
  edgeReachability: null,
  edgeReachabilityAt: null,
  edgeReachabilityDetail: null,
  createdByUserId: null,
  createdAt: "2026-10-02T10:00:00.000Z",
  updatedAt: "2026-10-02T10:00:00.000Z"
};

/** What `apps get` prints for the app, as one string. */
function printed(app: VibeAppDto): string {
  const lines: string[] = [];
  const spy = vi.spyOn(console, "log").mockImplementation((...args: unknown[]) => {
    lines.push(args.map(String).join(" "));
  });
  try {
    printVibeApp(app);
  } finally {
    spy.mockRestore();
  }
  return lines.join("\n");
}

describe("apps get — the Archived row", () => {
  it("prints since when an archived app has been archived", () => {
    const output = printed({ ...APP, archivedAt: "2026-12-01T09:30:00.000Z" });

    expect(output).toContain("Archived");
    expect(output).toContain("2026-12-01 09:30:00Z");
  });

  it("prints no row for a live app, nor for a server that reports no such field", () => {
    expect(
      [printed({ ...APP, archivedAt: null }), printed(APP)].map((o) => /Archived/.test(o))
    ).toEqual([false, false]);
  });
});
