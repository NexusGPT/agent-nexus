/**
 * The build-identity bracket in `scripts/cli-e2e-classify-failure.sh`.
 *
 * `CLI: E2E flows` runs against the LIVE host api-staging.gpt.nexus, so a red has
 * two independent causes and only one of them is in this repository. The
 * classifier separates them by reading `GET /api/version` on BOTH sides of the
 * suite: equal shas mean one backend served the whole run, and unequal shas ARE
 * the deploy, named on both sides.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * WHY THIS FILE DRIVES THE COMPARATOR RATHER THAN READING IT
 *
 * The comparator's failure mode is not a crash. It is a CONFIDENT WRONG ANSWER —
 * "the environment held still" over a read that never happened. Every arm below
 * therefore feeds a synthetic payload in and asserts on the verdict that comes
 * out, through the script's own `--classify-build-identity` entry point. A test
 * that grepped the source for the three verdict words would pass against a
 * comparator that emitted them in the wrong order.
 *
 * 🚨 THE THREE UNMEASURED ARMS ARE THE POINT OF THE FILE. `resolved`/`unset`/
 * `malformed` is a three-valued field, and collapsing it to "resolved or not"
 * is what makes an unusable read indistinguishable from a stable environment.
 * `unset` means nothing reached the container; `malformed` means something did
 * and it is not a git object name. Neither is evidence that the backend held
 * still, and neither may be reported as if it were.
 */
import { mkdtempSync, readFileSync } from "node:fs";
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import * as path from "node:path";

import { describe, expect, it } from "vitest";

import { execFileAsync } from "./support/child-process-async";

const SCRIPT = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "..",
  "scripts",
  "cli-e2e-classify-failure.sh"
);

interface Verdict {
  readonly axis: string;
  readonly line: string;
}

/** Drive one comparison. Returns the axis and the human line the run would print. */
async function compare(before: string, after: string): Promise<Verdict> {
  const rows = (await rawCompare(before, after)).split("\n");
  return { axis: rows[0], line: rows[1] };
}

/**
 * The same call, unsplit.
 *
 * The two-record protocol is NEWLINE-DELIMITED and the classifier reads it with
 * `sed -n '1p'` / `sed -n '2p'`, so a newline inside a value does not corrupt the
 * verdict — it TRUNCATES it, at the reader, into a shorter and entirely
 * plausible message. `compare()` above cannot see that, because it reads the
 * same two indices the classifier does.
 */
function rawCompare(before: string, after: string): Promise<string> {
  return execFileAsync("bash", [SCRIPT, "--classify-build-identity", before, after]);
}

const resolved = (commit: string): string =>
  JSON.stringify({ ok: true, commitStatus: "resolved", commit, startedAt: "2026-08-31T00:00:00Z" });

const status = (commitStatus: string): string =>
  JSON.stringify({ ok: true, commitStatus, commit: null, startedAt: "2026-08-31T00:00:00Z" });

const unreadable = (reason: string, detail: string): string =>
  JSON.stringify({ ok: false, reason, detail });

const GREEN_BACKEND = "ba9a3bcf1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f";
const RED_BACKEND = "23cc72b0aa11223344556677889900aabbccddee";

describe("both sides resolved", () => {
  it("EQUAL shas report one backend, and never a deploy", async () => {
    const verdict = await compare(resolved(GREEN_BACKEND), resolved(GREEN_BACKEND));
    expect(verdict.axis).toBe("stable");
    expect(verdict.line).toContain("ONE BACKEND");
    expect(verdict.line).toContain(GREEN_BACKEND);
    expect(verdict.line).not.toContain("DEPLOYED");
  });

  it("UNEQUAL shas ARE the deploy, and the verdict names BOTH", async () => {
    const verdict = await compare(resolved(GREEN_BACKEND), resolved(RED_BACKEND));
    expect(verdict.axis).toBe("deployed");
    expect(verdict.line).toContain("DEPLOYED MID-RUN");

    // Naming both sides is the whole deliverable. A verdict that says "a deploy
    // happened" without the two shas sends the reader back to the run history —
    // the inference this bracket exists to replace.
    expect(verdict.line).toContain(GREEN_BACKEND);
    expect(verdict.line).toContain(RED_BACKEND);
  });

  it("distinguishes the two — the comparator is not a constant", async () => {
    // The control for both assertions above. Without it a comparator hardwired
    // to one answer would satisfy whichever of the two happened to be checked
    // first, and a hardwired "stable" is precisely the false green here.
    const same = await compare(resolved(GREEN_BACKEND), resolved(GREEN_BACKEND));
    const differing = await compare(resolved(GREEN_BACKEND), resolved(RED_BACKEND));
    expect(same.axis).not.toBe(differing.axis);
  });
});

