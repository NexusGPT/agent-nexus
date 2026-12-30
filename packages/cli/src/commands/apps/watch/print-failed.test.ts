/**
 * `apps deploy --watch` — what a FAILED deployment tells the reader to do next.
 *
 * `apps deployments get` shows how the build ended and prints no build output,
 * and no CLI command does: the build's output is read in the console. So the two
 * closing lines name those two places, and neither calls the command a build
 * log.
 */

import { describe, expect, it } from "vitest";

import { printFailed } from "./print-failed";

const APP_ID = "11111111-2222-4333-8444-555555555555";
const DEPLOYMENT_ID = "66666666-7777-4888-8999-aaaaaaaaaaaa";

// eslint-disable-next-line no-control-regex
const plain = (s: string): string => s.replace(/\x1b\[[0-9;]*m/g, "");

function printed(errorReason: string | null): string[] {
  const chunks: string[] = [];
  const original = console.log;
  console.log = (...args: unknown[]) => void chunks.push(args.map(String).join(" "));
  try {
    printFailed(
      {
        kind: "failed",
        deployment: {
          id: DEPLOYMENT_ID,
          status: "FAILED",
          versionNumber: 7,
          errorReason,
          displacedBy: null
        }
      },
      APP_ID
    );
  } finally {
    console.log = original;
  }
  return plain(chunks.join("\n")).split("\n");
}

describe("apps deploy --watch — a failed deployment", () => {
  /**
   * Reds when a closing line goes back to offering `apps deployments get` as the
   * build log, or when the pointer at the console is dropped.
   */
  it("prints the verdict, the reason, and where the build's result and output are", () => {
    expect(printed("no lockfile found")).toEqual([
      "✗ v7 failed",
      "  no lockfile found",
      `  How the build ended: nexus apps deployments get ${APP_ID} ${DEPLOYMENT_ID}`,
      "  The build's output: in the console, on this deployment."
    ]);
  });

  /** Reds when a null reason prints a line of its own (`  null`). */
  it("prints no reason line when the deployment carries none", () => {
    expect(printed(null)).toEqual([
      "✗ v7 failed",
      `  How the build ended: nexus apps deployments get ${APP_ID} ${DEPLOYMENT_ID}`,
      "  The build's output: in the console, on this deployment."
    ]);
  });
});
