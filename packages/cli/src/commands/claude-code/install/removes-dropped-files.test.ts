import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../../../output";
import type { SkillFile } from "../../../skills-content.generated";
import type { SkillsCorpus } from "../../../skills-corpus/corpus";
import type { PlatformIo } from "../../../skills-corpus/platform";
import type { ResolvedCorpus } from "../../../skills-corpus/resolve";
import { resolveClaudeTarget } from "../../../util/claude-target";
import type { SkillsInstallOpts } from "../_shared/skills-install.types";
import { runSkillsInstallToTarget } from "./run-install";

type Tree = Record<string, string>;

const io: PlatformIo = {
  baseUrl: "https://api.test.example",
  cliVersion: "1.5.0",
  fetch: async () => {
    throw new Error("the installer itself makes no network call");
  },
  globals: {}
};

const toFiles = (tree: Tree): SkillFile[] =>
  Object.entries(tree).map(([file, content]) => ({ path: file, content }));

function shipping(
  skills: Record<string, Tree>,
  rest: { hooks?: Tree; agents?: Tree; settings?: string } = {}
): SkillsCorpus {
  return {
    commitSha: "a".repeat(40),
    skills: Object.fromEntries(
      Object.entries(skills).map(([slug, tree]) => [
        slug,
        { slug, description: slug, files: toFiles(tree) }
      ])
    ),
    skillList: Object.keys(skills),
    claudeMd: "",
    sharedFiles: [],
    settingsJson: rest.settings ?? "",
    hookFiles: toFiles(rest.hooks ?? {}),
    agentFiles: toFiles(rest.agents ?? {})
  };
}

let root: string;
let printed: string[];
let exitCode: typeof process.exitCode;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "skills-dropped-"));
  printed = [];
  exitCode = process.exitCode;
  setJsonMode(true);
  vi.spyOn(console, "log").mockImplementation((...args) => void printed.push(args.join(" ")));
  vi.spyOn(console, "error").mockImplementation((...args) => void printed.push(args.join(" ")));
});

afterEach(() => {
  vi.restoreAllMocks();
  setJsonMode(false);
  process.exitCode = exitCode;
  fs.rmSync(root, { recursive: true, force: true });
});

const at = (relative: string) => path.join(root, ".claude", relative);
const exists = (relative: string) => fs.existsSync(at(relative));
const manifestPath = () => at(".nexus-install-manifest.json");
const listed = (): string[] =>
  Object.keys(
    (JSON.parse(fs.readFileSync(manifestPath(), "utf-8")) as { files: Record<string, string> })
      .files
  );

async function update(
  corpus: SkillsCorpus,
  run: { only?: string[]; fallbackReason?: string } & SkillsInstallOpts = {}
): Promise<{ removed: string[]; preserved: string[] }> {
  const { only = [], fallbackReason = null, ...opts } = run;
  const resolved: ResolvedCorpus = {
    corpus,
    source: fallbackReason === null ? "platform" : "bundled",
    fallbackReason,
    minCliVersion: null,
    warnings: []
  };
  printed = [];
  const target = resolveClaudeTarget({ dir: at("skills") }, root, "/nobody");
  await runSkillsInstallToTarget(only, target, { yes: true, ...opts }, resolved, io);
  return JSON.parse(printed.join("\n")) as { removed: string[]; preserved: string[] };
}

const REPORT = { "SKILL.md": "report", "scripts/run.py": "print()" };
const WITH_REPORT = shipping({ agents: { "SKILL.md": "v1" }, "old-report": REPORT });
const WITHOUT_REPORT = shipping({ agents: { "SKILL.md": "v2" } });

