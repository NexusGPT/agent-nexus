import type { RequestOptions } from "../http-client";
import { appendFilePart } from "../multipart";

/**
 * The conversions every generated v1 method may need, hand-written ONCE so
 * the generated module carries no logic of its own and no cast.
 *
 * A generated method hands a typed object to the HTTP client, whose `query`
 * option only accepts scalar values and scalar arrays. The hand-written
 * resources bridge that with `params as Record<…>`, which compiles over a nested
 * object and then sends `"[object Object]"`. These functions bridge it by
 * VALUE instead: what the client cannot send as-is is converted, and the
 * conversion is stated here rather than left to `String()`.
 */

type QueryValue = string | number | boolean | string[] | number[] | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function queryValue(value: unknown): QueryValue {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) {
    if (value.every((v): v is number => typeof v === "number")) return value;
    return value.map((v) => (typeof v === "string" ? v : JSON.stringify(v)));
  }
  return JSON.stringify(value);
}

/**
 * A typed query object as the client's `query` option.
 *
 * `undefined` and `null` fields are omitted; a `Date` is sent as its ISO string;
 * a nested object, or a non-scalar array item, is sent as JSON. Scalars and
 * scalar arrays pass through untouched, which is all any v1 route declares today.
 */
export function toQuery(params: object | undefined): RequestOptions["query"] {
  if (!isRecord(params)) return undefined;
  const query: NonNullable<RequestOptions["query"]> = {};
  for (const [key, value] of Object.entries(params)) {
    const converted = queryValue(value);
    if (converted !== undefined) query[key] = converted;
  }
  return query;
}

/**
 * One file in a multi-file upload. `fileName` is the name the server sees — pass
 * it whenever `file` is a bare `Blob`, which carries none of its own.
 */
export interface V1UploadFile {
  file: Blob;
  fileName?: string;
}

/**
 * A multipart body: every file under the route's declared field, in order, then
 * each declared body field.
 *
 * A single-file route passes one part, a route declaring `multipart.multiple`
 * passes however many the caller gave — including none, which those handlers
 * accept.
 *
 * A string, number or boolean is appended as its text; a `Blob` as a part; a
 * `Date` as its ISO string; anything else as JSON — the encoding the v1 upload
 * handlers parse a structured multipart field from (`metadata`, for one).
 */
export function toFormData(
  field: string,
  parts: readonly V1UploadFile[],
  fields: object | undefined
): FormData {
  const form = new FormData();
  for (const part of parts) appendFilePart(form, field, part.file, part.fileName);
  if (!isRecord(fields)) return form;
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null) continue;
    if (value instanceof Blob) form.append(key, value);
    else if (value instanceof Date) form.append(key, value.toISOString());
    else if (typeof value === "string") form.append(key, value);
    else if (typeof value === "number" || typeof value === "boolean") {
      form.append(key, String(value));
    } else form.append(key, JSON.stringify(value));
  }
  return form;
}
