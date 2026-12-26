/**
 * A STAGING OUTAGE AND A CLI REGRESSION MUST NOT RENDER THE SAME WAY — AND THE
 * CLASSIFIER MUST NEVER TURN A FAILURE INTO A PASS.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHAT THIS PROTECTS
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `scripts/with-staging-reachable.sh` wraps both sweeps of the `CLI: Sweep (live staging)`
 * job in `.github/workflows/cli-sweep-live.yml`. Staging's backend pods share one node with
 * no PodDisruptionBudget (NexusGPT/nexus `deployment/config.yml`), so a node replacement takes
 * the API down for minutes, and an unwrapped sweep then reads as dozens of identical 503s.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🔴 THE ARM THAT MATTERS MOST IS `still reds a real regression`, NOT THE ONE
 *    THAT PROVES THE OUTAGE IS SURVIVED
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Both failure directions are real and they are not symmetric:
 *
 *   too strict — a 4-minute blip opens an incident nobody needed. Loud, measured, and somebody
 *                looks at it within minutes.
 *   too lax    — the sweep can no longer report a CLI regression, because every
 *                breakage now reads as "staging was flaky". SILENT, and it
 *                survives for weeks while printing a tick.
 *
 * So the assertions below are deliberately lopsided. TWO arms prove a confirmed
 * outage is survived. The rest prove that things which merely RESEMBLE one are
 * not, and the sharpest of them is `A CHANGE THAT BREAKS THE CLI GLOBALLY`: a change
 * to the HTTP client, `resolveBaseUrl()` or the auth header fails EVERY leaf
 * uniformly, which is exactly the shape of an outage. If uniformity were the
 * discriminator, that change would excuse its own defect.
 *
 * It is not the discriminator. The oracle is `curl` against the deployed API's
 * unauthenticated health route, so no CLI change can alter its answer — and with the
 * oracle saying REACHABLE the wrapper reports a CLI REGRESSION however many
 * leaves failed and whatever they said.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THE PROBE AND THE COMMAND ARE BOTH STUBS
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `STAGING_REACHABLE_PROBE` is read with `read -ra`, exactly the way `sweep.sh`
 * reads `NEXUS_BIN`, so whatever it names IS the oracle as far as the wrapper can
 * tell. That is what lets the classification be EXECUTED here with no credential,
 * no tenant and no network — the only way to prove the policy runs rather than
 * that its source contains the right line.
 *
 * A stubbed oracle can be told to say UNREACHABLE, which a real one cannot be
 * without taking staging down. Driving the real `scripts/staging-reachable.sh`
 * would measure today's staging and could only ever exercise one of the three
 * verdicts — the arms that matter are the other two.
 *
 * ⚠️ WHAT THIS SPEC CANNOT DO. It never calls the staging API, so it cannot prove
 * `staging-reachable.sh` maps today's responses to the right verdicts. That half
 * is one measurement and it is recorded rather than asserted: 2026-10-15 from the
 * Endurance, `https://api-staging.gpt.nexus/health` answered `http_code=200` in
 * 0.56s with no credential, and NexusGPT/nexus `apps/backend/src/main.ts` registers
 * that route as an alias of `/api/health` explicitly "for probes and tooling".
 *
 * It also does not drive the real `sweep.sh`: the wrapper's contract with any command
 * is its exit status and its argv, and both are driven here with a stub.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

// `spawnAsync`, never `spawnSync`/`execFileSync`: `sync-child-process.ledger.test.ts` refuses
// a new synchronous spawn on the test side, because one holds the vitest worker's event loop
// for the child's whole life. Directories go through `mkdirSync`; no child is needed for that.
import { spawnAsync } from "./support/child-process-async";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const WRAPPER = join(REPO_ROOT, "scripts", "with-staging-reachable.sh");
const ORACLE = join(REPO_ROOT, "scripts", "staging-reachable.sh");

let lab = "";

interface Run {
  readonly status: number;
  readonly out: string;
  /** One line per invocation the wrapped command actually made. */
  readonly invocations: readonly string[];
}