describe("the route answers and the value is not usable — UNMEASURED, never 'no deploy'", () => {
  for (const value of ["unset", "malformed"] as const) {
    it(`reports commitStatus=${value} as UNMEASURED and names it`, async () => {
      const verdict = await compare(resolved(GREEN_BACKEND), status(value));
      expect(verdict.axis).toBe("unmeasured");
      expect(verdict.line).toContain("UNMEASURED");
      expect(verdict.line).toContain(`commitStatus=${value}`);

      // The load-bearing negative. An unusable read that renders as a stable
      // environment is a confident wrong answer, which is the one outcome this
      // whole mechanism exists to prevent.
      expect(verdict.line).not.toContain("ONE BACKEND");
      expect(verdict.axis).not.toBe("stable");
    });
  }

  it("keeps unset and malformed APART — they are different bugs in different links", async () => {
    // `unset` is a value that never reached the container; `malformed` is one
    // that reached it un-expanded. Same axis, and the reader is told which.
    const un = await compare(resolved(GREEN_BACKEND), status("unset"));
    const mal = await compare(resolved(GREEN_BACKEND), status("malformed"));
    expect(un.axis).toBe(mal.axis);
    expect(un.line).not.toBe(mal.line);
  });
});

describe("the route did not answer usably — UNMEASURED, and distinct from the above", () => {
  const unreadables: ReadonlyArray<readonly [string, string, string]> = [
    ["unreachable", "curl exit 28", "the host did not answer"],
    ["http", "HTTP 503", "the route did not return 200"],
    ["unparseable", "<html>502 Bad Gateway", "the body is not JSON"],
    ["contract", "commitStatus='weird'", "the payload is not the documented contract"]
  ];

  for (const [reason, detail, gloss] of unreadables) {
    it(`reports ${reason} as UNMEASURED and says why`, async () => {
      const verdict = await compare(resolved(GREEN_BACKEND), unreadable(reason, detail));
      expect(verdict.axis).toBe("unmeasured");
      expect(verdict.line).toContain("UNREADABLE");
      expect(verdict.line).toContain(gloss);
      expect(verdict.line).not.toContain("ONE BACKEND");
    });
  }

  it("reads a missing NEXUS_BASE_URL as unreadable, not as a stable environment", async () => {
    const verdict = await compare(
      JSON.stringify({ ok: false, reason: "no-base-url" }),
      JSON.stringify({ ok: false, reason: "no-base-url" })
    );
    expect(verdict.axis).toBe("unmeasured");
    expect(verdict.line).toContain("NEXUS_BASE_URL is empty");
  });

  it("refuses a fourth commitStatus rather than folding it into one of the three", async () => {
    // A contract that grew a value is a contract that MOVED. Guessing which of
    // the three an unknown one resembles is how a classifier starts being
    // confidently wrong, so it is reported as unreadable instead.
    const verdict = await compare(resolved(GREEN_BACKEND), status("partially-resolved"));
    expect(verdict.axis).toBe("unmeasured");
  });

  it("treats commitStatus=resolved with no commit as a contract violation", async () => {
    // The route's own contract is that `commit` is null only when the status is
    // not `resolved`. The inverse shape rendered as "resolved" would be taken at
    // face value and compared against the other side as if it were a sha.
    const verdict = await compare(
      JSON.stringify({ ok: true, commitStatus: "resolved", commit: null }),
      resolved(RED_BACKEND)
    );
    expect(verdict.axis).toBe("unmeasured");
    expect(verdict.line).toContain("contract violation");
  });
});

