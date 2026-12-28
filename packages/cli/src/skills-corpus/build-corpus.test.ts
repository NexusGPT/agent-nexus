import { describe, expect, it } from "vitest";

import { buildCorpusFromFiles } from "./build-corpus";
import { mayShip } from "./shipped-paths";

const SHA = "c".repeat(40);

function corpusOf(files: Record<string, string>) {
  return buildCorpusFromFiles(SHA, {
    paths: Object.keys(files),
    read: (path) => {
      const content = files[path];
      if (content === undefined) throw new Error(`read a file that is not there: ${path}`);
      return Buffer.from(content, "utf-8");
    }
  });
}

describe("buildCorpusFromFiles", () => {
  it("selects nexus-* and declared skills, collects shared/, hooks/, agents/ and root files", () => {
    const corpus = corpusOf({
      "skills/nexus-b/SKILL.md": "---\nname: b\n---\n# B\n\nThe b skill.\n",
      "skills/nexus-a/SKILL.md": "# A\n\nThe a skill.",
      "skills/shared/api-client.ts": "export {};\n",
      "skills/plain/SKILL.md": "# Plain\n\nThe plain skill.",
      "skills/cue-chat-clean/hooks/feed.ts": "not a skill",
      "skills/undeclared/SKILL.md": "not bundled",
      "hooks/guard.py": "#!/usr/bin/env python3\n",
      "agents/app-rig.md": "rig\n",
      "CLAUDE.md": "\n# Root\n\n",
      "settings.json": "{}\n",
      "cli-compat.json": '{ "minCliVersion": "1.5.0" }',
      "tools/ignored.py": "not collected"
    });

    expect(corpus.commitSha).toBe(SHA);
    expect(corpus.skillList).toEqual(["nexus-a", "nexus-b", "plain"]);
    expect(corpus.skills["nexus-b"].description).toBe("The b skill.");
    expect(corpus.sharedFiles).toEqual([{ path: "api-client.ts", content: "export {};" }]);
    expect(corpus.hookFiles).toEqual([{ path: "guard.py", content: "#!/usr/bin/env python3" }]);
    expect(corpus.agentFiles).toEqual([{ path: "app-rig.md", content: "rig" }]);
    expect(corpus.claudeMd).toBe("# Root");
    expect(corpus.settingsJson).toBe("{}");
  });

  it("never reads a file that does not ship", () => {
    const read: string[] = [];
    buildCorpusFromFiles(SHA, {
      paths: [
        "skills/nexus-a/SKILL.md",
        "skills/undeclared/logo.png",
        "tools/x.bin",
        "hooks/.DS_Store"
      ],
      read: (path) => {
        read.push(path);
        return Buffer.from("# A", "utf-8");
      }
    });
    expect([...new Set(read)]).toEqual(["skills/nexus-a/SKILL.md"]);
  });

  it("skips dot-named segments, __pycache__ and .pyc below a collected root", () => {
    const corpus = corpusOf({
      "hooks/lib/core.py": "core",
      "hooks/lib/__pycache__/core.cpython-312.pyc": "x",
      "hooks/lib/core.pyc": "x",
      "hooks/.observe-hold": "x",
      "hooks/.cache/state.json": "x"
    });
    expect(corpus.hookFiles.map((f) => f.path)).toEqual(["lib/core.py"]);
  });

  it("orders files the way a directory walk visits them, not as plain strings", () => {
    // `-` sorts before `/`, so a string sort would put b-x.md first. A walk lists
    // the directory `b` before the file `b-x.md` and visits b/y.md first.
    const corpus = corpusOf({ "agents/b-x.md": "1", "agents/b/y.md": "2", "agents/a.md": "3" });
    expect(corpus.agentFiles.map((f) => f.path)).toEqual(["a.md", "b/y.md", "b-x.md"]);
  });

  it("stores text exactly as before: decoded, trimmed, and with NO encoding field", () => {
    const corpus = corpusOf({ "skills/nexus-a/SKILL.md": "# A", "agents/a.md": "\n  é text \n" });
    // `toStrictEqual`, not `toEqual`: an `encoding: undefined` key would change the
    // asset's bytes, and only the strict form tells a missing key from an undefined one.
    expect(corpus.agentFiles).toStrictEqual([{ path: "a.md", content: "é text" }]);
  });

  it("stores a non-UTF-8 file as untrimmed base64, marked", () => {
    // A gzip header: 0x8b is not valid UTF-8, and the trailing space and newline
    // must survive — a trimmed binary is a corrupted one.
    const bytes = Buffer.from([0x1f, 0x8b, 0x08, 0x00, 0xff, 0x20, 0x0a]);
    const corpus = buildCorpusFromFiles(SHA, {
      paths: ["skills/nexus-a/SKILL.md", "skills/nexus-a/vendor/kit.tgz"],
      read: (path) => (path.endsWith(".tgz") ? bytes : Buffer.from("# A", "utf-8"))
    });
    const file = corpus.skills["nexus-a"].files.find((f) => f.path === "vendor/kit.tgz");
    expect(file).toStrictEqual({
      path: "vendor/kit.tgz",
      content: bytes.toString("base64"),
      encoding: "base64"
    });
  });

  it("stores valid UTF-8 holding a NUL as base64 too, so it is never trimmed", () => {
    const bytes = Buffer.from("ab\u0000cd ", "utf-8");
    const corpus = buildCorpusFromFiles(SHA, {
      paths: ["hooks/blob.bin"],
      read: () => bytes
    });
    expect(corpus.hookFiles).toStrictEqual([
      { path: "blob.bin", content: bytes.toString("base64"), encoding: "base64" }
    ]);
  });

  it("refuses a root text file that is not UTF-8, naming it", () => {
    expect(() =>
      buildCorpusFromFiles(SHA, { paths: ["CLAUDE.md"], read: () => Buffer.from([0xff, 0xfe]) })
    ).toThrow("CLAUDE.md is not valid UTF-8");
  });

  it("answers empty strings for root files the commit does not have", () => {
    const corpus = corpusOf({ "skills/nexus-a/SKILL.md": "# A" });
    expect(corpus.claudeMd).toBe("");
    expect(corpus.settingsJson).toBe("");
    expect(corpus.skills["nexus-a"].description).toBe("");
  });
});