/**
 * `verdicts` is the sequence the stub ORACLE answers, one per reading, and it
 * repeats its LAST entry for ever after — so a run that polls more times than the
 * sequence is long is answered rather than crashing, and a test does not have to
 * predict the poll count.
 *
 * `exits` is the sequence the stub COMMAND exits with, under the same rule.
 */
interface Conditions {
  readonly verdicts: readonly ("REACHABLE" | "UNREACHABLE" | "UNMEASURED")[];
  readonly exits: readonly number[];
  /** Total seconds of WAITING this job is allowed. */
  readonly budgetSeconds: number;
  /**
   * Seconds of waiting already charged before this invocation. Setting it equal
   * to `budgetSeconds` is how a case asks for an EXHAUSTED budget — and that it
   * can be asked for directly, with no clock involved, is the point of the
   * budget counting waiting rather than wall-clock time.
   */
  readonly spentSeconds?: number;
  readonly pollSeconds?: number;
  readonly baseUrl?: string | null;
  /**
   * How long the wrapped command takes. The budget must NOT charge this, which is
   * the one property a wall-clock deadline gets wrong, so a case needs to be able
   * to make the command outlast the whole budget.
   */
  readonly commandSleepSeconds?: number;
  /**
   * Seconds from now at which `timeout-minutes` would kill the job. A wall clock,
   * unlike the wait budget, because that is what it models — and the wrapper must
   * stop and CLASSIFY before it rather than being killed mid-sweep.
   */
  readonly jobDeadlineOffset?: number;
  readonly retryReserveSeconds?: number;
}

async function run(name: string, conditions: Conditions): Promise<Run> {
  const dir = join(lab, name);
  mkdirSync(dir, { recursive: true });
  const probeLog = join(dir, "probe.count");
  const cmdLog = join(dir, "cmd.log");

  // A counter file, because each reading is a FRESH process and a shell variable
  // could not survive between them. `sed -n "<n>p"` with a clamp gives the
  // repeat-last-forever rule without any arithmetic on an empty line.
  writeFileSync(
    join(dir, "probe.sh"),
    [
      "#!/usr/bin/env bash",
      `n=$(( $(cat "${probeLog}" 2>/dev/null || echo 0) + 1 ))`,
      `echo "$n" > "${probeLog}"`,
      `all=(${conditions.verdicts.join(" ")})`,
      "if [[ $n -gt ${#all[@]} ]]; then n=${#all[@]}; fi",
      'v="${all[$((n - 1))]}"',
      'echo "$v http=stub"',
      'case "$v" in',
      "  REACHABLE) exit 0 ;;",
      "  UNREACHABLE) exit 1 ;;",
      "  *) exit 2 ;;",
      "esac"
    ].join("\n")
  );

  writeFileSync(
    join(dir, "cmd.sh"),
    [
      "#!/usr/bin/env bash",
      `echo "invoked $*" >> "${cmdLog}"`,
      // The wrapped command's RUNTIME, which the budget must not charge.
      `sleep ${String(conditions.commandSleepSeconds ?? 0)}`,
      `n=$(wc -l < "${cmdLog}" | tr -d ' ')`,
      `all=(${conditions.exits.join(" ")})`,
      "if [[ $n -gt ${#all[@]} ]]; then n=${#all[@]}; fi",
      'echo "the wrapped command ran, attempt $n"',
      'exit "${all[$((n - 1))]}"'
    ].join("\n")
  );

  // The SPEND file, pre-charged where a case needs the budget already gone. This
  // is the whole point of the new budget shape: what exhausts it is time spent
  // WAITING, so a case that wants an exhausted budget says so directly instead of
  // relying on wall-clock time having passed.
  const spentFile = join(dir, "wait-spent");
  writeFileSync(spentFile, `${String(conditions.spentSeconds ?? 0)}\n`);

  const env: Record<string, string> = {
    ...process.env,
    STAGING_REACHABLE_PROBE: `bash ${join(dir, "probe.sh")}`,
    STAGING_POLL_SECONDS: String(conditions.pollSeconds ?? 0),
    STAGING_WAIT_BUDGET_SECONDS: String(conditions.budgetSeconds),
    STAGING_WAIT_SPENT_FILE: spentFile
  };
  if (conditions.jobDeadlineOffset !== undefined) {
    env.STAGING_JOB_DEADLINE_EPOCH = String(
      Math.floor(Date.now() / 1000) + conditions.jobDeadlineOffset
    );
  }
  if (conditions.retryReserveSeconds !== undefined) {
    env.STAGING_RETRY_RESERVE_SECONDS = String(conditions.retryReserveSeconds);
  }
  if (conditions.baseUrl === null) delete env.NEXUS_BASE_URL;
  else env.NEXUS_BASE_URL = conditions.baseUrl ?? "https://api-staging.invalid";

  const result = await spawnAsync(
    "bash",
    [WRAPPER, "--label", "the stubbed command", "--", "bash", join(dir, "cmd.sh")],
    { cwd: REPO_ROOT, env, signal: AbortSignal.timeout(60_000) }
  );

  const invocations = existsSync(cmdLog)
    ? readFileSync(cmdLog, "utf8")
        .split("\n")
        .filter((l) => l !== "")
    : [];

  return {
    status: result.status ?? -1,
    out: `${result.stdout ?? ""}${result.stderr ?? ""}`,
    invocations
  };
}

