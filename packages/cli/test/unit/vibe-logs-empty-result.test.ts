import { describeCensus, takeCensus, VIBE_LOG_PIPELINE_STATUSES } from "@nexusgpt/types";
import { describe, expect, it, vi } from "vitest";

import { judgeLogPipeline } from "../../src/commands/apps/logs/judge-log-pipeline";
import { runAppLogsRead } from "../../src/commands/apps/logs/run-app-logs-read";
import type { VibeLogPipelineHealthDto } from "../../src/vibe-wire-types";

/**
 * S4.3 — `nexus apps logs` never prints nothing with exit 0 on a broken pipeline.
 *
 * Here rather than beside the judge because the census needs the SERVER's
 * status registry, and the published CLI may import `@nexusgpt/types` only from
 * its conformance modules (`src/wire-types-bundle.test.ts`). A spec under
 * `test/` is outside that rule.
 *
 * The population is every status the gateway can send, plus the verdict an
 * older gateway never sends at all — the one branch a status list cannot
 * contain and a published CLI still meets. Each is judged against an EMPTY
 * read: `healthy` must succeed WITH a note saying the window really is empty;
 * every other branch must fail. A status added upstream reds here until the CLI
 * has been shown to judge it.
 */
/**
 * The tenant's page route, and nothing else: the one network call the command makes.
 * Everything between its answer and the exit code is the real command.
 */
const tenant = vi.hoisted(() => {
  const answer: { lines: readonly unknown[]; pipeline: VibeLogPipelineHealthDto | undefined } = {
    lines: [],
    pipeline: undefined
  };
  return { answer };
});
vi.mock("../../src/util/tenant-http", () => ({
  tenantRequest: async () => tenant.answer
}));

/** A pipeline verdict in one status, as a gateway sends it. */
const verdictIn = (
  status: (typeof VIBE_LOG_PIPELINE_STATUSES)[number]
): VibeLogPipelineHealthDto => ({
  status,
  reason: "all_nodes_reporting",
  detail: "a verdict",
  expectedNodes: 2,
  reportingNodes: 2,
  silentNodes: [],
  checkedAt: "2026-09-29T12:00:00.000Z"
});

/** The exit code `nexus apps logs` leaves after one EMPTY page read under `pipeline`. */
async function exitCodeOfEmptyRead(
  pipeline: VibeLogPipelineHealthDto | undefined
): Promise<number> {
  const before = process.exitCode;
  const stderr = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
  try {
    process.exitCode = undefined;
    tenant.answer = { lines: [], pipeline };
    await runAppLogsRead({}, "app_census", { from: 0, to: 1, limit: 100, follow: false });
    return Number(process.exitCode ?? 0);
  } finally {
    stderr.mockRestore();
    process.exitCode = before;
  }
}

describe("nexus apps logs — every empty-result branch", () => {
  it("judges an EMPTY read under every pipeline status, and a missing verdict, correctly", () => {
    const branches = [...VIBE_LOG_PIPELINE_STATUSES, "absent"] as const;
    const correct = branches.filter((status) => {
      const judgement = judgeLogPipeline(
        status === "absent"
          ? undefined
          : {
              status,
              reason: "all_nodes_reporting",
              detail: "a verdict",
              expectedNodes: 2,
              reportingNodes: 2,
              silentNodes: [],
              checkedAt: "2026-09-29T12:00:00.000Z"
            },
        0
      );
      return status === "healthy"
        ? judgement.kind === "trusted" && judgement.note !== null
        : judgement.kind === "untrusted";
    });
    const verdict = takeCensus(
      {
        name: "empty-result branches of nexus apps logs",
        source: "VIBE_LOG_PIPELINE_STATUSES in packages/types, plus an absent verdict",
        members: [...branches],
        floor: 4
      },
      correct
    );
    expect(verdict.kind, describeCensus(verdict)).toBe("complete");
  });
  it("exits non-zero on an EMPTY read under every broken pipeline status and a missing verdict, and zero when healthy", async () => {
    const branches = [...VIBE_LOG_PIPELINE_STATUSES, "absent"] as const;
    const correct: string[] = [];
    for (const status of branches) {
      const code = await exitCodeOfEmptyRead(status === "absent" ? undefined : verdictIn(status));
      if (status === "healthy" ? code === 0 : code !== 0) correct.push(status);
    }
    const verdict = takeCensus(
      {
        name: "exit codes of an empty nexus apps logs read",
        source: "VIBE_LOG_PIPELINE_STATUSES in packages/types, plus an absent verdict",
        members: [...branches],
        floor: 4
      },
      correct
    );
    expect(verdict.kind, describeCensus(verdict)).toBe("complete");
  });
});
