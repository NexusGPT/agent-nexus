/**
 * `apps deployments get` — a build job answered WITHOUT `logsRef`.
 *
 * The field is leaving the build job's answer, and this binary ships before the
 * backend stops sending it. So the detail view neither reads nor prints it, and
 * the same build job prints the same lines whether the key arrived or not.
 * `--json` is the untouched answer in both cases: it carries the key while the
 * backend sends it and simply lacks it afterwards.
 */

import { afterEach, describe, expect, it } from "vitest";

import { setJsonMode } from "../../../output";
import type { VibeBuildJobDto, VibeDeploymentDto } from "../../../vibe-deployment-wire-types";
import type { GetDeploymentResponse } from "../../../vibe-wire-types";
import { printDeploymentDetail } from "./print-deployment-detail";

const DEPLOYMENT: VibeDeploymentDto = {
  id: "00000000-0000-4000-8000-000000000007",
  vibeAppId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  color: "BLUE",
  versionNumber: 7,
  status: "HEALTHY",
  triggerSha: "25ba588eb586a4f0fe4cceaa3a48f0129b0de2e8",
  imageRef: "registry/app:25ba588",
  detectedPort: 3000,
  forceRebuild: false,
  errorReason: null,
  createdAt: "2026-09-23T10:00:00.000Z"
};

/** The build job as a backend that has stopped sending `logsRef` answers it. */
const BUILD_JOB_WITHOUT_LOGS_REF: VibeBuildJobDto = {
  id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  vibeDeploymentId: DEPLOYMENT.id,
  status: "SUCCEEDED",
  builder: "NIXPACKS",
  durationMs: 40_000,
  errorReason: null,
  waiting: null,
  createdAt: "2026-09-23T10:00:00.000Z"
};

/** The same build job as a backend that still sends the key answers it. */
const BUILD_JOB_WITH_LOGS_REF: VibeBuildJobDto = {
  ...BUILD_JOB_WITHOUT_LOGS_REF,
  logsRef: "s3://vibe-logs/build.log"
};

// eslint-disable-next-line no-control-regex
const plain = (s: string): string => s.replace(/\x1b\[[0-9;]*m/g, "");

function printed(buildJob: VibeBuildJobDto): string {
  const data: GetDeploymentResponse = { deployment: DEPLOYMENT, buildJob };
  const chunks: string[] = [];
  const original = console.log;
  console.log = (...args: unknown[]) => void chunks.push(args.map(String).join(" "));
  try {
    printDeploymentDetail(data);
  } finally {
    console.log = original;
  }
  return plain(chunks.join("\n"));
}

const row = (width: number, label: string, value: string): string =>
  `${label.padEnd(width)}  ${value}`;

describe("apps deployments get — a build job answered without logsRef", () => {
  afterEach(() => setJsonMode(false));

  /**
   * Reds when `printDeploymentDetail` reads `logsRef` again: the build job block
   * gains a `Logs      undefined` line, so the answer stops matching these lines.
   */
  it("prints the whole detail, and no Logs line", () => {
    expect(printed(BUILD_JOB_WITHOUT_LOGS_REF).split("\n")).toEqual([
      row(13, "Deployment", DEPLOYMENT.id),
      row(13, "Version", "v7"),
      row(13, "Status", "HEALTHY"),
      row(13, "Commit", "25ba588"),
      row(13, "Image", "registry/app:25ba588"),
      row(13, "Detected port", "3000"),
      row(13, "Error", "—"),
      row(13, "Created", "2026-09-23 10:00:00Z"),
      "",
      "Build job",
      row(8, "Id", BUILD_JOB_WITHOUT_LOGS_REF.id),
      row(8, "Status", "SUCCEEDED"),
      row(8, "Builder", "NIXPACKS"),
      row(8, "Duration", "40000ms"),
      row(8, "Error", "—")
    ]);
  });

  /**
   * Reds when the printer reads `logsRef` again: the answer that carries the key
   * prints it, the answer that lacks it prints `undefined`, and the two differ.
   */
  it("prints the same detail when the backend still sends the key", () => {
    expect(printed(BUILD_JOB_WITH_LOGS_REF)).toBe(printed(BUILD_JOB_WITHOUT_LOGS_REF));
  });

  /**
   * Reds when `--json` stops being the untouched answer — a key dropped from the
   * document while the backend still sends it, or one invented when it does not.
   */
  it("--json is the untouched answer, with the key while it is sent and without it after", () => {
    setJsonMode(true);

    expect(JSON.parse(printed(BUILD_JOB_WITH_LOGS_REF))).toEqual({
      deployment: DEPLOYMENT,
      buildJob: BUILD_JOB_WITH_LOGS_REF
    });
    expect(JSON.parse(printed(BUILD_JOB_WITHOUT_LOGS_REF))).toEqual({
      deployment: DEPLOYMENT,
      buildJob: BUILD_JOB_WITHOUT_LOGS_REF
    });
  });
});
