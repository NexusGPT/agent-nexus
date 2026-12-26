import { SkillsResource } from "@agent-nexus/sdk";
import { Command } from "commander";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../output";

/**
 * `nexus collection delete` over the REAL `SkillsResource` and a recorded transport: what
 * is in doubt is whether the wire asks for the documents, which is destructive.
 */
const { request } = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock("../client", () => ({
  createClient: () => ({ skills: new SkillsResource({ request } as never) })
}));

import { registerCollectionCommands } from "./collection";

const ID = "11111111-1111-4111-8111-111111111111";

async function remove(...flags: string[]): Promise<void> {
  const program = new Command();
  program.name("nexus").exitOverride();
  registerCollectionCommands(program);
  setJsonMode(true);
  await program.parseAsync(["node", "nexus", "collection", "delete", ID, "--yes", ...flags]);
}

beforeEach(() => {
  vi.clearAllMocks();
  request.mockResolvedValue({ id: ID, deleted: true, documentsLeftWithoutCollection: 0 });
});

describe("nexus collection delete", () => {
  // Reds if the command asks for the documents nobody named.
  it("sends no document flag by default", async () => {
    await remove();
    expect(request).toHaveBeenCalledWith("DELETE", `/skills/collections/${ID}`, {
      query: undefined
    });
  });

  // Reds if the flag stops reaching the wire.
  it("asks for the exclusive documents under --delete-exclusive-documents", async () => {
    await remove("--delete-exclusive-documents");
    expect(request).toHaveBeenCalledWith("DELETE", `/skills/collections/${ID}`, {
      query: { deleteExclusiveDocuments: true }
    });
  });
});
