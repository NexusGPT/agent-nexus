import path from "node:path";

import type { Command } from "commander";

import { createClient } from "../../../client";
import { bindCommand } from "../../../contract-binding";
import { handleError, invalidInput } from "../../../errors";
import { printRecord } from "../../../output";
import { confirmable, confirmDestructive } from "../../../util/confirm";
import { readUploadBuffer, resolveUploadPath } from "../../../util/upload-file";
import { EVALUATION_DATASET_UPLOAD_CONTRACT } from "../../task-eval.contract.generated";

/** The route's own cap, `EVALUATION_DATASET_MAX_BYTES` on the backend. */
const DATASET_MAX_BYTES = 50 * 1024 * 1024;

/**
 * The extensions the upload parses — the list `task-eval formats` serves. The
 * CLI publishes standalone and cannot read the server's constant, so this is a
 * mirror of it; the server refuses any other extension itself.
 */
const DATASET_EXTENSIONS = ["csv", "json", "jsonl"] as const;

/**
 * Refuse, before the bytes are sent, a name the server will not parse. The server
 * picks its parser from the file NAME's extension, matched exactly as `task-eval
 * formats` spells it — so `cases.JSON` and `cases.txt` are refused, by the server
 * and here, rather than sent.
 */
function assertParsableName(fileName: string): void {
  const dot = fileName.lastIndexOf(".");
  const extension = dot < 0 ? "" : fileName.slice(dot + 1);
  if ((DATASET_EXTENSIONS as readonly string[]).includes(extension)) return;
  throw invalidInput(
    `"${fileName}" ends in none of ${DATASET_EXTENSIONS.map((e) => `.${e}`).join(", ")}.`,
    "The server picks its parser from the extension alone, and refuses any other. Rename " +
      `the file to one of ${DATASET_EXTENSIONS.map((e) => `.${e}`).join(", ")} (lowercase).`
  );
}

const UPLOAD_HELP = `
Examples:
  $ nexus task-eval dataset upload 11111111-1111-4111-8111-111111111111 22222222-2222-4222-8222-222222222222 cases.csv
  $ nexus task-eval dataset upload 11111111-1111-4111-8111-111111111111 22222222-2222-4222-8222-222222222222 cases.json --yes --json
  $ nexus task-eval dataset upload 11111111-1111-4111-8111-111111111111 22222222-2222-4222-8222-222222222222 cases.jsonl --yes

Notes:
  IT REPLACES, IT DOES NOT APPEND. Every row the session holds is deleted in
  the same transaction that stores the file's rows, so this asks first.
  "dataset add" is the append.
  --yes IS REQUIRED IN A SCRIPT. With no terminal to answer on, this REFUSES
  and exits non-zero before anything is read or sent.
  THE PARSER IS CHOSEN BY THE FILE EXTENSION ALONE: .json is a JSON array of
  objects, .jsonl is one JSON object per line (blank lines ignored), .csv is
  CSV with a header row — the list "task-eval formats" prints. Any other
  extension, upper-case included, is refused before anything is sent.
  A .jsonl line that is not valid JSON refuses the WHOLE file, naming its line
  number; nothing is stored and the existing rows are kept.
  EACH ROW'S input IS ITS "input" COLUMN OR KEY — AND THE WHOLE ROW WHEN THERE
  IS NONE. expectedOutput is read from "expectedOutput" or "expected_output".
  A row carrying neither name is stored whole as its own input.
  At most 10000 rows and 50 MB; past either the whole upload is refused and
  the existing rows are kept.
  ADD ROWS WHILE THE SESSION IS STILL DRAFT. Nothing refuses an upload after
  "execute", and rows that arrive then are never evaluated.
  Answers {rowCount, columns, format}: how many rows were stored, the column
  names of the first row, and the parser the server used.`;

/**
 * `nexus task-eval dataset upload` — a session's whole dataset from one CSV,
 * JSON or JSON Lines file, in one call. It REPLACES every row the session holds, so it
 * confirms before anything else — ahead of the file checks too, so a script
 * with no `--yes` is refused without a byte read or sent.
 */
export function registerEvaluationDatasetUploadCommand(dataset: Command, program: Command): void {
  const upload = confirmable(dataset.command("upload"))
    .description("Replace a session's dataset with the rows of one CSV, JSON or JSON Lines file")
    .argument("<task-id>", "Task ID")
    .argument("<session-id>", "Session ID")
    .argument(
      "<file>",
      "A .json file (an array of objects), a .jsonl file (one object per line) or a .csv file with a header row"
    )
    .addHelpText("after", UPLOAD_HELP)
    .action(async (taskId: string, sessionId: string, file: string, opts: { yes?: boolean }) => {
      try {
        const question = `Replace every row of evaluation session ${sessionId} with ${path.basename(file)}?`;
        const rerun = `nexus task-eval dataset upload ${taskId} ${sessionId} ${file} --yes`;
        if (!(await confirmDestructive(question, { ...opts, rerun }))) return;

        // Every refusal below lands BEFORE the request: a bad path, a name the
        // server will not parse, a file over the route's cap.
        const fileName = path.basename(resolveUploadPath(file));
        assertParsableName(fileName);
        const buffer = readUploadBuffer(file);
        if (buffer.length > DATASET_MAX_BYTES) {
          throw invalidInput(
            `${fileName} is ${(buffer.length / 1024 / 1024).toFixed(1)} MB; the limit is 50 MB.`,
            "Split it across sessions, or add the remainder with `task-eval dataset add`."
          );
        }
        const client = createClient(program.optsWithGlobals());
        const result = await client.evaluations.uploadDataset(
          taskId,
          sessionId,
          new Blob([new Uint8Array(buffer)]),
          fileName
        );
        printRecord(result);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(upload, EVALUATION_DATASET_UPLOAD_CONTRACT);
}
