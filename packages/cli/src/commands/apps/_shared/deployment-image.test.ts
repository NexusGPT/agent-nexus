/**
 * `image` IS WHAT SAYS WHETHER A DEPLOYMENT HAS AN IMAGE, AND WHAT TO SHOW FOR IT.
 *
 * `imageRef` is leaving the wire and this binary ships first, so every reader is
 * held to the answer a backend sends once the key is gone — `image` alone — to
 * the answer that still carries both, where `imageRef` is not read, and to the
 * answer of a backend a release behind, which has no `image` and still decides
 * on `imageRef` exactly as before.
 *
 * Each state is fed to the helper and then to every reader of it, so a reader
 * that goes back to reading `imageRef` itself reds on its own row, by name.
 */

import { afterEach, describe, expect, it } from "vitest";

import type { AdminVibeDeploymentResponse } from "../../../admin-wire-types";
import { setJsonMode } from "../../../output";
import type { VibeDeploymentDto } from "../../../vibe-deployment-wire-types";
import type { GetDeploymentResponse, VibeServedArtifactDto } from "../../../vibe-wire-types";
import { printDeploymentRecord } from "../../admin-vibe-deployment/_shared/print-deployment-record";
import { formatServedLines } from "../deploy-state/format-served-lines";
import { resolveRollbackTargetByVersion } from "../rollback-target/resolve-rollback-target-by-version";
import { restorableVersions } from "../rollback-target/restorable-versions";
import {
  type DeploymentImage,
  type ImageCarrier,
  NO_IMAGE,
  readDeploymentImage,
  UNIDENTIFIED_IMAGE
} from "./deployment-image";
import { printDeploymentDetail } from "./print-deployment-detail";

const DIGEST = "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08";
const REF = "registry/app:1a2b3c4";

interface ImageState {
  name: string;
  /** The image keys the answer carries. A key not written here is ABSENT, as on the wire. */
  keys: ImageCarrier;
  expected: DeploymentImage;
}

/** What a backend answers once `imageRef` has left the wire: `image` alone. */
const WITH_IMAGE: ImageState[] = [
  {
    name: "built and identified",
    keys: { image: { identifier: DIGEST } },
    expected: { built: true, display: DIGEST }
  },
  {
    name: "built, nothing identifies it",
    keys: { image: { identifier: null } },
    expected: { built: true, display: UNIDENTIFIED_IMAGE }
  },
  {
    name: "no image was built",
    keys: { image: null },
    expected: { built: false, display: NO_IMAGE }
  }
];

/** What a backend a release behind answers: no `image`, and `imageRef` decides. */
const OLDER_BACKEND: ImageState[] = [
  {
    name: "older backend, built",
    keys: { imageRef: REF },
    expected: { built: true, display: REF }
  },
  {
    name: "older backend, no image was built",
    keys: { imageRef: "" },
    expected: { built: false, display: NO_IMAGE }
  }
];

const STATES = [...WITH_IMAGE, ...OLDER_BACKEND];

/**
 * `row` carrying exactly the image keys of `keys`. Both keys are removed first,
 * so a state that names no `imageRef` is an answer WITHOUT the key rather than
 * one that inherited the fixture's.
 */
function carrying<T extends ImageCarrier>(row: T, keys: ImageCarrier): T {
  const answer = { ...row };
  Reflect.deleteProperty(answer, "image");
  Reflect.deleteProperty(answer, "imageRef");
  return Object.assign(answer, keys);
}

const APP = "11111111-2222-4333-8444-555555555555";

const DEPLOYMENT: VibeDeploymentDto = {
  id: "dep-2",
  vibeAppId: APP,
  color: "blue",
  versionNumber: 2,
  status: "SUPERSEDED",
  triggerSha: "2aaaaaa913aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  imageRef: REF,
  detectedPort: 8080,
  forceRebuild: false,
  errorReason: null,
  createdAt: "2026-09-01T10:00:00.000Z"
};

