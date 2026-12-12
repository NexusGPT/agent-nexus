import type { Command } from "commander";
import { describe, expect, it } from "vitest";

import { buildRootProgram } from "../../../index";

/**
 * The two places a user decides where the org app starter will run each say
 * where its auth comes from (NEX-6765).
 *
 * The starter with no `AUTH_USERS` / `AUTH_MODE` of its own relies on the Nexus
 * edge. A PRIVATE app has one and a `--public` app does not, and older starters
 * answer a public app's visitors as owner. `apps create --public` is the
 * documented happy path for "a browser-viewable site", so this is where the
 * pairing has to be named.
 *
 * Read with `outputHelp`, never `helpInformation`: the latter omits every
 * `addHelpText` block, so these arms would pass after the text was deleted. Each
 * file's control is a line that has long been in the same epilogue, which proves
 * the epilogue was rendered at all.
 */

function helpOf(...path: string[]): string {
  let current: Command = buildRootProgram("9.9.9");
  for (const name of path) {
    const next = (current.commands as Command[]).find((c) => c.name() === name);
    if (next === undefined) throw new Error(`no such command: ${path.join(" ")}`);
    current = next;
  }
  let buffer = "";
  current.configureOutput({
    writeOut: (s) => {
      buffer += s;
    },
    writeErr: (s) => {
      buffer += s;
    }
  });
  current.outputHelp();
  return buffer;
}

describe("apps starter --help", () => {
  it("renders its epilogue (CONTROL)", () => {
    expect(helpOf("apps", "starter")).toContain("The bundle ships no package-lock.json");
  });

  it("sends the starter to a PRIVATE app", () => {
    expect(helpOf("apps", "starter")).toContain("Deploy it to a PRIVATE app");
  });

  it("names the --public case and what to do before deploying there", () => {
    expect(helpOf("apps", "starter")).toContain(
      "A --public app has no edge gate: there, configure the"
    );
  });
});

describe("apps create --help", () => {
  it("renders its epilogue (CONTROL)", () => {
    expect(helpOf("apps", "create")).toContain("--public skips the token");
  });

  it("says a --public app must bring its own auth", () => {
    expect(helpOf("apps", "create")).toContain(
      "Whatever runs on a --public app must authenticate its own callers"
    );
  });
});
