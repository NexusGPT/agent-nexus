import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setJsonMode } from "../output";

/**
 * `access-card list-requests`, `approve-request` and `decline-request` — real argv through the
 * real registrar, asserted on the SDK call each one makes.
 *
 * The SDK suite (`packages/sdk/src/resources/access-cards.test.ts`) owns what reaches the wire;
 * this file owns the half the terminal adds: which positional lands in which argument, and
 * whether `--status` reaches the call. Each case names the change to the command that reds it.
 */

const { listRequests, approveRequest, declineRequest } = vi.hoisted(() => ({
  listRequests: vi.fn(),
  approveRequest: vi.fn(),
  declineRequest: vi.fn()
}));

vi.mock("../client", () => ({
  createClient: () => ({ credentials: { cards: { listRequests, approveRequest, declineRequest } } })
}));

import { registerAccessCardCommands } from "./access-card";

const CARD_ID = "11111111-1111-4111-8111-111111111111";
const REQUEST_ID = "22222222-2222-4222-8222-222222222222";

const REVIEWED = {
  id: REQUEST_ID,
  accessCardId: CARD_ID,
  requestedByUserId: "user_requester",
  status: "APPROVED",
  note: null,
  reviewedByUserId: "user_owner",
  reviewedAt: "2026-12-27T10:05:00.000Z",
  createdAt: "2026-12-27T10:00:00.000Z"
};

async function run(argv: string[]): Promise<void> {
  const program = new Command();
  program.name("nexus").exitOverride();
  registerAccessCardCommands(program);
  await program.parseAsync(["node", "nexus", ...argv]);
}

describe("access-card hold requests", () => {
  const exitCodeWas = process.exitCode;

  beforeEach(() => {
    for (const fn of [listRequests, approveRequest, declineRequest]) fn.mockReset();
    listRequests.mockResolvedValue({ requests: [] });
    approveRequest.mockResolvedValue(REVIEWED);
    declineRequest.mockResolvedValue({ ...REVIEWED, status: "DECLINED" });
    setJsonMode(true);
    vi.spyOn(process.stdout, "write").mockImplementation(() => true);
  });

  afterEach(() => {
    setJsonMode(false);
    vi.restoreAllMocks();
    process.exitCode = exitCodeWas;
  });

  it("list-requests sends no params without --status", async () => {
    await run(["access-card", "list-requests", CARD_ID]);

    // Reds against a command that always sends `{ status: undefined }` or invents a default.
    expect(listRequests.mock.calls).toEqual([[CARD_ID, undefined]]);
  });

  it("list-requests passes --status through to the SDK", async () => {
    await run(["access-card", "list-requests", CARD_ID, "--status", "PENDING"]);

    // Reds against a command that drops the flag, so every request is listed instead.
    expect(listRequests.mock.calls).toEqual([[CARD_ID, { status: "PENDING" }]]);
  });

  it("list-requests refuses a status the contract does not list, without calling the API", async () => {
    await expect(
      run(["access-card", "list-requests", CARD_ID, "--status", "OPEN"])
    ).rejects.toThrow();

    // Reds against `--status` declared as a plain option, which would send OPEN to the server.
    expect(listRequests).not.toHaveBeenCalled();
  });

  it.each([
    ["approve-request", approveRequest, declineRequest],
    ["decline-request", declineRequest, approveRequest]
  ])("%s calls its own SDK method with the card id first", async (verb, called, other) => {
    await run(["access-card", verb, CARD_ID, REQUEST_ID]);

    // Reds against the two commands wired to each other's method (one of the two arms of this
    // pair then sees a call on `other`) and against the positionals swapped.
    expect({ called: called.mock.calls, other: other.mock.calls }).toEqual({
      called: [[CARD_ID, REQUEST_ID]],
      other: []
    });
  });
});
