import { Command } from "commander";
import { describe, expect, it } from "vitest";

import {
  callPromptFields,
  type CallPromptOptions,
  inboundCallPromptOption,
  outboundCallPromptOption
} from "./call-prompt-flags";

/** The body fields a command line asks for, through the real flags. */
async function fieldsOf(...argv: string[]) {
  const command = new Command()
    .exitOverride()
    .addOption(inboundCallPromptOption())
    .addOption(outboundCallPromptOption());
  command.parse(argv, { from: "user" });
  return callPromptFields(command.opts<CallPromptOptions>());
}

describe("the call prompt flags", () => {
  // An absent key is "keep it" to the API, so a key sent for a flag nobody typed would erase one.
  it("add no field for a flag left out", async () => {
    expect(await fieldsOf()).toEqual({});
    expect(Object.keys(await fieldsOf("--inbound-call-prompt", "Greet."))).toEqual([
      "inboundCallPrompt"
    ]);
  });

  it("send each one under its own name", async () => {
    expect(
      await fieldsOf("--inbound-call-prompt", "Take it.", "--outbound-call-prompt", "Sell it.")
    ).toEqual({ inboundCallPrompt: "Take it.", outboundCallPrompt: "Sell it." });
  });

  it("remove one with an empty value", async () => {
    expect(await fieldsOf("--outbound-call-prompt", "")).toEqual({ outboundCallPrompt: null });
  });

  it("refuse a .md path that cannot be read, as --prompt does", async () => {
    await expect(fieldsOf("--inbound-call-prompt", "./no-such-file.md")).rejects.toThrow();
  });
});
