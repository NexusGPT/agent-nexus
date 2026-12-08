import path from "node:path";

/**
 * The media type `nexus chat attach` declares on each multipart part, by the
 * file's extension.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 A PART WITH NO DECLARED TYPE IS REFUSED BY THE ROUTE, WHATEVER IT HOLDS.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * A `Blob` built from bytes alone has an EMPTY type, and `FormData` sends such a
 * part as `application/octet-stream`. The chat-attachment route checks the
 * part's declared type against its allow-list — `UploadConfig.create()`'s
 * `defaultAllowedTypes` in
 * `apps/backend/src/knowledge/domain/value-objects/upload-config.vo.ts`, with
 * `allowAllFileTypes` off on that route — and never consults the filename for
 * the check. So an untyped PDF comes back an `ERROR` row and nothing is stored.
 * A browser `File` carries its type; a CLI reading bytes off disk has to name it.
 *
 * Every value here is a member of that allow-list, and every member is either
 * declared for some extension or named in {@link ALTERNATE_SPELLINGS}:
 * `attachment-media-type.test.ts` reads the backend file and pins both
 * directions, so the table cannot declare a type the route refuses, nor miss a
 * type the route adds.
 */
const MEDIA_TYPE_BY_EXTENSION: Readonly<Record<string, string>> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".csv": "text/csv",
  ".md": "text/markdown",
  ".markdown": "text/x-markdown",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".ppt": "application/vnd.ms-powerpoint",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/x-m4a",
  ".wav": "audio/wav",
  ".aac": "audio/aac",
  ".ogg": "audio/ogg",
  ".opus": "audio/opus",
  ".flac": "audio/flac",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".mkv": "video/x-matroska"
};

/**
 * Allow-list members no extension declares, each because a sibling spelling for
 * the same extension already is. Both are accepted, and the route types the
 * STORED object from its bytes, never from this declaration.
 */
export const ALTERNATE_SPELLINGS: Readonly<Record<string, string>> = {
  "audio/mp4": "`.m4a` is declared as `audio/x-m4a`, and `.mp4` as `video/mp4`.",
  "audio/webm": "`.webm` is declared as `video/webm`."
};

/** Every media type this table can declare — the set the spec pins against the route. */
export const DECLARABLE_MEDIA_TYPES: ReadonlySet<string> = new Set(
  Object.values(MEDIA_TYPE_BY_EXTENSION)
);

/** Every extension this table names, for the refusal's hint. */
export const ATTACHABLE_EXTENSIONS: readonly string[] = Object.keys(MEDIA_TYPE_BY_EXTENSION);

/**
 * The type to declare for `fileName`, or `undefined` when its extension names
 * none the route accepts. Case-insensitive: `INVOICE.PDF` is a PDF.
 */
export function attachmentMediaType(fileName: string): string | undefined {
  return MEDIA_TYPE_BY_EXTENSION[path.extname(fileName).toLowerCase()];
}
