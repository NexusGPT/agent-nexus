import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  ALTERNATE_SPELLINGS,
  attachmentMediaType,
  DECLARABLE_MEDIA_TYPES
} from "./attachment-media-type";

/**
 * THE TYPES `chat attach` DECLARES ARE THE ROUTE'S OWN ALLOW-LIST — read off the
 * backend file as TEXT, because the CLI ships standalone and cannot import it.
 *
 * Both directions are pinned. A type the table declares and the route does not
 * list would be refused as an `ERROR` row with nothing stored; a type the route
 * adds and the table never declares is a file the command refuses that the
 * server would have taken. One arm per block, so each mutation is scored by the
 * arm aimed at it.
 */

const UPLOAD_CONFIG = path.resolve(
  __dirname,
  "../../../../../apps/backend/src/knowledge/domain/value-objects/upload-config.vo.ts"
);

/** The quoted entries of `defaultAllowedTypes`, and nothing outside that array literal. */
function routeAllowList(): string[] {
  const text = fs.readFileSync(UPLOAD_CONFIG, "utf8");
  const start = text.indexOf("const defaultAllowedTypes = [");
  const end = text.indexOf("];", start);
  if (start < 0 || end < 0) return [];
  return [...text.slice(start, end).matchAll(/"([a-z0-9.+-]+\/[a-z0-9.+-]+)"/g)].map(
    (match) => match[1] ?? ""
  );
}

describe("chat attach declares exactly the route's media types", () => {
  const allowed = routeAllowList();

  // CONTROL — the parse reached the array and a known member is in it, so an
  // empty or misplaced read cannot pass the two set arms below as vacuous.
  it("CONTROL: the route's allow-list was read, and holds application/pdf", () => {
    expect(allowed).toContain("application/pdf");
  });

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
