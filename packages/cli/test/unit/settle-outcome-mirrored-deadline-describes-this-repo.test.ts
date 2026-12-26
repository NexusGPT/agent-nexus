/**
 * THE GATE THAT KEEPS `packages/mcp-server`'s LOCAL DEADLINE COPY ONE MECHANISM WITH
 * `deadlineOf` IN THE PUBLISHED `@nexusgpt/types-testing`.
 *
 * `packages/mcp-server/src/commands/login-prompts-are-never-invisible.test.ts` carries its own
 * `withinDeadline`, because the public mirror runs that suite to gate the mcp-server publish and
 * the mirror carries no `@nexusgpt/types-testing`. The copy's header names every link of that.
 *
 * ── WHY THIS GATE LIVES IN packages/cli ─────────────────────────────────────
 *
 * The canon is the BUILD of `@nexusgpt/types-testing` this repository installs, and
 * `@agent-nexus/cli` is the package that installs it. The gate cannot sit beside the copy: the
 * mirror runs `packages/mcp-server`'s suite, and there the canon resolves to nothing. The
 * mirror carries `packages/cli`'s tests too, and runs none of them (its workflows are e2e shell
 * flows and releases — `vitest.config.ts` beside this package says so).
 *
 * ── WHY BOTH SIDES ARE TRANSPILED ───────────────────────────────────────────
 *
 * The installed canon is JavaScript (`dist/settle-outcome.mjs`); the copy is TypeScript. Both go
 * through the same `ts.transpileModule` with comments removed, so type annotations, generics and
 * comments vanish from both sides alike, and what remains is the runtime mechanism. The build
 * spells `undefined` as `void 0`, so that one spelling is canonicalised before tokenising.
 *
 * Then every string and template literal is removed whole, `${…}` included — the message prose
 * is per-spec and the names it mentions are not the mechanism — and the remaining IDENTIFIER
 * SEQUENCE is compared. It is blind to formatting and prose, and sensitive to the timer binding,
 * the deadline promise, `setTimeout`, `Promise.race`, the `finally` and `clearTimeout`.
 *
 * 🔴 THE DURATION IDENTIFIER IS THE ONE NAME ALLOWED TO DIFFER, AND IT IS CANONICALISED RATHER
 * THAN IGNORED. Each side must carry its own spelling, asserted separately, so renaming either
 * one reds here.
 *
 * ⚠️ AN EMPTY OR MIS-ANCHORED EXTRACTION IS A PASS THAT MEASURED NOTHING, so the population arms
 * come first: both files resolve, each body is non-empty, and the sequence is long enough to
 * carry the mechanism.
 */
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

const REPO_ROOT = join(__dirname, "..", "..", "..", "..");
/** The ESM build beside whichever entry `require` resolves for the subpath. */
const CANON = createRequire(__filename)
  .resolve("@nexusgpt/types-testing/settle-outcome")
  .replace(/\.c?js$/, ".mjs");
const COPY = join(
  REPO_ROOT,
  "packages/mcp-server/src/commands/login-prompts-are-never-invisible.test.ts"
);

/** The duration identifier each side is allowed to spell its own way. */
const DURATION_NAMES = { canon: "ms", copy: "DEADLINE_MS" } as const;

/** JavaScript with types and comments gone, the same way for both sides. */
function runtimeText(source: string, fileName: string): string {
  return ts
    .transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        removeComments: true,
        target: ts.ScriptTarget.ES2022
      },
      fileName
    })
    .outputText.replace(/\bvoid 0\b/g, "undefined");
}

/** The body of the first `async function withinDeadline(…)` in transpiled text. */
function deadlineBody(text: string): string {
  const at = text.indexOf("async function withinDeadline(");
  if (at === -1) throw new Error("no `async function withinDeadline(` in this source");

  let depth = 0;
  let open = -1;
  for (let i = text.indexOf("{", at); i < text.length; i += 1) {
    if (text[i] === "{") {
      if (depth === 0) open = i;
      depth += 1;
    } else if (text[i] === "}") {
      depth -= 1;
      if (depth === 0) return text.slice(open + 1, i);
    }
  }
  throw new Error("unbalanced braces walking the deadline body");
}