const SERVING: VibeDeploymentDto = {
  ...DEPLOYMENT,
  id: "dep-3",
  versionNumber: 3,
  status: "HEALTHY"
};

const ADMIN_DEPLOYMENT: AdminVibeDeploymentResponse = {
  id: "33333333-3333-4333-8333-333333333333",
  vibeAppId: APP,
  organizationId: "org_abc",
  color: "BLUE",
  versionNumber: 2,
  status: "HEALTHY",
  triggerSha: "2aaaaaa913aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  imageRef: REF,
  errorReason: null,
  createdByUserId: null,
  createdAt: "2026-09-01T10:00:00.000Z",
  updatedAt: "2026-09-01T10:00:00.000Z"
};

const SERVED: VibeServedArtifactDto = {
  deploymentId: "dep-0000",
  commitSha: "111111111111111111111111111111111111bbbb",
  imageRef: REF,
  provenAt: "2026-08-04T11:52:00.000Z",
  healthyToServedMs: 30_000
};

const NOW = Date.parse("2026-08-04T12:00:00.000Z");

// eslint-disable-next-line no-control-regex
const plain = (s: string): string => s.replace(/\x1b\[[0-9;]*m/g, "");

/** Everything `print` wrote to stdout, one entry per line, colour stripped. */
function printed(print: () => void): string[] {
  const chunks: string[] = [];
  const original = console.log;
  console.log = (...args: unknown[]) => void chunks.push(args.map(String).join(" "));
  try {
    print();
  } finally {
    console.log = original;
  }
  return plain(chunks.join("\n")).split("\n");
}

/** An answer off the stated wire, as the raw body reads: no mirror type describes it. */
const offWire = (body: string): ImageCarrier => JSON.parse(body) as ImageCarrier;

const row = (width: number, label: string, value: string): string =>
  `${label.padEnd(width)}  ${value}`;

describe("readDeploymentImage — one rule for whether an image exists and what to show", () => {
  /**
   * Reds, per state, when the rule moves: `image` no longer deciding, the older
   * backend's empty `imageRef` no longer meaning "not built", or a cell changing.
   */
  it.each(STATES)("$name", ({ keys, expected }) => {
    expect(readDeploymentImage(keys)).toEqual(expected);
  });

  /**
   * The answers of a backend that sends BOTH keys, where `built` is at stake.
   * Reds when `imageRef` decides it while `image` is there to: each row's
   * `imageRef` says the opposite of its `image`.
   */
  it("lets image say whether one was built, whatever imageRef says", () => {
    expect(readDeploymentImage({ image: null, imageRef: REF })).toEqual({
      built: false,
      display: NO_IMAGE
    });
    expect(readDeploymentImage({ image: { identifier: DIGEST }, imageRef: "" })).toEqual({
      built: true,
      display: DIGEST
    });
  });

  /** Reds when the cell prefers the reference over the identifier sent beside it. */
  it("shows the identifier of an identified image beside a different imageRef", () => {
    expect(readDeploymentImage({ image: { identifier: DIGEST }, imageRef: REF })).toEqual({
      built: true,
      display: DIGEST
    });
  });

  /**
   * Reds when the cell of a built image nothing identifies falls back to the
   * reference sent beside it: `imageRef` is leaving the answer, and the cell
   * would change the day it does.
   */
  it("shows not identified for a null identifier beside an imageRef, never the reference", () => {
    expect(readDeploymentImage({ image: { identifier: null }, imageRef: REF })).toEqual({
      built: true,
      display: UNIDENTIFIED_IMAGE
    });
    expect(readDeploymentImage({ image: { identifier: null }, imageRef: "" })).toEqual({
      built: true,
      display: UNIDENTIFIED_IMAGE
    });
  });

  /** Reds when an answer carrying neither key prints an empty cell or the word undefined. */
  it("never shows an empty cell, even for an answer with neither key", () => {
    expect(readDeploymentImage({})).toEqual({ built: true, display: UNIDENTIFIED_IMAGE });
  });

  /**
   * Answers the wire does not have, as a raw body nothing validated can still
   * carry them. Each row reds when its guard goes back to a null test: the cell
   * is then the empty string, the word `undefined`, or the word `null`.
   *
   * Every one is BUILT. Only `image: null`, or an empty `imageRef` beside no
   * `image`, says no image was built; an answer the rule cannot read is left to
   * the server, which refuses an imageless rollback target itself.
   */
  it.each([
    ["an empty identifier", '{ "image": { "identifier": "" } }'],
    ["an image with no identifier key", '{ "image": {} }'],
    ["a null imageRef beside no image", '{ "imageRef": null }'],
    [
      "an empty identifier beside a null imageRef",
      '{ "image": { "identifier": "" }, "imageRef": null }'
    ]
  ])("shows not identified for %s", (_name, body) => {
    expect(readDeploymentImage(offWire(body))).toEqual({
      built: true,
      display: UNIDENTIFIED_IMAGE
    });
  });

  /**
   * Reds, per row, when an identifier the cell cannot use falls back to the
   * reference sent beside it.
   */
  it.each([
    ["an image with no identifier key", `{ "image": {}, "imageRef": "${REF}" }`],
    ["an empty identifier", `{ "image": { "identifier": "" }, "imageRef": "${REF}" }`]
  ])("never shows the reference beside %s", (_name, body) => {
    expect(readDeploymentImage(offWire(body))).toEqual({
      built: true,
      display: UNIDENTIFIED_IMAGE
    });
  });
});

describe("apps rollback — the target's image is read through image", () => {
  /**
   * Reds when `resolveRollbackTargetByVersion` reads `imageRef` itself: the
   * "no image was built" answer has no `imageRef`, an absent key is not the empty
   * string, and the version resolves as a target instead of being refused.
   */
  it.each(STATES)("--to-version: $name", ({ keys, expected }) => {
    const result = resolveRollbackTargetByVersion(APP, [SERVING, carrying(DEPLOYMENT, keys)], 2);

    // The id is what goes on the wire as the target; the kind is which refusal it was.
    expect(result.ok ? result.target.id : result.kind).toBe(
      expected.built ? "dep-2" : "target-has-no-image"
    );
  });

  /**
   * Reds when `isRestorable` reads `imageRef` itself, for the same reason: the
   * imageless version is then offered as one that can be restored.
   */
  it.each(STATES)("the restorable list: $name", ({ keys, expected }) => {
    expect(restorableVersions([SERVING, carrying(DEPLOYMENT, keys)])).toEqual(
      expected.built ? [2] : []
    );
  });

  /**
   * Reds when an answer carrying neither key is read as imageless: every
   * version would then be refused here, where the server would have accepted.
   */
  it("--to-version resolves a version whose answer carries neither key", () => {
    const result = resolveRollbackTargetByVersion(APP, [SERVING, carrying(DEPLOYMENT, {})], 2);

    expect(result.ok ? result.target.id : result.kind).toBe("dep-2");
  });
});

describe("apps deployments get — the Image row", () => {
  afterEach(() => setJsonMode(false));

  const detail = (keys: ImageCarrier): GetDeploymentResponse => ({
    deployment: carrying(DEPLOYMENT, keys),
    buildJob: null
  });

  /**
   * Reds when `printDeploymentDetail` formats `imageRef` again: the three
   * answers without the key print `undefined` on this row.
   */
  it.each(STATES)("$name", ({ keys, expected }) => {
    expect(printed(() => printDeploymentDetail(detail(keys)))).toContain(
      row(13, "Image", expected.display)
    );
  });

  /** Reds when the row prefers the reference over the identifier sent beside it. */
  it("shows the identifier, not the reference, when the backend sends both", () => {
    const both = { image: { identifier: DIGEST }, imageRef: REF };

    expect(printed(() => printDeploymentDetail(detail(both)))).toContain(row(13, "Image", DIGEST));
  });

  /** Reds when the row reads `imageRef` itself for an image nothing identifies. */
  it("shows not identified, never the reference, for a null identifier", () => {
    const unidentified = { image: { identifier: null }, imageRef: REF };

    expect(printed(() => printDeploymentDetail(detail(unidentified)))).toContain(
      row(13, "Image", UNIDENTIFIED_IMAGE)
    );
  });

  /**
   * Reds when `--json` stops being the untouched answer: an `image` invented for
   * the older backend, a key dropped from an answer that carries it, or the
   * answer changed in place before it is printed. Held against a copy taken
   * BEFORE the call, because the object handed to the printer would follow such
   * a change and agree with it.
   */
  it.each(STATES)("--json is the untouched answer: $name", ({ keys }) => {
    setJsonMode(true);
    const data = detail(keys);
    const before: unknown = JSON.parse(JSON.stringify(data));

    expect(JSON.parse(printed(() => printDeploymentDetail(data)).join("\n"))).toEqual(before);
  });
});

describe("admin vibe-deployment — the Image row", () => {
  /**
   * Reds when `printDeploymentRecord` formats `imageRef` again: the three
   * answers without the key print `undefined` on this row.
   */
  it.each(STATES)("$name", ({ keys, expected }) => {
    expect(printed(() => printDeploymentRecord(carrying(ADMIN_DEPLOYMENT, keys)))).toContain(
      row(12, "Image", expected.display)
    );
  });

  /** Reds when the row prefers the reference over the identifier sent beside it. */
  it("shows the identifier, not the reference, when the backend sends both", () => {
    const both = carrying(ADMIN_DEPLOYMENT, { image: { identifier: DIGEST }, imageRef: REF });

    expect(printed(() => printDeploymentRecord(both))).toContain(row(12, "Image", DIGEST));
  });

  /** Reds when the row reads `imageRef` itself for an image nothing identifies. */
  it("shows not identified, never the reference, for a null identifier", () => {
    const unidentified = carrying(ADMIN_DEPLOYMENT, { image: { identifier: null }, imageRef: REF });

    expect(printed(() => printDeploymentRecord(unidentified))).toContain(
      row(12, "Image", UNIDENTIFIED_IMAGE)
    );
  });
});

describe("apps deploy-state — the served artifact's image", () => {
  /** A served artifact was built, so `image: null` is not a state it has. */
  const SERVED_STATES = STATES.filter(({ keys }) => keys.image !== null);

  const LIVE = {
    deploymentId: "dep-1111",
    versionNumber: 4,
    commitSha: "a8a2ef7913aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    url: "https://greeter.example",
    servedProvenAt: null,
    createdAt: "2026-08-04T11:50:00.000Z"
  };

  const served = (live: typeof LIVE | null, keys: ImageCarrier): string[] =>
    formatServedLines(live, carrying(SERVED, keys), NOW).map(plain);

  /**
   * Reds when `formatServedLines` interpolates `imageRef` again: the two answers
   * without the key print `image undefined.`.
   */
  it.each(SERVED_STATES)("nothing in the live slot: $name", ({ keys, expected }) => {
    expect(served(null, keys)).toContain(`  Deployment dep-0000, image ${expected.display}.`);
  });

  /** The same line on the other branch that prints it — a previous build still served. */
  it.each(SERVED_STATES)("a previous build still served: $name", ({ keys, expected }) => {
    expect(served(LIVE, keys)).toContain(`  Deployment dep-0000, image ${expected.display}.`);
  });

  /** Reds when the line prefers the reference over the identifier sent beside it. */
  it("shows the identifier, not the reference, when the backend sends both", () => {
    const both = { image: { identifier: DIGEST }, imageRef: REF };

    expect(served(null, both)).toContain(`  Deployment dep-0000, image ${DIGEST}.`);
  });

  /** Reds when the line reads `imageRef` itself for an image nothing identifies. */
  it("shows not identified, never the reference, for a null identifier", () => {
    const unidentified = { image: { identifier: null }, imageRef: REF };

    expect(served(null, unidentified)).toContain(
      `  Deployment dep-0000, image ${UNIDENTIFIED_IMAGE}.`
    );
  });
});
