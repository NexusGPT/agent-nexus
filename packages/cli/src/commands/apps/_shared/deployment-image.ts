import type { VibeDeploymentImageDto } from "../../../vibe-deployment-wire-types";

/**
 * The two keys of an answer that speak about a deployment's image. Both are
 * optional HERE, whatever the mirror the answer was read through declares: a
 * backend a release behind sends no `image`, and `imageRef` is leaving the wire.
 */
export interface ImageCarrier {
  image?: VibeDeploymentImageDto | null;
  imageRef?: string;
}

/** What a reader needs to know about a deployment's image, and nothing else. */
export interface DeploymentImage {
  /** Whether an image was built. A rollback has nothing to put back without one. */
  built: boolean;
  /** The one cell a printer shows for it. Never empty. */
  display: string;
}

/** Shown where no image was built. */
export const NO_IMAGE = "—";

/** Shown where an image was built and the answer carries nothing that names it. */
export const UNIDENTIFIED_IMAGE = "not identified";

/**
 * THE ONE READER of `image` and `imageRef`. Every command that asks whether a
 * deployment has an image, or prints one, asks here.
 *
 * `image` decides whenever the answer carries the key:
 *
 *   · `null`                 — no image was built.
 *   · `{ identifier: "X" }`  — built; X is its digest, or its tag when the
 *                              reference had no digest.
 *   · `{ identifier: null }` — built, and nothing identifies it.
 *
 * A backend a release behind omits the key. Only then does `imageRef` decide,
 * the way it always did: the empty string says no image was built, and anything
 * else is the image.
 *
 * `imageRef` is otherwise read for one thing: the cell of a built image with no
 * usable `identifier`, while the backend still sends the reference. Once it no
 * longer does, that cell reads {@link UNIDENTIFIED_IMAGE}.
 *
 * `built` is false ONLY where the rule above says so. An answer it cannot read
 * — neither key, or a key of a shape the wire does not have — is built: the
 * server refuses an imageless rollback target itself, so a wrong "built" costs
 * one refused request, where a wrong "not built" refuses a valid rollback here.
 */
export function readDeploymentImage(answer: ImageCarrier): DeploymentImage {
  const { image, imageRef } = answer;

  if (image === null || (image === undefined && imageRef === "")) {
    return { built: false, display: NO_IMAGE };
  }

  // `typeof`, not a null test: this reads a raw body nothing validated, so an
  // identifier or a reference of another shape must not reach the cell.
  if (image !== undefined && typeof image.identifier === "string" && image.identifier !== "") {
    return { built: true, display: image.identifier };
  }

  return {
    built: true,
    display: typeof imageRef === "string" && imageRef !== "" ? imageRef : UNIDENTIFIED_IMAGE
  };
}
