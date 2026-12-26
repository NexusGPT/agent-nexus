import { readFileSync } from "node:fs";
import { join } from "node:path";

import { eachOrRefuse } from "@nexusgpt/types-testing/each-or-refuse";
import { shrinkOnlyLedger } from "@nexusgpt/types-testing/shrink-only-ledger";
import { listWorkingTreeFiles } from "@nexusgpt/types-testing/tracked-files";
import { describe, expect, it } from "vitest";

import {
  SYNC_CHILD_PROCESS_BY_DESIGN,
  SYNC_CHILD_PROCESS_BY_DESIGN_CEILING,
  SYNC_CHILD_PROCESS_DEBT,
  SYNC_CHILD_PROCESS_DEBT_CEILING
} from "./sync-child-process.ledger";
import { findSyncChildProcessCalls, type SyncChildProcessCall } from "./sync-child-process-calls";

/**
 * NO NEW SYNCHRONOUS CHILD PROCESS RUNS WHILE A TEST IS IN FLIGHT, IN ANY PACKAGE.
 *
 * A sync spawn holds the vitest worker's event loop for the child's life, and the worker answers
 * vitest's RPC on that loop, so a long one ends the run `Timeout calling "onTaskUpdate"` with
 * every test passed and no file named. `sync-child-process-calls.ts` says what counts and what
 * the scan cannot see; what remains today is held at its count in `sync-child-process.ledger.ts`,
 * which may only go down.
 *
 * ONE GATE, ONE POPULATION: every test-side file under `packages/` — a `*.test.*`, a
 * `*.testkit.*`, or anything under a package's `test/` directory — whichever package it is in.
 * Every package's tests run on the same kind of vitest worker, so one ledger reads them all and
 * no file can be in two populations or in none.
 *
 * A production module is not in it, though tests call it: a sync spawn in the CLI itself is the
 * CLI's behaviour, judged by what the CLI needs, and it is reached from another file — the blind
 * spot the scan already names.
 */

const REPO_ROOT = join(__dirname, "..", "..", "..", "..");

/** Test-side by NAME: a spec, a test kit, or anything under a package's own `test/` tree. */
const isTestSide = (path: string): boolean =>
  /\.[cm]?[jt]sx?$/.test(path) &&
  !/\.d\.[cm]?ts$/.test(path) &&
  (/\.(test|testkit)\.[cm]?[jt]sx?$/.test(path) || /^packages\/[^/]+\/test\//.test(path));

const files = listWorkingTreeFiles({
  root: REPO_ROOT,
  trees: ["packages"],
  knownMembers: { packages: ["packages/cli/test/install/install-harness.ts"] },
  keep: isTestSide
});

/** Test-side files across every package, observed 2026-12-26 on `main`: 506. Specs are added, so a floor. */
const FILE_FLOOR = 506;

type Finding = SyncChildProcessCall & { readonly file: string };
const findings: Finding[] = files.flatMap((file) =>
  findSyncChildProcessCalls(file, readFileSync(join(REPO_ROOT, file), "utf8")).map((call) => ({
    ...call,
    file
  }))
);

const GATE = shrinkOnlyLedger<Finding>({
  population: "synchronous child processes a test in any package can run while it is in flight",
  findings,
  keyOf: (finding) => finding.file,
  locate: ({ file, line, callee, reached }) => `${file}:${line} ${callee} (${reached})`,
  ledgerCounts: {
    ...SYNC_CHILD_PROCESS_DEBT,
    ...Object.fromEntries(
      Object.entries(SYNC_CHILD_PROCESS_BY_DESIGN).map(([file, row]) => [file, row.allows])
    )
  },
  ceiling: SYNC_CHILD_PROCESS_DEBT_CEILING + SYNC_CHILD_PROCESS_BY_DESIGN_CEILING,
  remedy:
    "A test now blocks its worker's event loop on a child process. Await it instead — " +
    "`spawnAsync` in packages/cli/test/unit/support/child-process-async.ts.",
  drainProofControl: {
    name: "test-side files under packages/: specs, test kits, and files under a package's test/",
    keys: files,
    memberOf: (finding) => finding.file,
    floor: FILE_FLOOR
  },
  rowCheck: {
    name: "a by-design row says why the block is the subject's, and is in one map only",
    offender: (key) => {
      const row = SYNC_CHILD_PROCESS_BY_DESIGN[key];
      if (row === undefined) return null;
      return row.reason.trim().length < 40 || key in SYNC_CHILD_PROCESS_DEBT ? key : null;
    }
  }
});

describe("the census read every package's tests", () => {
  it(`reads at least ${FILE_FLOOR} files`, () => {
    expect(files.length).toBeGreaterThanOrEqual(FILE_FLOOR);
  });

  it("holds specs and test kits of more than one package, and no production module", () => {
    // The population is a FILTER over one tree, so both halves are pinned: members that must
    // be in it, from different packages and by each naming rule, and a production module that
    // must not.
    expect(files).toContain("packages/cli/test/install/install-harness.ts");
    expect(files).toContain("packages/cli/src/shell-code.testkit.ts");
    expect(files).toContain("packages/sdk/src/http-client.test.ts");
    expect(files).toContain("packages/mcp-server/src/config.test.ts");
    expect(files).toContain("packages/sdk/scripts/v1-sdk.codegen.test.ts");
    expect(files).not.toContain("packages/cli/src/route-not-deployed.ts");
  });
});

describe("no new synchronous child process under a running test", () => {
  it.each(
    eachOrRefuse(
      GATE.checks.map((check) => [check.name, check] as const),
      "the checks shrinkOnlyLedger builds — a fixed set, never derived from the ledger"
    )
  )("%s", (_name, check) => {
    expect(check.actual, check.message).toEqual(check.expected);
  });
});
