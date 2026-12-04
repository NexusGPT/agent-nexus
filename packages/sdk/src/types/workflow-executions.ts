// ============================================================================
// Execution status
// ============================================================================

/** Lifecycle status of a workflow execution. */
export type WorkflowExecutionStatus = "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";

/**
 * What started an execution — `WorkflowExecution.executionTrigger`, restated
 * from the Postgres enum. `UNKNOWN` marks a row written before it was recorded.
 */
export type WorkflowExecutionTrigger =
  | "WEBHOOK"
  | "SCHEDULE"
  | "PLATFORM_EVENT"
  | "AGENT_INPUT"
  | "RETRIGGER"
  | "WORKFLOW_TEST"
  | "NODE_TEST"
  | "UNKNOWN";

/** One node's state — `WorkflowExecutionNode.status`, the Postgres `NodeState` enum. */
export type NodeState =
  | "PENDING"
  | "READY"
  | "RUNNING"
  | "COMPLETED"
  | "SKIPPED"
  | "WAITING"
  | "ERROR";

/**
 * What an execution row actually IS (NEX-3178).
 *
 * - `run` — a real end-to-end run of the workflow.
 * - `loop_iteration` — ONE pass of a loop / do-while body. `parentNodeId` names
 *   the container node in the workflow graph that spawned it.
 * - `node_test` — a builder-initiated single-node test run.
 *
 * Only `run` rows are listed by default; the other two need the matching
 * `include…` flag.
 */
export type WorkflowExecutionType = "run" | "loop_iteration" | "node_test";

// ============================================================================
// List params
// ============================================================================

/** Query parameters accepted by `client.workflowExecutions.list()`. */
export interface ListExecutionsParams {
  /** Restrict to a single workflow. */
  workflowId?: string;
  /** Restrict to one lifecycle status. */
  status?: WorkflowExecutionStatus;
  /** Lower bound on execution creation time. */
  startDate?: string;
  /** Upper bound on execution creation time. */
  endDate?: string;
  /** Page number (1-based). */
  page?: number;
  /** Items per page. */
  limit?: number;
  /** Sort key. Defaults to `"createdAt"` server-side. */
  sortBy?: "createdAt" | "status";
  /** Sort direction. Defaults to `"desc"` server-side. */
  order?: "asc" | "desc";
  /**
   * Also return loop / do-while body passes (`executionType: "loop_iteration"`).
   * Defaults to `false` server-side, so `meta.total` counts runs rather than
   * iterations (NEX-3178).
   */
  includeChildExecutions?: boolean;
  /**
   * Also return builder single-node test runs (`executionType: "node_test"`).
   * Defaults to `false` server-side.
   */
  includeTestRuns?: boolean;
}

/** Query parameters accepted by `client.workflowExecutions.listByWorkflow()`. */
export interface ListExecutionsForWorkflowParams {
  /** Page number (1-based). */
  page?: number;
  /** Items per page. */
  limit?: number;
  /** Restrict to one lifecycle status. */
  status?: WorkflowExecutionStatus;
  /** See {@link ListExecutionsParams.includeChildExecutions}. */
  includeChildExecutions?: boolean;
  /** See {@link ListExecutionsParams.includeTestRuns}. */
  includeTestRuns?: boolean;
}

// ============================================================================
// Execution (response shapes)
// ============================================================================

/**
 * Per-status node tallies for one execution. Lowercase keys, identical on every
 * execution endpoint — `list`, `get` and `diagnose` alike.
 */
export interface ExecutionNodeStatusCounts {
  /** Nodes that finished successfully. */
  completed: number;
  /** Nodes that errored. */
  failed: number;
  /** Nodes not started yet. */
  pending: number;
  /** Nodes currently executing. */
  running: number;
  /** Nodes on a branch that was not taken. */
  skipped: number;
}

/** One row of `client.workflowExecutions.list()`. */
export interface ExecutionSummary {
  /** Execution UUID. */
  id: string;
  /** UUID of the workflow that ran. */
  workflowId: string;
  /** Workflow display name at read time, or `null` if the workflow is gone. */
  workflowName: string | null;
  /** Lifecycle status. */
  status: WorkflowExecutionStatus;
  /**
   * ISO 8601 time the run started executing. For a run that never started —
   * still queued, or cancelled before it ran — the time it was created, so it is
   * never `null` in practice. `list`, `get`, `diagnose` and the testing API's
   * execution status all report the same value for one execution.
   */
  startedAt: string | null;
  /**
   * ISO 8601 time the run ended. `null` whenever `status` is `PENDING` or
   * `RUNNING` — including after a node retry reopens the run to `RUNNING` — and
   * set whenever it is `COMPLETED`, `FAILED` or `CANCELLED`.
   */
  completedAt: string | null;
  /** `completedAt − startedAt` in milliseconds — queue time excluded — or `null` while `completedAt` is. */
  duration: number | null;
  /** What this row is — see {@link WorkflowExecutionType}. */
  executionType: WorkflowExecutionType;
  /**
   * For a `loop_iteration`, the id of the loop / do-while node in the workflow
   * graph whose body this row ran. `null` for `run` and `node_test`; always present.
   */
  parentNodeId: string | null;
  /**
   * This execution's OWN nodes, tallied by status — one entry per graph node it
   * ran, equal to `diagnose().nodes`'s length. The same figure whether read
   * from `list()`, `get()` or `diagnose()`.
   */
  nodeStatusCounts: ExecutionNodeStatusCounts;
  /**
   * Every node EXECUTION beneath this one, counting each pass of a loop
   * separately: a `doWhile` that polled 8 times over 4 nodes contributes 32
   * here and 1 above. Always >= {@link ExecutionSummary.nodeStatusCounts}, and
   * identical to it when the workflow has no loop.
   */
  nodeExecutionStatusCounts: ExecutionNodeStatusCounts;
}

