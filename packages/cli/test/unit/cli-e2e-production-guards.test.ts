/**
 * The two production guards of the CLI e2e suite: `scripts/cli-e2e-reap-orphans.mjs`,
 * which BULK-DELETES `nexus_e2e_*` rows, and `packages/cli/test/e2e/lib.sh`, whose
 * flows CREATE them. Both must refuse every host a production backend answers on,
 * and both must let the staging host through.
 *
 * Both read `packages/cli/test/e2e/production-api-hosts.txt`. That list is
 * generated from the platform's deployment config, which lives in another
 * repository, so nothing here can regenerate it. What this file holds it to instead
 * is the SDK's region table (`@agent-nexus/sdk`'s `NEXUS_REGION_BASE_URLS`), written
 * by hand in another package: every host either names must be refused by BOTH
 * guards, so a region the SDK knows and the list lacks reds here.
 */
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

import { NEXUS_REGION_BASE_URLS } from "@agent-nexus/sdk";
import { describe, expect, it } from "vitest";

import { type ChildResult, spawnAsync } from "./support/child-process-async";

const REPO_ROOT = path.resolve(__dirname, "..", "..", "..", "..");

const read = (file: string): string => fs.readFileSync(file, "utf8");

describe("the CLI e2e production guards refuse every production host", () => {
  /**
   * 🚨 PRODUCTION SERVES MORE THAN ONE HOSTNAME IN MORE THAN ONE REGION, AND TWO
   * GUARDS REFUSE IT: the reaper BULK-DELETES and the e2e suite CREATES
   * `nexus_e2e_*` artifacts, so a host either guard lets through is a hole in a
   * production tenant.
   *
   * Both guards read `production-api-hosts.txt`: the shell suite because it also
   * runs in the public mirror, which holds `packages/` alone, and the reaper because
   * it travels with the CLI. A typed copy in either guard is the list that lags a
   * new region.
   *
   * So these arms RUN the guards rather than parsing them. A guard that stopped
   * consulting its list lets a production host through, and the arm reds on the
   * host it let through.
   *
   * 🔴 THE HOST LIST THE ARMS DRIVE IS NOT THE FILE ALONE. A guard and its list
   * shrink TOGETHER — drop the US host from the file and both guards stop refusing
   * it, so an arm iterating only over the file agrees with them and stays green. The
   * SDK's region table is written by hand in another package and does not shrink
   * with them, so its hosts are driven too.
   *
   * ⚠️ AND NEITHER GUARD MAY BE WIDENED TO THE REGISTRABLE DOMAIN. Both match by
   * SUBSTRING, and `api-staging.gpt.nexus` contains `gpt.nexus` — so a `gpt.nexus`
   * entry would refuse the staging target this whole suite exists to run against.
   * The staging arm pins that, against the real guards.
   */
  const REAPER = "scripts/cli-e2e-reap-orphans.mjs";
  const SHELL = "packages/cli/test/e2e/lib.sh";
  const SHELL_HOSTS = "packages/cli/test/e2e/production-api-hosts.txt";
  const STAGING_URL = "https://api-staging.gpt.nexus";

  /** Every production host either guard must refuse: the list's hosts plus the SDK's regions. */
  const productionHosts = (): string[] => [
    ...new Set([
      ...read(path.join(REPO_ROOT, SHELL_HOSTS))
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line !== ""),
      ...Object.values(NEXUS_REGION_BASE_URLS).map((url) => new URL(url).host)
    ])
  ];

  /**
   * The child's environment with every variable that would change a guard's verdict
   * removed, so a value exported on the runner cannot answer for the code.
   */
  const guardEnv = (extra: Record<string, string>): NodeJS.ProcessEnv => {
    const env = { ...process.env };
    for (const name of [
      "NEXUS_BASE_URL",
      "NEXUS_E2E_API_KEY",
      "NEXUS_STAGING_API_KEY",
      "NEXUS_E2E_ALLOW_PROD",
      "NEXUS_E2E_ALLOW_DEFAULT",
      "NEXUS_PROFILE",
      "NEXUS_BIN"
    ]) {
      delete env[name];
    }
    return { ...env, ...extra };
  };

  /**
   * The reaper with no API key: it refuses a production base URL BEFORE it checks
   * for a key, and refuses a non-production one ON the missing key — so no run of
   * this reaches the network.
   */
  const runReaper = (baseUrl: string): Promise<ChildResult> =>
    spawnAsync(process.execPath, [path.join(REPO_ROOT, REAPER), "--base-url", baseUrl], {
      cwd: os.tmpdir(),
      env: guardEnv({})
    });

  /**
   * The shell guard, sourced exactly as a flow sources it. `NEXUS_BASE_URL` set
   * means it never asks the CLI for a profile's URL, and `NEXUS_BIN=true` means
   * sourcing never looks for a built CLI — so no run of this reaches the network.
   */
  const runShellGuard = (
    baseUrl: string,
    shell = path.join(REPO_ROOT, SHELL)
  ): Promise<ChildResult> =>
    spawnAsync(
      "bash",
      ["-c", 'set -euo pipefail; source "$1"; assert_safe_target', "guard", shell],
      {
        cwd: os.tmpdir(),
        env: guardEnv({ NEXUS_BASE_URL: baseUrl, NEXUS_PROFILE: "ci", NEXUS_BIN: "true" })
      }
    );

  it("drives every host production is declared to serve, every region included", () => {
    const hosts = productionHosts();
    // FLOOR: the EU canonical host, its extras, and the US host. A set missing a
    // region drives every arm below over a world that no longer covers production.
    expect(hosts.length).toBeGreaterThanOrEqual(3);
    expect(hosts).toContain("api.nexusgpt.io");
    expect(hosts).toContain("api.gpt.nexus");
    expect(hosts).toContain("api.us.gpt.nexus");
  });

  it("the reaper refuses every production host", async () => {
    const hosts = productionHosts();
    // One assertion over every host, so a host let through is named rather than
    // aborting the arm on the first one.
    const runs = await Promise.all(
      hosts.map(async (host) => ({ host, run: await runReaper(`https://${host}`) }))
    );
    const letThrough = runs.flatMap(({ host, run }) => {
      return run.status === 2 && /REFUSED: \S+ is a production host/.test(run.stderr)
        ? []
        : [
            `${host}: exit ${String(run.status)} — ${run.stderr.trim() || run.error?.message || "no stderr"}`
          ];
    });
    expect(hosts.length).toBeGreaterThan(0);
    expect(letThrough).toEqual([]);
  });

  it("the CLI e2e guard refuses every production host", async () => {
    const hosts = productionHosts();
    const runs = await Promise.all(
      hosts.map(async (host) => ({ host, run: await runShellGuard(`https://${host}`) }))
    );
    const letThrough = runs.flatMap(({ host, run }) => {
      return run.status === 2 && run.stderr.includes(`matches the production host '${host}'`)
        ? []
        : [
            `${host}: exit ${String(run.status)} — ${run.stderr.trim() || run.error?.message || "no stderr"}`
          ];
    });
    expect(hosts.length).toBeGreaterThan(0);
    expect(letThrough).toEqual([]);
  });

  /**
   * THE CONTROL, and the arm that refuses the tempting widening: both guards must
   * let the staging host through, or every refusal above is a guard that refuses
   * everything. The reaper's let-through is its NEXT refusal, the missing key.
   */
  it("neither guard refuses the staging host it exists to let through", async () => {
    const reaper = await runReaper(STAGING_URL);
    expect(reaper.stderr).not.toMatch(/production host/);
    expect(reaper.stderr).toMatch(/REFUSED: NEXUS_E2E_API_KEY/);

    const shell = await runShellGuard(STAGING_URL);
    expect(shell.stderr).toBe("");
    expect(shell.status).toBe(0);
    expect(shell.stdout).toContain(`target: ${STAGING_URL}`);
  });

  /** Run `body` over a copy of the e2e directory with nothing of this repository around it. */
  const withE2eDirectoryAlone = async (body: (shell: string) => Promise<void>): Promise<void> => {
    const alone = fs.mkdtempSync(path.join(os.tmpdir(), "cli-e2e-alone-"));
    try {
      fs.cpSync(path.dirname(path.join(REPO_ROOT, SHELL)), alone, { recursive: true });
      await body(path.join(alone, path.basename(SHELL)));
    } finally {
      fs.rmSync(alone, { recursive: true, force: true });
    }
  };

  /**
   * The public mirror runs these flows with `packages/` and nothing else of this
   * repository. A guard that reaches outside its directory is green here and refuses
   * every run there, staging included.
   */
  it("the CLI e2e guard works from its own directory alone, as the public mirror runs it", async () => {
    await withE2eDirectoryAlone(async (shell) => {
      const staging = await runShellGuard(STAGING_URL, shell);
      expect(staging.stderr).toBe("");
      expect(staging.status).toBe(0);

      const production = await runShellGuard("https://api.us.gpt.nexus", shell);
      expect(production.status).toBe(2);
      expect(production.stderr).toContain("matches the production host 'api.us.gpt.nexus'");
    });
  });

  it("the CLI e2e guard refuses to run when its host list is missing or empty", async () => {
    await withE2eDirectoryAlone(async (shell) => {
      const list = path.join(path.dirname(shell), path.basename(SHELL_HOSTS));

      fs.writeFileSync(list, "\n");
      const empty = await runShellGuard(STAGING_URL, shell);
      expect(empty.status).toBe(2);
      expect(empty.stderr).toContain("the production host list is empty");

      fs.rmSync(list);
      const missing = await runShellGuard(STAGING_URL, shell);
      expect(missing.status).toBe(2);
      expect(missing.stderr).toContain("could not read the production host list");
    });
  });

  /**
   * The reaper copied with the host list and nothing else of this repository, at the
   * same relative paths: it must still refuse production and let staging through to
   * its key check, and it must refuse to run on a missing or empty list. A reaper that
   * reached any other file of this repository would fail here, which is what lets it
   * move with the CLI.
   */
  it("the reaper works with only its host list beside it, and refuses without one", async () => {
    const alone = fs.mkdtempSync(path.join(os.tmpdir(), "reaper-alone-"));
    try {
      const reaper = path.join(alone, REAPER);
      const list = path.join(alone, SHELL_HOSTS);
      fs.mkdirSync(path.dirname(reaper), { recursive: true });
      fs.mkdirSync(path.dirname(list), { recursive: true });
      fs.copyFileSync(path.join(REPO_ROOT, REAPER), reaper);
      fs.copyFileSync(path.join(REPO_ROOT, SHELL_HOSTS), list);
      const run = (baseUrl: string): Promise<ChildResult> =>
        spawnAsync(process.execPath, [reaper, "--base-url", baseUrl], {
          cwd: os.tmpdir(),
          env: guardEnv({})
        });

      const production = await run("https://api.us.gpt.nexus");
      expect(production.status).toBe(2);
      expect(production.stderr).toMatch(/REFUSED: \S+ is a production host/);

      const staging = await run(STAGING_URL);
      expect(staging.stderr).not.toMatch(/production host/);
      expect(staging.stderr).toMatch(/REFUSED: NEXUS_E2E_API_KEY/);

      fs.writeFileSync(list, "\n");
      const empty = await run(STAGING_URL);
      expect(empty.status).toBe(2);
      expect(empty.stderr).toContain("the production host list");
      expect(empty.stderr).toContain("is empty");

      fs.rmSync(list);
      const missing = await run(STAGING_URL);
      expect(missing.status).toBe(2);
      expect(missing.stderr).toContain("could not read the production host list");
    } finally {
      fs.rmSync(alone, { recursive: true, force: true });
    }
  });

  it("every host in the SDK's region table is on the guards' host list", () => {
    // The list itself, read the way both guards read it. The behavioural arms above
    // already refuse such a host through the union; this names the missing entry.
    const listed = read(path.join(REPO_ROOT, SHELL_HOSTS))
      .split("\n")
      .map((line) => line.trim());
    const sdkHosts = Object.values(NEXUS_REGION_BASE_URLS).map((url) => new URL(url).host);
    expect(sdkHosts.length).toBeGreaterThan(0);
    expect(sdkHosts.filter((host) => !listed.includes(host))).toEqual([]);
  });

  it("neither guard carries a typed copy of the production host list", () => {
    // Structural, beside the behavioural arms: a guard that refuses every host
    // today from a literal list is the guard that lags the next region.
    const reaper = read(path.join(REPO_ROOT, REAPER));
    const shell = read(path.join(REPO_ROOT, SHELL));
    expect(reaper).toContain(SHELL_HOSTS);
    expect(shell).toContain(path.basename(SHELL_HOSTS));
    const literals = [
      ...[...reaper.matchAll(/["'](api[a-z0-9.-]*\.(?:gpt\.nexus|nexusgpt\.io))["']/g)].map(
        (m) => `${REAPER}: ${m[1]}`
      ),
      ...[...shell.matchAll(/["'](api[a-z0-9.-]*\.(?:gpt\.nexus|nexusgpt\.io))["']/g)].map(
        (m) => `${SHELL}: ${m[1]}`
      )
    ].filter((entry) => !entry.endsWith("api-staging.gpt.nexus"));
    expect(literals).toEqual([]);
  });

  it("the reaper carries controls that must match nothing", () => {
    // A prefix matcher with no control is a matcher nobody can check. If a
    // control ever fires, the matcher is not doing what its name claims and the
    // script must abort BEFORE deleting anything.
    const reaper = read(path.join(REPO_ROOT, REAPER));
    expect(reaper).toMatch(/const CONTROLS = \[/);
    expect(reaper).toMatch(/ABORT: control/);
  });
});