describe("a value carrying newlines cannot truncate the verdict", () => {
  // 🚨 THE ORDINARY BODY HERE IS MULTI-LINE. When staging answers through a
  // proxy that is having a bad day, `/api/version` returns an nginx 502 page —
  // seven lines of HTML — and that page becomes the `detail` of an `unparseable`
  // read. Embedded raw, it ends the first record early: the classifier's
  // `sed -n '2p'` then keeps `…the body is not JSON: <html>` and DROPS the
  // after side, which is the half the bracket exists to carry.
  const NGINX_502 =
    "<html>\n<head><title>502 Bad Gateway</title></head>\n<body>\n" +
    "<center><h1>502 Bad Gateway</h1></center>\n<hr><center>nginx</center>\n</body>\n</html>";

  it("emits exactly two records however many newlines the input carried", async () => {
    const raw = await rawCompare(
      JSON.stringify({ ok: false, reason: "unparseable", detail: NGINX_502 }),
      resolved(RED_BACKEND)
    );
    expect(raw.replace(/\n$/, "").split("\n")).toHaveLength(2);
  });

  it("keeps BOTH sides on the verdict line — the truncation drops the second", async () => {
    const verdict = await compare(
      JSON.stringify({ ok: false, reason: "unparseable", detail: NGINX_502 }),
      resolved(RED_BACKEND)
    );
    expect(verdict.axis).toBe("unmeasured");
    expect(verdict.line).toContain("UNREADABLE");
    // The load-bearing half. Without the flatten this assertion is the one that
    // reds: the after side never reaches the reader at all.
    expect(verdict.line).toContain(RED_BACKEND);
  });
});

describe("a side that is missing entirely", () => {
  it("says the PRE-FLIGHT read did not run, and abstains", async () => {
    const verdict = await compare("", resolved(RED_BACKEND));
    expect(verdict.axis).toBe("unmeasured");
    expect(verdict.line).toContain("NOT RECORDED");

    // Still names what IS known. Which backend is serving now is useful even
    // when the comparison cannot be made.
    expect(verdict.line).toContain(RED_BACKEND);
  });

  it("names the two absences DIFFERENTLY — one is a workflow step, one is this script", async () => {
    // Comparing the two LINES is not enough and reads as though it were: they
    // differ anyway, because the OTHER side differs. Pin each wording, because
    // the two absences call for opposite repairs — one is a workflow step that
    // did not run, the other is a read this script took and got nothing from.
    const noBefore = await compare("", resolved(RED_BACKEND));
    const noAfter = await compare(resolved(RED_BACKEND), "");
    expect(noBefore.axis).toBe("unmeasured");
    expect(noAfter.axis).toBe("unmeasured");
    expect(noBefore.line).toContain("NOT RECORDED");
    expect(noBefore.line).toContain("pre-flight step");
    expect(noAfter.line).toContain("NOT READ");
    expect(noAfter.line).toContain("post-suite read");
  });

  it("survives a body that is not JSON at all", async () => {
    const verdict = await compare("not json at all", resolved(RED_BACKEND));
    expect(verdict.axis).toBe("unmeasured");
  });
});

describe("the comparator cannot itself red the job", () => {
  it("exits 0 on every input above, including the malformed ones", async () => {
    // This test SHELLS OUT 49 TIMES — 7 inputs squared, one `bash` spawn each —
    // so it runs under the package's own `testTimeout` rather than a tight one.
    // `continue-on-error` is set on the workflow step as well, deliberately —
    // but an explainer that exits non-zero adds a second red to a run that
    // already has one, and the annotation people read first would be about the
    // explainer rather than the product.
    const inputs = ["", "not json", resolved(GREEN_BACKEND), status("unset"), "{}", "null", "[]"];
    for (const before of inputs) {
      for (const after of inputs) {
        await expect(compare(before, after)).resolves.toBeDefined();
      }
    }
  });
});

/**
 * The other half: `--record`, the read the workflow takes BEFORE the flows.
 *
 * The block above drives the comparator with payloads written by hand. That
 * leaves the code that PRODUCES those payloads unexercised — and it is the code
 * that decides whether an answering route counts as readable at all. A mutation
 * that folded an unknown `commitStatus` into `resolved` survived the comparator
 * suite untouched, because no test had ever reached the probe.
 *
 * These run against a real HTTP server on a loopback port rather than a mock:
 * the probe is curl, a status code and a JSON parse, and every one of those is a
 * thing a double would have to imitate.
 *
 * 🚨 THE EXEC HERE MUST BE ASYNCHRONOUS, AND THE FAILURE IS NOT A FAILING
 * ASSERTION. The server listens in THIS process, so `execFileSync` blocks the
 * event loop that would accept the connection: curl waits out its own
 * `--max-time`, the probe records `unreachable`, and every arm below reports the
 * wrong reason after 20 seconds each.
 */
