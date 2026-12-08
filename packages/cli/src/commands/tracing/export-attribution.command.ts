import { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import {
  TRACING_ANALYTICS_EXPORT__PARAMS_FORMAT,
  TRACING_ANALYTICS_EXPORT_CONTRACT
} from "../tracing.contract.generated";
import { refuseRawWithoutOutputUnderJson, writeRawResponse } from "../v1/write-raw-response";

/** `nexus tracing export-attribution` — one row per trace, every attribution dimension. */
export function registerTracingExportAttributionCommand(tracing: Command, program: Command): void {
  const exportAttribution = tracing
    .command("export-attribution")
    .description("Stream one row per trace with its deployment, customer, agent and cost")
    .addOption(
      enumOption(
        "--format <fmt>",
        "Output format",
        TRACING_ANALYTICS_EXPORT__PARAMS_FORMAT
      ).default("csv")
    )
    .option("--start-date <iso>", "Traces started on or after this date")
    .option("--end-date <iso>", "Traces started on or before this date")
    .option("--deployment-id <id>", "Only traces of this deployment")
    .option("--customer-id <id>", "Only traces of this customer")
    .option("--agent-id <id>", "Only traces of this agent")
    .option("--workflow-execution-id <id>", "Only traces of this workflow execution")
    .option("--output <file>", "Write the export to a file instead of stdout")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus tracing export-attribution > traces.csv
  $ nexus tracing export-attribution --start-date 2026-03-01 --end-date 2026-03-07 --output week.csv
  $ nexus tracing export-attribution --format json --agent-id 11111111-1111-4111-8111-111111111111 > agent.json
  $ nexus tracing export-attribution --json --output traces.csv

Notes:
  ONE ROW PER TRACE, EVERY DIMENSION FLATTENED ONTO IT, so you can pivot in
  your own tool instead of joining reads. The CSV header is
  traceId,status,deploymentId,customerId,workflowExecutionId,workflowId,
  agentId,totalCostUsd,totalInputTokens,totalOutputTokens,totalDurationMs,
  generationCount,startedAt,completedAt,unpricedGenerationCount — and a
  dimension a trace does not have is an EMPTY cell, not "null".
  IT IS NOT CAPPED AND NOT PAGED BY YOU. The server walks the whole window in
  pages of 1000 and streams as it goes, which is what "tracing export-bulk"
  (500 traces, the generations nested) cannot do. A bare call covers every
  trace still retained — 7 days by default — so narrow with the dates.
  RATE LIMITED TO 5 CALLS A MINUTE PER ORGANIZATION, AND THE BUDGET IS SHARED
  with "tracing export-bulk": five calls across the two, and the sixth answers
  429.
  --format json IS A BARE ARRAY of rows, with no data/meta envelope.
  UNPRICED > 0 ON A ROW MEANS ITS totalCostUsd IS LOW by an unknown amount —
  those model calls had no price and sit in the total at $0.
  A FAILURE MID-STREAM TRUNCATES THE FILE WITH NO ERROR. The headers are
  already sent by then, so the server can only close the connection. A JSON
  array with no closing "]" is a partial export; a CSV carries no such marker.
  UNDER --json THE EXPORT NEEDS --output: stdout carries one JSON document,
  which then names the file written, its size and its content type.`
    )
    .action(async (opts) => {
      try {
        // Before the request: a refused call must not spend a slot of the
        // 5-a-minute budget this route shares with export-bulk.
        refuseRawWithoutOutputUnderJson(opts.output);
        const client = createClient(program.optsWithGlobals());
        const response = await client.v1.tracing.tracingAnalyticsExport({
          format: opts.format,
          startDate: opts.startDate,
          endDate: opts.endDate,
          deploymentId: opts.deploymentId,
          customerId: opts.customerId,
          agentId: opts.agentId,
          workflowExecutionId: opts.workflowExecutionId
        });
        await writeRawResponse(response, opts.output);
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(exportAttribution, TRACING_ANALYTICS_EXPORT_CONTRACT);
}
