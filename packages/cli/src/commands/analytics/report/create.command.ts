import type { V1 } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../../client";
import { handleError, refuse } from "../../../errors";
import { printRecord } from "../../../output";
import { asRequestBody, mergeBodyWithFlags, resolveBody } from "../../../util/body";
import {
  ANALYTICS_REPORT_CREATE__BODY_FORMAT,
  ANALYTICS_REPORT_CREATE__BODY_QUERY_FILTERS_ITEM_OP,
  ANALYTICS_REPORT_CREATE__BODY_QUERY_GRANULARITY,
  ANALYTICS_REPORT_CREATE__BODY_QUERY_ORDER,
  ANALYTICS_REPORT_CREATE__BODY_QUERY_PERIOD,
  ANALYTICS_REPORT_CREATE__BODY_QUERY_VIEW
} from "../../analytics.contract.generated";
import { reportFields } from "./_shared/report-fields";
import { addReportFlags, deliveryFromFlags, type ReportFlagValues } from "./_shared/report-flags";
import { reportQueryFromFlags } from "./_shared/report-query";

const CREATE_HELP = `
Examples:
  $ nexus analytics report create --name "Weekly volume" --cron-expression "0 9 * * 1" --view conversations -m count -g agentId --period last_7_days --recipients ops@example.com
  $ nexus analytics report create --name "Cost by model" --cron-expression "0 8 1 * *" --timezone Europe/Paris --view generations -m sum:costUsd -g modelName --period last_30_days --format XLSX --slack-deployment-id 11111111-1111-4111-8111-111111111111 --slack-channel-id C0123456789
  $ nexus analytics report create --name "Top agents" --cron-expression "0 9 * * *" --body '{"query":{"view":"conversations","metrics":["count"],"groupBy":["agentId"],"period":"last_7_days","limit":10}}' --webhook-url https://hooks.example.com/nexus

Notes:
  THE QUERY IS THE ONE "nexus analytics metrics" RUNS, WITH THE SAME FLAGS.
  Tune it there — "analytics metrics conversations -m count -g agentId" — then
  schedule it here with --view in place of the positional. --metric defaults
  to count. A query can also come whole from --body.

  AT LEAST ONE DELIVERY TARGET IS REQUIRED: --recipients, the Slack pair, or
  --webhook-url, in any combination. A webhook must be a public https
  endpoint; loopback, private and internal hosts are refused.

  --timezone defaults to UTC and --format to CSV. The cron expression is read
  in --timezone.`;

/** `nexus analytics report create` — returns the leaf so the registrar can bind it LAST. */
export function registerAnalyticsReportCreateCommand(report: Command, program: Command): Command {
  const create = addReportFlags(
    report.command("create").description("Schedule an analytics report and where it is delivered"),
    {
      view: ANALYTICS_REPORT_CREATE__BODY_QUERY_VIEW,
      filterOp: ANALYTICS_REPORT_CREATE__BODY_QUERY_FILTERS_ITEM_OP,
      granularity: ANALYTICS_REPORT_CREATE__BODY_QUERY_GRANULARITY,
      period: ANALYTICS_REPORT_CREATE__BODY_QUERY_PERIOD,
      order: ANALYTICS_REPORT_CREATE__BODY_QUERY_ORDER,
      format: ANALYTICS_REPORT_CREATE__BODY_FORMAT
    },
    true
  );

  create
    .option("--body <json>", "Request body as JSON, .json file, or '-' for stdin")
    .addHelpText("after", CREATE_HELP)
    .action(async (opts: ReportFlagValues & { body?: string }) => {
      try {
        const base = await resolveBody(opts.body);
        const body = mergeBodyWithFlags(base, {
          name: opts.name,
          cronExpression: opts.cronExpression,
          timezone: opts.timezone,
          format: opts.format,
          ...deliveryFromFlags(opts),
          query: reportQueryFromFlags(opts)
        });
        if (body.query === undefined) {
          process.exitCode = refuse(
            "A report needs a query.",
            "Pass --view (with --metric, --group-by, --period ...), or a query object in --body."
          );
          return;
        }
        const client = createClient(program.optsWithGlobals());
        const created = await client.v1.analyticsReports.analyticsReportCreate(
          asRequestBody<V1.AnalyticsReportCreateBody>(body)
        );
        printRecord(created, reportFields(created));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  return create;
}