/** The identifier sequence of a body, every literal removed whole. */
function identifierSequence(body: string, duration: string): string[] {
  const stripped = body
    .replace(/`(?:[^`\\]|\\.)*`/g, " ")
    .replace(/"(?:[^"\\]|\\.)*"/g, " ")
    .replace(/'(?:[^'\\]|\\.)*'/g, " ");

  return (stripped.match(/[A-Za-z_$][A-Za-z0-9_$]*/g) ?? []).map((id) =>
    id === duration ? "<DURATION>" : id
  );
}

const read = (file: string): string => (existsSync(file) ? readFileSync(file, "utf8") : "");
const canonSource = read(CANON);
const copySource = read(COPY);
const canonBody = (): string => deadlineBody(runtimeText(canonSource, "settle-outcome.mjs"));
const copyBody = (): string => deadlineBody(runtimeText(copySource, "copy.test.ts"));

describe("the mcp-server deadline copy is one mechanism with the published deadlineOf", () => {
  it("resolves both files, so the reads below are not against nothing", () => {
    expect(existsSync(CANON), `the installed canon is missing: ${CANON}`).toBe(true);
    expect(existsSync(COPY), `the copy is missing: ${COPY}`).toBe(true);
    expect(canonSource).toContain("function deadlineOf(");
  });

  it("extracts a non-empty body from each side", () => {
    expect(canonBody().trim().length).toBeGreaterThan(0);
    expect(copyBody().trim().length).toBeGreaterThan(0);
  });

  it("carries each side's OWN duration identifier, so the canonicalisation hides no loss", () => {
    expect(identifierSequence(canonBody(), "\u0000")).toContain(DURATION_NAMES.canon);
    expect(identifierSequence(copyBody(), "\u0000")).toContain(DURATION_NAMES.copy);
  });

  it("extracts a sequence long enough to carry the mechanism, so equality is not vacuous", () => {
    // Twenty is under the mechanism's length and over anything a broken extraction yields. It
    // bounds vacuity; it does not pin a shape.
    expect(identifierSequence(canonBody(), DURATION_NAMES.canon).length).toBeGreaterThan(20);
  });

  it("holds the two identifier sequences identical", () => {
    expect(identifierSequence(copyBody(), DURATION_NAMES.copy)).toEqual(
      identifierSequence(canonBody(), DURATION_NAMES.canon)
    );
  });

  it("CONTROL — a copy that loses its clearTimeout reads as a different mechanism", () => {
    const broken = copyBody().replace("clearTimeout(timer)", "void timer");
    expect(broken).not.toEqual(copyBody());
    expect(identifierSequence(broken, DURATION_NAMES.copy)).not.toEqual(
      identifierSequence(canonBody(), DURATION_NAMES.canon)
    );
  });

  it("holds both sides to the pinned message prefix the specs assert on", () => {
    // `/did not settle within 2000ms/` is asserted across the cli and mcp-server specs, so the
    // prefix is a contract. The build escapes the dash as \u2014.
    for (const [name, body] of [
      ["canon", canonBody()],
      ["copy", copyBody()]
    ] as const) {
      expect(body, `${name} lost the pinned deadline prefix`).toContain("did not settle within ${");
      expect(body, `${name} lost the pinned deadline prefix`).toMatch(/\}ms (?:—|\\u2014) /);
    }
  });

  it("states the obligation in the copy itself, so its reader learns of this gate", () => {
    expect(copySource).toContain(
      "packages/cli/test/unit/settle-outcome-mirrored-deadline-describes-this-repo.test.ts"
    );
    expect(copySource).toContain("debt:");
    expect(copySource).toContain("Ceiling:");
    expect(copySource).toContain("Upgrade trigger:");
  });
});