/** Every scenario is run ONCE here; the cases read the stored outcome. */
const runs = new Map<string, Run>();

beforeAll(async () => {
  lab = mkdtempSync(join(tmpdir(), "staging-reachability-"));

  // The measured case: staging was UP when the job started, died mid-sweep, and
  // came back. Attempt 1 fails, the oracle confirms the outage, attempt 2 passes.
  runs.set(
    "outage-mid-command",
    await run("outage-mid-command", {
      verdicts: ["REACHABLE", "UNREACHABLE", "REACHABLE"],
      exits: [49, 0],
      budgetSeconds: 120
    })
  );

  // 🔴 THE BUDGET IS SPENT BY WAITING, NOT BY THE CLOCK — the one case a
  // wall-clock deadline gets wrong, and the one that would have fired on every
  // healthy-paced sweep rather than on an edge case.
  //
  // The command outlasts the ENTIRE budget (4s of runtime against 3s) and then
  // fails inside a confirmed outage. Under a wall-clock deadline opened before
  // the command there is nothing left to wait with, so this is an immediate
  // infrastructure refusal. Charging only the waiting leaves the budget whole,
  // so the retry happens and the recovered API answers it.
  // ⚠️ THE FOURTH VERDICT IS LOAD-BEARING AND THIS ARM WAS VACUOUS WITHOUT IT.
  // `wait_for_recovery` probes BEFORE it tests the budget, so an oracle that
  // answers REACHABLE on the loop's first reading returns without the budget
  // check ever executing — and the wall-clock mutant then passes this case, which
  // is a void control rather than a protected tree. Staying UNREACHABLE for one
  // poll is what forces the elapsed test to run.
  runs.set(
    "slow-command-then-outage",
    await run("slow-command-then-outage", {
      verdicts: ["REACHABLE", "UNREACHABLE", "UNREACHABLE", "REACHABLE"],
      exits: [49, 0],
      budgetSeconds: 3,
      commandSleepSeconds: 4,
      pollSeconds: 1
    })
  );

  // Staging was already down when the job reached the sweep. The wrapper waits
  // rather than spending a sweep on a dead host.
  runs.set(
    "outage-before-command",
    await run("outage-before-command", {
      verdicts: ["UNREACHABLE", "REACHABLE"],
      exits: [0],
      budgetSeconds: 120
    })
  );

  // 🔴 THE ADVERSARIAL ARM. Every call fails, uniformly, exactly like an outage —
  // and the oracle says the API is answering. This is a change that broke the CLI's
  // HTTP client, and it must not be excused by resembling weather.
  runs.set(
    "regression-uniform",
    await run("regression-uniform", {
      verdicts: ["REACHABLE"],
      exits: [66, 66],
      budgetSeconds: 120
    })
  );

  // A long outage that never lifts inside the budget. The command is still ATTEMPTED
  // once the budget is spent — the sweep is the instrument, not the probe.
  runs.set(
    "outage-never-recovers",
    await run("outage-never-recovers", {
      verdicts: ["UNREACHABLE"],
      exits: [49],
      budgetSeconds: 60,
      spentSeconds: 60
    })
  );

  // 🔴 THE JOB RUNS OUT OF TIME BEFORE THE RETRY, AND `exits: [49, 0]` IS WHAT
  // MAKES THIS ARM DISCRIMINATING. A second attempt would have SUCCEEDED, so a
  // 120 here can only come from the deadline gate refusing to start it — not
  // from the command. The real thing being proved is a negative: no sweep is
  // started that `timeout-minutes` would kill, because a kill prints no verdict
  // at all and that is the red this whole script exists to replace.
  runs.set(
    "no-job-time-for-retry",
    await run("no-job-time-for-retry", {
      verdicts: ["REACHABLE", "UNREACHABLE", "REACHABLE"],
      exits: [49, 0],
      budgetSeconds: 60,
      jobDeadlineOffset: 5,
      retryReserveSeconds: 300
    })
  );

  // The wait itself must respect the job deadline: the budget says 8s, the job
  // has ~2, and waiting the budget would spend the job and report nothing.
  //
  // ⚠️ THE BUDGET IS 8 AND NOT 600 FOR THE MUTANT'S SAKE. Removing the cut makes
  // this arm wait the whole budget, so a realistic 600 would park the suite for
  // ten minutes and the negative control would be unrunnable. 8 against 2 still
  // demonstrates the cut, and both arms terminate in seconds.
  runs.set(
    "wait-cut-by-job-deadline",
    await run("wait-cut-by-job-deadline", {
      verdicts: ["UNREACHABLE"],
      exits: [49],
      budgetSeconds: 8,
      jobDeadlineOffset: 2,
      pollSeconds: 1
    })
  );

  // 🔴 THE ORACLE IS WRONG, IN THE DIRECTION THAT WOULD BLOCK A GOOD BRANCH. It says
  // UNREACHABLE for ever and the sweep passes anyway, which is what happens if the
  // health route starts 5xx-ing while the API serves every other path. Nothing about
  // this run may be refused: the act succeeded.
  runs.set(
    "oracle-wrong-but-sweep-passes",
    await run("oracle-wrong-but-sweep-passes", {
      verdicts: ["UNREACHABLE"],
      exits: [0],
      budgetSeconds: 60,
      spentSeconds: 60
    })
  );

  // The oracle itself cannot answer. Neither a pass nor an infrastructure excuse.
  runs.set(
    "oracle-unmeasured",
    await run("oracle-unmeasured", {
      verdicts: ["REACHABLE", "UNMEASURED"],
      exits: [7],
      budgetSeconds: 120
    })
  );

  // A coverage outage with staging healthy — exit 7 from the id sweep.
  runs.set(
    "coverage-outage",
    await run("coverage-outage", {
      verdicts: ["REACHABLE"],
      exits: [7, 7],
      budgetSeconds: 120
    })
  );

  runs.set(
    "no-base-url",
    await run("no-base-url", {
      verdicts: ["REACHABLE"],
      exits: [0],
      budgetSeconds: 120,
      baseUrl: null
    })
  );
});