/** Response from `client.workflowExecutions.get()`. */
export interface ExecutionDetail extends ExecutionSummary {
  /** What started the execution, or `null`. */
  triggerType: WorkflowExecutionTrigger | null;
  /** Payload the trigger carried. Shape is workflow-specific. */
  triggerData: unknown;
  /** Failure message, or `null` when the execution did not fail. */
  error: string | null;
  /** Final output payload. Shape is workflow-specific. */
  outputData: unknown;
  /** Token for `pollByToken()`, or `null` when the trigger issued none. */
  pollingToken: string | null;
}

/** Response from `client.workflowExecutions.poll()` and `pollByToken()`. */
export interface ExecutionPollResponse {
  /** Execution UUID. */
  executionId: string;
  /** Lifecycle status at poll time. */
  status: WorkflowExecutionStatus;
  /** Final output payload, absent until the execution completes. */
  outputData: unknown;
  /**
   * ISO 8601 time the execution was created — earlier than the other
   * endpoints' `startedAt` whenever the run was queued before it started.
   */
  createdAt: string;
  /**
   * ISO 8601 finish timestamp, or `null` while still running. Some older ended
   * runs also carry `null` here; {@link ExecutionSummary.completedAt} is set on
   * every ended run.
   */
  finishedAt: string | null;
}

/**
 * Why a `doWhile` node stopped looping (NEX-4036).
 *
 * - `condition_not_met` — the continue-conditions went false; the loop converged.
 * - `max_iterations_reached` — the conditions were still true at the
 *   `maxIterations` cap (default 100). The work did NOT converge.
 * - `condition_error` — evaluating the conditions threw; the engine stops on it.
 * - `cancelled` — the run was cancelled and no further pass was spawned.
 */
export type DoWhileTerminationReason =
  | "condition_not_met"
  | "max_iterations_reached"
  | "condition_error"
  | "cancelled";

/** Response from `client.workflowExecutions.getNodeResult()`. */
export interface ExecutionNodeResult {
  /** Graph node id. Not a UUID — it is the id carried in the workflow graph. */
  nodeId: string;
  /** Node type discriminator, or `null` when the node is gone from the graph. */
  nodeType: string | null;
  /** Node execution status. */
  status: NodeState;
  /** Input the node received. Shape is node-specific. */
  input: unknown;
  /**
   * Output the node produced. Shape is node-specific.
   *
   * A node that captures console output (Browserbase, the sandbox nodes) folds
   * those lines into THIS payload. There is no separate `logs` field: one was
   * published until NEX-3864 and answered `null` on every node ever read,
   * because no model stores a per-node log array.
   */
  output: unknown;
  /**
   * What the node reported ABOUT the run, beside `output` rather than inside it.
   *
   * A `smartAction` node names the candidate it chose here — `chosenTool`,
   * `chosenToolId`, `chosenAction`. Until NEX-4065 it merged those keys INTO
   * `output`, which both polluted the chosen tool's own result and overwrote a
   * tool's own `chosenTool` field. A loop node's iteration ids live here too.
   * `null` for the node types that record nothing about a run, which is most.
   */
  metadata: unknown;
  /** Node duration in milliseconds, or `null` while unfinished. */
  duration: number | null;
  /** ISO 8601 start timestamp, or `null` while unstarted. */
  startedAt: string | null;
  /** ISO 8601 completion timestamp, or `null` while unfinished. */
  completedAt: string | null;
  /** Failure message, or `null` when the node did not fail. */
  error: string | null;
  /**
   * Why a `doWhile` stopped looping, and `null` on every other node type.
   *
   * `output.length` counts the passes; only this says why they stopped. A loop
   * capped at 3 that converged on its third pass and one that gave up at the cap
   * both report three results and both report `COMPLETED` — before this field
   * they were the same observable (NEX-4036). `null` on a `doWhile` means the
   * node ran before the reason was recorded, never that it converged.
   */
  terminationReason: DoWhileTerminationReason | null;
}

