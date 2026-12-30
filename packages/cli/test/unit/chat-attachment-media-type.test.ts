import { CHAT_ATTACHMENT_MEDIA_TYPES } from "@nexusgpt/types/domain";
import { describe, expect, it } from "vitest";

import {
  ALTERNATE_SPELLINGS,
  attachmentMediaType,
  DECLARABLE_MEDIA_TYPES
} from "../../src/commands/chat/attachment-media-type";

/**
 * THE TYPES `chat attach` DECLARES ARE THE ROUTE'S OWN ALLOW-LIST, the one constant the
 * backend's `UploadConfig` refuses against.
 *
 * Both directions are pinned. A type the table declares and the route does not
 * list would be refused as an `ERROR` row with nothing stored; a type the route
 * adds and the table never declares is a file the command refuses that the
 * server would have taken. One arm per block, so each mutation is scored by the
 * arm aimed at it.
 *
 * Under `test/` because `src/wire-types-bundle.test.ts` refuses `@nexusgpt/types` in `src/`.
 */

describe("chat attach declares exactly the route's media types", () => {
  const allowed: readonly string[] = CHAT_ATTACHMENT_MEDIA_TYPES;

  // Declaring `.pdf` as `application/octet-stream` — the defect this table
  // exists for — reds this arm.
  it("declares no type the route refuses", () => {
    expect([...DECLARABLE_MEDIA_TYPES].filter((type) => !allowed.includes(type))).toEqual([]);
  });

  // Deleting the `.pdf` row, or a new type landing on the route, reds this arm.
  it("leaves no route type undeclared, except a named alternate spelling", () => {
    const covered = new Set([...DECLARABLE_MEDIA_TYPES, ...Object.keys(ALTERNATE_SPELLINGS)]);
    expect(allowed.filter((type) => !covered.has(type))).toEqual([]);
  });

  // An alternate spelling the route dropped, or one the table now declares,
  // is a row nobody needs — this arm reds on either.
  it("names only alternates the route lists and the table does not declare", () => {
    const stale = Object.keys(ALTERNATE_SPELLINGS).filter(
      (type) => !allowed.includes(type) || DECLARABLE_MEDIA_TYPES.has(type)
    );
    expect(stale).toEqual([]);
  });

  // Dropping the `toLowerCase()` reds this arm: an upper-case name is still a PDF.
  it("reads the extension case-insensitively", () => {
    expect(attachmentMediaType("INVOICE.PDF")).toBe("application/pdf");
  });

  // A table that answered every name would never let the command refuse one.
  it("answers nothing for an extension the route does not store", () => {
    expect(attachmentMediaType("bundle.zip")).toBeUndefined();
  });
});