afterAll(() => {
  if (lab !== "") rmSync(lab, { recursive: true, force: true });
});

const outcome = (key: string): Run => {
  const r = runs.get(key);
  if (r === undefined) throw new Error(`the '${key}' scenario did not run at all`);
  return r;
};

describe("a confirmed staging outage is survived", () => {
  it("passes when the command succeeds against the recovered API", () => {
    expect(outcome("outage-mid-command").status).toBe(0);
  });

  it("ran the command twice, the second time after the outage was confirmed", () => {
    expect(outcome("outage-mid-command").invocations).toHaveLength(2);
  });

  it("says the first attempt died inside a confirmed outage, so the pass is not silent", () => {
    expect(outcome("outage-mid-command").out).toContain(
      "attempt 1 died inside a CONFIRMED staging outage"
    );
  });

  it("does not charge the wrapped command's RUNTIME to the wait budget", () => {
    // 4s of command against a 3s budget. A wall-clock deadline makes this 120.
    expect(outcome("slow-command-then-outage").status).toBe(0);
  });

  it("…and the retry really happened, so the pass is evidence and not a shortcut", () => {
    expect(outcome("slow-command-then-outage").invocations).toHaveLength(2);
  });

  it("waits before spending the command when staging is already down", () => {
    expect(outcome("outage-before-command").status).toBe(0);
  });

  it("…and the command then ran exactly ONCE, so the wait replaced a doomed run", () => {
    expect(outcome("outage-before-command").invocations).toHaveLength(1);
  });
});