describe("--record reads the route and judges what came back", () => {
  interface Fixture {
    readonly url: string;
    readonly close: () => Promise<void>;
  }

  const serve = async (handler: (res: ServerResponse) => void): Promise<Fixture> => {
    const server = createServer((_req, res) => handler(res));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address() as AddressInfo;
    return {
      url: `http://127.0.0.1:${address.port}`,
      close: () => new Promise<void>((resolve) => server.close(() => resolve()))
    };
  };

  const json =
    (status: number, body: string) =>
    (res: ServerResponse): void => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(body);
    };

  /** Run `--record` against `baseUrl` and return the recorded envelope. */
  const record = async (baseUrl: string): Promise<Record<string, unknown>> => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), "cli-e2e-bi-")), "before.json");
    await execFileAsync("bash", [SCRIPT, "--record", file], {
      env: { ...process.env, NEXUS_BASE_URL: baseUrl }
    });
    return JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  };

  /** Serve one response, record against it, and always shut the server down. */
  const against = async (
    handler: (res: ServerResponse) => void
  ): Promise<Record<string, unknown>> => {
    const server = await serve(handler);
    try {
      return await record(server.url);
    } finally {
      await server.close();
    }
  };

  it("records a well-formed payload as readable and resolved", async () => {
    // The control for every refusal below. Without it a probe that refused
    // EVERYTHING would satisfy all of them.
    const envelope = await against(
      json(200, JSON.stringify({ commit: RED_BACKEND, commitStatus: "resolved", startedAt: "x" }))
    );
    expect(envelope).toEqual({
      ok: true,
      commitStatus: "resolved",
      commit: RED_BACKEND,
      startedAt: "x"
    });
  });

  for (const value of ["unset", "malformed"] as const) {
    it(`records commitStatus=${value} as readable, and keeps the value`, async () => {
      const envelope = await against(
        json(200, JSON.stringify({ commit: null, commitStatus: value, startedAt: "x" }))
      );
      expect(envelope.ok).toBe(true);
      expect(envelope.commitStatus).toBe(value);
      expect(envelope.commit).toBeNull();
    });
  }

  it("REFUSES a commitStatus outside the documented three", async () => {
    const envelope = await against(
      json(200, JSON.stringify({ commit: "abc1234", commitStatus: "probably", startedAt: "x" }))
    );
    expect(envelope.ok).toBe(false);
    expect(envelope.reason).toBe("contract");
  });

  it("REFUSES commitStatus=resolved carrying no commit", async () => {
    const envelope = await against(
      json(200, JSON.stringify({ commit: "", commitStatus: "resolved" }))
    );
    expect(envelope.ok).toBe(false);
    expect(envelope.reason).toBe("contract");
  });

  it("records a non-200 as unreadable, not as an absent deploy", async () => {
    const envelope = await against(json(503, "service unavailable"));
    expect(envelope.ok).toBe(false);
    expect(envelope.reason).toBe("http");
    expect(String(envelope.detail)).toContain("503");
  });

  it("records a multi-line error page on ONE line, keeping what it says", async () => {
    const envelope = await against((res) => {
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(
        "<html>\r\n<head><title>502 Bad Gateway</title></head>\r\n<body>\r\n" +
          "<center><h1>502 Bad Gateway</h1></center>\r\n<hr><center>nginx</center>\r\n</body>\r\n</html>\r\n"
      );
    });
    expect(envelope.ok).toBe(false);
    expect(envelope.reason).toBe("unparseable");

    const detail = String(envelope.detail);
    expect(detail).not.toMatch(/[\r\n]/);

    // The control on the flatten. Truncating at the first newline would also
    // produce a detail with no newline in it — and a `detail` of "<html>" names
    // nothing. The diagnosis has to survive.
    expect(detail).toContain("502 Bad Gateway");
  });

  it("records a 200 that is not JSON as unreadable", async () => {
    const envelope = await against((res) => {
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end("<html>a proxy error page</html>");
    });
    expect(envelope.ok).toBe(false);
    expect(envelope.reason).toBe("unparseable");
  });

  it("records an unreachable host as unreachable", async () => {
    // A port nothing is listening on: obtained by opening one and closing it, so
    // the number is genuinely free rather than assumed to be.
    const server = await serve(json(200, "{}"));
    const dead = server.url;
    await server.close();
    const envelope = await record(dead);
    expect(envelope.ok).toBe(false);
    expect(envelope.reason).toBe("unreachable");
  });

  it("records an empty NEXUS_BASE_URL rather than inventing a host", async () => {
    const envelope = await record("");
    expect(envelope.ok).toBe(false);
    expect(envelope.reason).toBe("no-base-url");
  });
});