/**
 * `mayShip` is what the release pin gate asks of every upstream file a pin is
 * missing. It is only worth anything while it agrees with what the corpus READS,
 * so the agreement is asserted against the corpus itself rather than against a
 * list copied into this file.
 */
describe("mayShip agrees with what the corpus reads", () => {
  /**
   * A tree with a file under every root the corpus reads, and decoys at names it
   * does not. The decoys are real upstream names: `statusline/` and
   * `cli-compat.json` both exist upstream and the corpus reads neither.
   */
  const TREE: Record<string, string> = {
    "CLAUDE.md": "# Root",
    "settings.json": "{}",
    "skills/nexus-a/SKILL.md": "# A",
    "skills/nexus-a/scripts/run.sh": "echo",
    "skills/shared/client.ts": "export {};",
    "hooks/guard.py": "pass",
    "agents/rig.md": "rig",
    "statusline/statusline-v2.py": "decoy",
    "statusline.sh": "decoy",
    "cli-compat.json": "{}",
    "README.md": "decoy",
    "tools/x.py": "decoy",
    "hooks/.cache/state.json": "cruft"
  };

  it("admits every file the corpus reads — so the gate cannot pass a change an install would write", () => {
    const read = new Set<string>();
    buildCorpusFromFiles(SHA, {
      paths: Object.keys(TREE),
      read: (path) => {
        read.add(path);
        return Buffer.from(TREE[path] ?? "", "utf-8");
      }
    });
    // The CONTROL: a corpus that read nothing would make the loop below vacuous.
    expect([...read].sort()).toEqual(
      [
        "CLAUDE.md",
        "agents/rig.md",
        "hooks/guard.py",
        "settings.json",
        "skills/nexus-a/SKILL.md",
        "skills/nexus-a/scripts/run.sh",
        "skills/shared/client.ts"
      ].sort()
    );
    for (const path of read) expect(mayShip(path), path).toBe(true);
  });

  it.each([
    "statusline/statusline-v2.py",
    "statusline.sh",
    "cli-compat.json",
    "README.md",
    "tools/x.py"
  ])("refuses %s, which no install writes", (path) => {
    expect(mayShip(path)).toBe(false);
  });

  it("refuses cruft below a collected root, exactly as the corpus skips it", () => {
    expect(mayShip("hooks/.cache/state.json")).toBe(false);
    expect(mayShip("hooks/lib/__pycache__/core.cpython-312.pyc")).toBe(false);
  });

  it("admits a skills directory the selection leaves out — the safe direction", () => {
    // `skills/undeclared/` is not bundled, but whether a directory is selected is
    // a property of the whole tree. Counting it is a refresh nobody needed;
    // skipping it could be a stale bundle published.
    expect(mayShip("skills/undeclared/SKILL.md")).toBe(true);
  });
});