describe("🔴 a real CLI regression still reds", () => {
  // Each arm is its own `it` on purpose. A failing assertion throws and aborts
  // the rest of its block, so two arms in one `it` means a mutant scores exactly
  // one of them — whichever is written first — and the other is never run.
  it("propagates the command's own exit code, never 0 and never 120", () => {
    expect(outcome("regression-uniform").status).toBe(66);
  });

  it("names it a CLI REGRESSION even though EVERY call failed, uniformly", () => {
    expect(outcome("regression-uniform").out).toContain("VERDICT = CLI REGRESSION");
  });

  it("does not retry a regression — one attempt, because nothing was owed", () => {
    expect(outcome("regression-uniform").invocations).toHaveLength(1);
  });

  it("never reports a regression as an infrastructure problem", () => {
    expect(outcome("regression-uniform").out).not.toContain("VERDICT = INFRASTRUCTURE");
  });

  it("passes a coverage outage through untouched — exit 7 is a finding about ROWS", () => {
    expect(outcome("coverage-outage").status).toBe(7);
  });
});

describe("an infrastructure refusal is a FAILURE, never an abstention", () => {
  it("exits 120, which is non-zero, so the run cannot read as a pass", () => {
    expect(outcome("outage-never-recovers").status).toBe(120);
  });

  it("ATTEMPTED the command once anyway, so the refusal is backed by a real run", () => {
    // Not zero. The wait is a courtesy; the sweep is the evidence. A refusal raised
    // without attempting the act would be a permission oracle acting as the gate.
    expect(outcome("outage-never-recovers").invocations).toHaveLength(1);
  });

  it("says the CLI is not the cause, which is the whole diagnostic value", () => {
    expect(outcome("outage-never-recovers").out).toContain("this is NOT the CLI");
  });

  it("says no code change clears it, so nobody edits the CLI chasing it", () => {
    expect(outcome("outage-never-recovers").out).toContain("NO CODE CHANGE CLEARS THIS");
  });

  it("never claims a pass", () => {
    expect(outcome("outage-never-recovers").out).not.toContain("VERDICT = PASS");
  });
});

