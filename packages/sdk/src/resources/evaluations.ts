import type { PageResponse } from "../types/common";
import type {
  AddEvalDatasetRowBody,
  CreateEvalSessionBody,
  DeleteEvalSessionResponse,
  EvalDatasetRow,
  EvalJudgeType,
  EvalResult,
  EvalSession,
  EvalSessionDetail,
  EvalSupportedFormat,
  ExecuteEvalResponse,
  JudgeEvalBody,
  JudgeEvalResponse,
  UploadDatasetResult
} from "../types/evaluations";
import { V1Evaluations } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * AI-task evaluation resource. Accessed via `client.evaluations`.
 *
 * A session pairs one AI task with a dataset, runs the task over every row, then
 * scores the outputs with a judge model. `execute()` and `judge()` are both
 * asynchronous — they acknowledge the request, and progress shows up on
 * `getSession()`.
 */
export class EvaluationsResource extends BaseResource {
  // `addDatasetRow` stays hand-written: its body type and the contract's disagree,
  // so the parity census cannot prove a caller safe across the switch.
  private readonly v1 = new V1Evaluations(this.http);

  /**
   * Create an evaluation session for a task.
   *
   * @param taskId - AI task UUID.
   * @param body - Session properties. `name` is required.
   * @returns The created session.
   */
  async createSession(taskId: string, body: CreateEvalSessionBody): Promise<EvalSession> {
    return this.v1.evaluationCreate(taskId, body);
  }

  /**
   * List a task's evaluation sessions.
   *
   * @param taskId - AI task UUID.
   * @param params - Optional pagination.
   * @returns Paginated list of sessions.
   */
  async listSessions(
    taskId: string,
    params?: { page?: number; limit?: number }
  ): Promise<PageResponse<EvalSession>> {
    return this.v1.evaluationList(taskId, params);
  }

  /**
   * Get one session, including its judging configuration and average score.
   *
   * @param taskId - AI task UUID.
   * @param sessionId - Session UUID.
   * @returns The session.
   */
  async getSession(taskId: string, sessionId: string): Promise<EvalSessionDetail> {
    return this.v1.evaluationGet(taskId, sessionId);
  }

  /**
   * Delete an evaluation session and its results.
   *
   * @param taskId - AI task UUID.
   * @param sessionId - Session UUID.
   * @returns Confirmation carrying the deleted session's id.
   */
  async deleteSession(taskId: string, sessionId: string): Promise<DeleteEvalSessionResponse> {
    return this.v1.evaluationDelete(taskId, sessionId);
  }

  /**
   * List the dataset rows a session runs against.
   *
   * @param taskId - AI task UUID.
   * @param sessionId - Session UUID.
   * @param params - Optional pagination.
   * @returns Paginated list of dataset rows.
   */
  async getDatasetRows(
    taskId: string,
    sessionId: string,
    params?: { page?: number; limit?: number }
  ): Promise<PageResponse<EvalDatasetRow>> {
    return this.v1.evaluationDatasetRows(taskId, sessionId, params);
  }

  /**
   * Append one row to a session's dataset.
   *
   * @param taskId - AI task UUID.
   * @param sessionId - Session UUID.
   * @param body - The row's input, and optionally the output to judge against.
   * @returns The created row.
   */
  async addDatasetRow(
    taskId: string,
    sessionId: string,
    body: AddEvalDatasetRowBody
  ): Promise<EvalDatasetRow> {
    return this.http.request<EvalDatasetRow>(
      "POST",
      `/skills/tasks/${taskId}/evaluations/${sessionId}/dataset/rows`,
      { body }
    );
  }

  /**
   * Replace a session's dataset with the rows in an uploaded CSV, JSON or JSON
   * Lines file.
   *
   * The upload is a REPLACE, not an append: the server clears the session's
   * existing rows inside the same transaction. `addDatasetRow()` is the append.
   *
   * 🚨 **`fileName` is required here, and required for a reason.** The server
   * picks its parser from the file NAME's extension and from nothing else — it
   * reads no media type. `.json` is a JSON array of objects, `.jsonl` is one JSON
   * object per line (blank lines ignored), `.csv` is CSV with a header row: the
   * list `listFormats()` returns. Any other extension, an unnamed upload and an
   * upper-case one alike, is refused with `UNSUPPORTED_FORMAT`. A `.jsonl` line
   * that is not valid JSON refuses the whole file with `INVALID_FORMAT`, naming
   * the line, and stores nothing. Every other upload method on this SDK takes
   * `fileName` optionally because its route ignores the name; this one makes it
   * required because the name IS the parser choice.
   *
   * @param taskId - AI task UUID.
   * @param sessionId - Session UUID.
   * @param file - The dataset file, as a `Blob` or `File`.
   * @param fileName - File name INCLUDING the extension that selects the parser.
   * @returns Rows stored, column names, and the parser the server used.
   *
   * @example
   * ```ts
   * import fs from "fs";
   *
   * const buffer = fs.readFileSync("cases.json");
   * const result = await client.evaluations.uploadDataset(
   *   "task-uuid",
   *   "session-uuid",
   *   new Blob([buffer]),
   *   "cases.json"
   * );
   * console.log(result.rowCount, result.format); // → 42 "json"
   * ```
   */
  async uploadDataset(
    taskId: string,
    sessionId: string,
    file: Blob | File,
    fileName: string
  ): Promise<UploadDatasetResult> {
    return this.v1.evaluationDatasetUpload(taskId, sessionId, file, fileName);
  }

  /**
   * Run the task over every dataset row.
   *
   * @param taskId - AI task UUID.
   * @param sessionId - Session UUID.
   * @returns Acknowledgement. Execution is asynchronous — poll `getSession()`.
   */
  async execute(taskId: string, sessionId: string): Promise<ExecuteEvalResponse> {
    return this.v1.evaluationExecute(taskId, sessionId);
  }

  /**
   * Score the executed rows with a judge model.
   *
   * @param taskId - AI task UUID.
   * @param sessionId - Session UUID.
   * @param body - Judge model and prompt. Both optional; the session's stored
   *   configuration is used when omitted.
   * @returns Acknowledgement. Judging is asynchronous — poll `getSession()`.
   */
  async judge(taskId: string, sessionId: string, body?: JudgeEvalBody): Promise<JudgeEvalResponse> {
    return this.v1.evaluationJudge(taskId, sessionId, body);
  }

  /**
   * Read the per-row outputs and scores.
   *
   * @param taskId - AI task UUID.
   * @param sessionId - Session UUID.
   * @param params - Optional pagination.
   * @returns Paginated list of results. `score` is `null` until judging runs.
   */
  async getResults(
    taskId: string,
    sessionId: string,
    params?: { page?: number; limit?: number }
  ): Promise<PageResponse<EvalResult>> {
    return this.v1.evaluationResults(taskId, sessionId, params);
  }

  /**
   * List the dataset file formats the upload endpoint accepts.
   *
   * @returns The supported formats — the same list `uploadDataset()` dispatches
   *   its parser on, so every format returned here is one the upload parses.
   */
  async listFormats(): Promise<EvalSupportedFormat[]> {
    return this.v1.evaluationFormats();
  }

  /**
   * List the judge models available to `judge()`.
   *
   * @returns The available judges. This catalogue is served from a fixed list.
   */
  async listJudges(): Promise<EvalJudgeType[]> {
    return this.v1.evaluationJudges();
  }
}