/** Response from `client.workflowExecutions.getOutput()`. */
export interface ExecutionOutput {
  /**
   * The execution's output payload. Shape is workflow-specific, and nothing
   * describes it: an `outputType` discriminator was published until NEX-3864 and
   * answered `null` on every run, because no model records one. The outputNode's
   * own `data.outputType` (previous|custom|text) is a different, real setting —
   * read it with `workflow node get`, not from here.
   */
  output: unknown;
}

/** Response from `client.workflowExecutions.retryNode()`. */
export interface RetryNodeResponse {
  /** Execution UUID the node belongs to. */
  executionId: string;
  /** Graph node id being retried. */
  nodeId: string;
  /** Always `"RETRYING"` — the retry is accepted asynchronously. */
  status: "RETRYING";
}

/**
 * Response from `client.workflowExecutions.cancel()`.
 *
 * A cancel terminates the addressed execution plus every execution it spawned
 * (loop fan-out iterations, nested loops), so `cancelledExecutions` is at least
 * 1 on success. Non-cancellable states arrive as HTTP errors, never as
 * `success: false`.
 */
export interface CancelExecutionResponse {
  /** Whether the cancel was applied. */
  success: boolean;
  /** Human-readable outcome. */
  message: string;
  /** How many executions were cancelled, including the addressed one. */
  cancelledExecutions: number;
}

/** Response from `client.workflowExecutions.export()`. */
export interface ExportExecutionResponse {
  /** URL to download the exported execution from. */
  url: string;
  /** ISO 8601 expiry of `url`, when the server sets one. */
  expiresAt?: string;
}

// ============================================================================
// Diagnose
// ============================================================================

/** One fan-out iteration of a loop node, as reported by `diagnose()`. */
export interface ExecutionDiagnoseLoopIteration {
  /** Iteration number, 1-based. */
  iteration: number;
  /** Status of the sub-execution, or `"UNKNOWN"` when its row is gone. */
  status: WorkflowExecutionStatus | "UNKNOWN";
  /** Nodes that ran inside this iteration. */
  nodes: ExecutionDiagnoseNode[];
}

/** One node in the tree `client.workflowExecutions.diagnose()` returns. */
export interface ExecutionDiagnoseNode {
  /** Graph node id. */
  nodeId: string;
  /** Node label from the graph, or `null`. */
  label: string | null;
  /** Node type discriminator, or `null`. */
  nodeType: string | null;
  /** Node status. Defaults to `"PENDING"` when the node never ran. */
  status: NodeState;
  /** Node duration in milliseconds, or `null` when it cannot be computed. */
  duration: number | null;
  /** Failure message, or `null`. */
  error: string | null;
  /**
   * JSON-stringified output. Cut to the first 100 characters with a `…`
   * appended, so a truncated summary is 101 characters, not 100. `null` when
   * the node produced no output.
   */
  outputSummary: string | null;
  /**
   * Full node input. PRESENT ONLY when `diagnose()` was called with
   * `{ verbose: true }` — otherwise the key is absent from the payload, not null.
   */
  input?: unknown;
  /** Full node output. Same `verbose` condition as `input`. */
  output?: unknown;
  /**
   * One entry per loop iteration, or `null` for a node that is not a loop.
   * Recursion stops after 5 levels, so a deeper loop reports `null` here.
   */
  loopIterations: ExecutionDiagnoseLoopIteration[] | null;
}

/** Response from `client.workflowExecutions.diagnose()`. */
export interface ExecutionDiagnose {
  /** Execution UUID. */
  executionId: string;
  /** Workflow display name, or `null` if the workflow is gone. */
  workflowName: string | null;
  /** Execution status. */
  status: WorkflowExecutionStatus;
  /** Same as {@link ExecutionSummary.duration} for this execution. */
  duration: number | null;
  /** Same as {@link ExecutionSummary.startedAt} for this execution. */
  startedAt: string | null;
  /** Same as {@link ExecutionSummary.completedAt} for this execution. */
  completedAt: string | null;
  /**
   * What this row is — see {@link WorkflowExecutionType}. A loop pass otherwise
   * reads like a truncated run: few nodes, no trigger, `loopIterations: null`.
   */
  executionType: WorkflowExecutionType;
  /**
   * For a `loop_iteration`, the loop / do-while node whose body this row ran.
   * `null` otherwise.
   */
  parentNodeId?: string | null;
  /** First error found walking `nodes` depth-first, or `null`. */
  error: string | null;
  /**
   * This execution's own nodes, tallied by status — equal to `nodes`'s length,
   * and to what {@link ExecutionSummary.nodeStatusCounts} reports for the same
   * execution. Keyed by the lowercase buckets every execution endpoint uses;
   * this route used to key it by the raw uppercase node status instead.
   */
  nodeStatusCounts: ExecutionNodeStatusCounts;
  /**
   * Plus every node inside every `loopIterations` entry, at any depth — the
   * loop-inclusive figure, matching
   * {@link ExecutionSummary.nodeExecutionStatusCounts}.
   */
  nodeExecutionStatusCounts: ExecutionNodeStatusCounts;
  /** The top-level node tree. */
  nodes: ExecutionDiagnoseNode[];
}