describe("🔴 a WRONG oracle cannot fail a run whose sweep passes", () => {
  it("passes, because the act is the instrument and the act succeeded", () => {
    expect(outcome("oracle-wrong-but-sweep-passes").status).toBe(0);
  });

  it("raises no infrastructure refusal over a sweep that came back clean", () => {
    expect(outcome("oracle-wrong-but-sweep-passes").out).not.toContain("VERDICT = INFRASTRUCTURE");
  });

  it("says out loud that it is running the command against the probe's advice", () => {
    expect(outcome("oracle-wrong-but-sweep-passes").out).toContain(
      "running the stubbed command ANYWAY"
    );
  });
});

describe("🔴 a job that cannot finish a retry refuses instead of being killed", () => {
  it("exits 120 — classified, never a timeout kill", () => {
    expect(outcome("no-job-time-for-retry").status).toBe(120);
  });

  it("did NOT start the second attempt, which would have passed", () => {
    // The discriminator: `exits[1]` is 0, so an attempt 2 that ran would have
    // made this run green. One invocation proves the gate, not the command.
    expect(outcome("no-job-time-for-retry").invocations).toHaveLength(1);
  });

  it("says it ran out of job time rather than blaming the CLI", () => {
    expect(outcome("no-job-time-for-retry").out).toContain(
      "a second attempt needs — so it was NOT started"
    );
  });

  it("still names infrastructure, so the reader is not sent to their diff", () => {
    expect(outcome("no-job-time-for-retry").out).toContain("this is NOT the CLI");
  });

  it("cuts the WAIT by the job deadline rather than waiting into the kill", () => {
    expect(outcome("wait-cut-by-job-deadline").out).toContain("by this JOB's own deadline");
  });
});

describe("an oracle that cannot answer is a THIRD rendering, not a default", () => {
  it("propagates the command's own exit code rather than inventing one", () => {
    expect(outcome("oracle-unmeasured").status).toBe(7);
  });

  it("says outright that this is neither a pass nor an infrastructure excuse", () => {
    expect(outcome("oracle-unmeasured").out).toContain(
      "This is NOT a pass and it is NOT an infrastructure excuse"
    );
  });

  it("renders as UNCLASSIFIED, distinct from both other verdicts", () => {
    expect(outcome("oracle-unmeasured").out).toContain("VERDICT = UNCLASSIFIED");
  });
});

describe("the renderings are mutually exclusive", () => {
  // The whole point of the change is that a reader can tell the two apart at a
  // glance. One verdict token per run, and no run carries another's.
  const TOKENS = [
    "VERDICT = PASS",
    "VERDICT = CLI REGRESSION",
    "VERDICT = INFRASTRUCTURE",
    "VERDICT = UNCLASSIFIED"
  ] as const;

  const EXPECTED: readonly (readonly [string, string])[] = [
    ["outage-mid-command", "VERDICT = PASS"],
    ["slow-command-then-outage", "VERDICT = PASS"],
    ["outage-before-command", "VERDICT = PASS"],
    ["regression-uniform", "VERDICT = CLI REGRESSION"],
    ["outage-never-recovers", "VERDICT = INFRASTRUCTURE"],
    ["no-job-time-for-retry", "VERDICT = INFRASTRUCTURE"],
    ["wait-cut-by-job-deadline", "VERDICT = INFRASTRUCTURE"],
    ["oracle-unmeasured", "VERDICT = UNCLASSIFIED"]
  ];

  it("every scenario carries EXACTLY ONE verdict token", () => {
    const carried = EXPECTED.map(([key]) => {
      const text = outcome(key).out;
      return `${key}: ${TOKENS.filter((t) => text.includes(t)).join(" + ") || "NONE"}`;
    });
    expect(carried).toEqual(EXPECTED.map(([key, token]) => `${key}: ${token}`));
  });

  it("an infrastructure refusal and a regression do not share an exit code", () => {
    expect(outcome("outage-never-recovers").status).not.toBe(outcome("regression-uniform").status);
  });
});