describe("a full skills update, when Cue stops shipping a file", () => {
  it("removes the dropped skill with its folder, and leaves the person's own skill", async () => {
    await update(WITH_REPORT);
    fs.mkdirSync(at("skills/mine"));
    fs.writeFileSync(at("skills/mine/SKILL.md"), "mine");

    const { removed } = await update(WITHOUT_REPORT);

    expect(exists("skills/old-report")).toBe(false);
    expect(fs.readFileSync(at("skills/mine/SKILL.md"), "utf-8")).toBe("mine");
    expect(fs.readFileSync(at("skills/agents/SKILL.md"), "utf-8")).toBe("v2");
    expect(removed.sort()).toEqual([
      at("skills/old-report/SKILL.md"),
      at("skills/old-report/scripts/run.py")
    ]);
    expect(listed()).toEqual(["skills/agents/SKILL.md"]);
  });

  it("removes no other skill when one is named, and the next full update still can", async () => {
    await update(WITH_REPORT);

    const { removed } = await update(WITHOUT_REPORT, { only: ["agents"], force: true });
    expect(removed).toEqual([]);
    expect(exists("skills/old-report/scripts/run.py")).toBe(true);

    await update(WITHOUT_REPORT);
    expect(exists("skills/old-report")).toBe(false);
  });

  it("finishes an update stopped between the removal and the save", async () => {
    await update(WITH_REPORT);
    const listBefore = fs.readFileSync(manifestPath());
    await update(WITHOUT_REPORT);
    fs.writeFileSync(manifestPath(), listBefore);
    fs.mkdirSync(at("skills/old-report/scripts"), { recursive: true });
    fs.writeFileSync(at("skills/old-report/SKILL.md"), REPORT["SKILL.md"]);

    await update(WITHOUT_REPORT);

    expect(exists("skills/old-report")).toBe(false);
    expect(listed()).toEqual(["skills/agents/SKILL.md"]);
  });

  it("keeps and names an edited file on every update until --force removes it", async () => {
    await update(WITH_REPORT);
    fs.writeFileSync(at("skills/old-report/SKILL.md"), "edited");

    for (const _ of [1, 2]) {
      const { preserved } = await update(WITHOUT_REPORT);
      expect(preserved).toEqual([at("skills/old-report/SKILL.md")]);
      expect(fs.readFileSync(at("skills/old-report/SKILL.md"), "utf-8")).toBe("edited");
    }
    expect(exists("skills/old-report/scripts")).toBe(false);

    const { removed } = await update(WITHOUT_REPORT, { force: true });
    expect(removed).toEqual([at("skills/old-report/SKILL.md")]);
    expect(exists("skills/old-report")).toBe(false);
  });

  it("leaves a file it never listed, and so its folder, even with --force", async () => {
    await update(WITH_REPORT);
    fs.writeFileSync(at("skills/old-report/notes.md"), "mine");

    await update(WITHOUT_REPORT, { force: true });

    expect(fs.readdirSync(at("skills/old-report"))).toEqual(["notes.md"]);
  });

  it("removes nothing when it fell back to the bundled skills, and can later", async () => {
    await update(WITH_REPORT);

    await update(WITHOUT_REPORT, { fallbackReason: "offline", force: true });
    expect(exists("skills/old-report/SKILL.md")).toBe(true);

    await update(WITHOUT_REPORT);
    expect(exists("skills/old-report")).toBe(false);
  });

  it("shows the removal in a dry run and does not make it", async () => {
    await update(WITH_REPORT);

    const { removed } = await update(WITHOUT_REPORT, { dryRun: true });

    expect(removed).toContain(at("skills/old-report/SKILL.md"));
    expect(exists("skills/old-report/SKILL.md")).toBe(true);
  });

  it("never follows a link out of the folder it installs into", async () => {
    await update(WITH_REPORT);
    const elsewhere = path.join(root, "checkout");
    fs.renameSync(at("skills/old-report"), elsewhere);
    fs.symlinkSync(elsewhere, at("skills/old-report"));

    await update(WITHOUT_REPORT, { force: true });

    expect(fs.readFileSync(path.join(elsewhere, "SKILL.md"), "utf-8")).toBe("report");
  });

  it("ignores a list entry that points outside the folder", async () => {
    await update(WITH_REPORT);
    fs.writeFileSync(path.join(root, "private.txt"), "private");
    fs.writeFileSync(at("settings.local.json"), "{}");
    fs.writeFileSync(
      manifestPath(),
      JSON.stringify({ version: 1, files: { "../private.txt": "x", "settings.local.json": "x" } })
    );

    await update(WITHOUT_REPORT, { force: true });

    expect(fs.existsSync(path.join(root, "private.txt"))).toBe(true);
    expect(exists("settings.local.json")).toBe(true);
  });

  it("keeps a file renamed only by case where both names are one file", async () => {
    await update(shipping({ agents: { "Guide.md": "v1" } }));
    fs.linkSync(at("skills/agents/Guide.md"), at("skills/agents/guide.md"));

    await update(shipping({ agents: { "guide.md": "v2" } }), { force: true });

    expect(exists("skills/agents/Guide.md")).toBe(true);
    expect(listed()).toEqual(["skills/agents/guide.md"]);
  });

  it("saves the list even when a removal fails, and finishes on the next update", async () => {
    await update(WITH_REPORT);
    const remove = fs.rmSync;
    vi.spyOn(fs, "rmSync").mockImplementation((target, options) => {
      if (String(target).endsWith("run.py")) {
        throw Object.assign(new Error("EPERM"), { code: "EPERM", path: String(target) });
      }
      remove(target, options);
    });

    await update(WITHOUT_REPORT).catch(() => undefined);
    expect(process.exitCode).not.toBe(0);
    expect(process.exitCode).toBeDefined();
    expect(listed()).toEqual(["skills/agents/SKILL.md", "skills/old-report/scripts/run.py"]);

    vi.mocked(fs.rmSync).mockRestore();
    await update(WITHOUT_REPORT);
    expect(exists("skills/old-report")).toBe(false);
  });
});

describe("a full skills update, when Cue stops shipping a hook", () => {
  const TWO_HOOKS = shipping({}, { hooks: { "a.py": "a", "b.py": "b" }, settings: "runs a and b" });
  const ONE_HOOK = shipping({}, { hooks: { "a.py": "a" }, settings: "runs a" });

  it("keeps and names it while an older settings.json may still run it", async () => {
    await update(TWO_HOOKS);

    const { preserved } = await update(ONE_HOOK);
    expect(preserved).toEqual([at("hooks/b.py")]);
    expect(exists("hooks/b.py")).toBe(true);

    await update(ONE_HOOK, { force: true });
    expect(exists("hooks/b.py")).toBe(false);
    expect(exists("hooks/a.py")).toBe(true);
  });

  it("leaves every hook alone, and listed, with --no-settings", async () => {
    await update(TWO_HOOKS);

    await update(ONE_HOOK, { settings: false, force: true });

    expect(listed()).toEqual(["hooks/a.py", "hooks/b.py"]);
    expect(exists("hooks/b.py")).toBe(true);
  });
});