describe("the classifier refuses rather than guessing", () => {
  it("exits 121 with no NEXUS_BASE_URL, because nothing could be classified", () => {
    expect(outcome("no-base-url").status).toBe(121);
  });

  it("…and did not run the command, so a config defect cannot read as a pass", () => {
    expect(outcome("no-base-url").invocations).toHaveLength(0);
  });
});

describe("the wrapped command's argv arrives intact", () => {
  // 🚨 THE WORKFLOW WRAPS A MULTI-WORD COMMAND WITH FLAGS —
  // `-- bash packages/cli/scripts/sweep.sh --profile ci --strict` — and a wrapper
  // that dropped or re-split any of them would run a DIFFERENT sweep. `--strict`
  // is the flag that promotes WARN to FAIL, so losing it silently relaxes the
  // gate while every verdict line above still reads correct.
  it("passes every argument through, in order, including ones that look like its own flags", async () => {
    const dir = join(lab, "argv");
    mkdirSync(dir, { recursive: true });
    const echo = join(dir, "echo-argv.sh");
    writeFileSync(echo, '#!/usr/bin/env bash\nprintf "ARGV:[%s]\\n" "$*"\nexit 0\n');
    const probe = join(dir, "probe.sh");
    writeFileSync(probe, '#!/usr/bin/env bash\necho "REACHABLE http=200"\nexit 0\n');

    const result = await spawnAsync(
      "bash",
      [
        WRAPPER,
        "--label",
        "argv fidelity",
        "--",
        "bash",
        echo,
        "--profile",
        "ci",
        "--strict",
        "--label",
        "not mine"
      ],
      {
        cwd: REPO_ROOT,
        env: {
          ...process.env,
          NEXUS_BASE_URL: "https://api-staging.invalid",
          STAGING_REACHABLE_PROBE: `bash ${probe}`,
          STAGING_POLL_SECONDS: "0",
          STAGING_WAIT_BUDGET_SECONDS: "60",
          STAGING_WAIT_SPENT_FILE: join(dir, "wait-spent")
        },
        signal: AbortSignal.timeout(30_000)
      }
    );

    expect(result.stdout).toContain("ARGV:[--profile ci --strict --label not mine]");
  });
});

describe("the oracle enumerates its verdicts rather than defaulting", () => {
  // 🚨 THE ORACLE IS DRIVEN HERE WITH NO NETWORK AT ALL. `NEXUS_BASE_URL` unset
  // is the one branch that needs neither curl nor a host, and it is the branch
  // whose wrong direction would be worst: a probe that reported UNREACHABLE on a
  // missing variable would excuse every failure in a misconfigured job.
  it("reports UNMEASURED, never UNREACHABLE, when there is no API to probe", async () => {
    const env = { ...process.env };
    delete env.NEXUS_BASE_URL;
    const result = await spawnAsync("bash", [ORACLE], { env, signal: AbortSignal.timeout(30_000) });
    expect(`${result.status} ${(result.stdout ?? "").trim()}`).toBe(
      "2 UNMEASURED http=- — NEXUS_BASE_URL is unset, so there is no API to probe"
    );
  });

  it("maps 502/503/504/000 to UNREACHABLE and nothing else — read off the source", () => {
    // Read out of the script rather than restated: a copy here would keep
    // agreeing with itself after the enumeration was broadened, and broadening
    // it is how a 500 or a 404 starts excusing a regression.
    const source = readFileSync(ORACLE, "utf8");
    const arm = /^ {2}(502 \| 503 \| 504 \| 000)\)$/m.exec(source);
    expect(arm?.[1]).toBe("502 | 503 | 504 | 000");
  });

  it("has a catch-all that is UNMEASURED, so an unenumerated code is never excused", () => {
    const source = readFileSync(ORACLE, "utf8");
    const tail = source.slice(source.lastIndexOf("  *)"));
    expect(tail).toContain("UNMEASURED http=$HTTP_CODE");
  });
});
