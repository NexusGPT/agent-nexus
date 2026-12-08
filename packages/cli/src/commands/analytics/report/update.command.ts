import type { V1 } from "@agent-nexus/sdk";
import type { Command } from "commander";

import { createClient } from "../../../client";
import { enumOption } from "../../../contract-binding";
import { handleError, refuse } from "../../../errors";
import { printRecord } from "../../../output";
import { asRequestBody, mergeBodyWithFlags, resolveBody } from "../../../util/body";
import {
  ANALYTICS_REPORT_UPDATE__BODY_FORMAT,
  ANALYTICS_REPORT_UPDATE__BODY_QUERY_FILTERS_ITEM_OP,
  ANALYTICS_REPORT_UPDATE__BODY_QUERY_GRANULARITY,
  ANALYTICS_REPORT_UPDATE__BODY_QUERY_ORDER,
  ANALYTICS_REPORT_UPDATE__BODY_QUERY_PERIOD,
  ANALYTICS_REPORT_UPDATE__BODY_QUERY_VIEW,
  ANALYTICS_REPORT_UPDATE__BODY_STATUS
} from "../../analytics.contract.generated";
import { reportFields } from "./_shared/report-fields";
import { addReportFlags, deliveryFromFlags, type ReportFlagValues } from "./_shared/report-flags";
import { reportQueryFromFlags } from "./_shared/report-query";

const UPDATE_HELP = `
Examples:
  $ nexus analytics report update 11111111-1111-4111-8111-111111111111 --status PAUSED
  $ nexus analytics report update 11111111-1111-4111-8111-111111111111 --cron-expression "0 7 * * 1-5" --timezone Europe/Paris
  $ nexus analytics report update 11111111-1111-4111-8111-111111111111 --view conversations -m count -g agentId --period last_30_days
  $ nexus analytics report update 11111111-1111-4111-8111-111111111111 --clear-slack --recipients ops@example.com

Notes:
  ONLY WHAT YOU NAME CHANGES. Every other field keeps its value.
  THE QUERY IS REPLACED WHOLE. Any query flag needs --view, and the query it
  describes replaces the stored one — nothing of the old query survives.
  --recipients REPLACES the list; --recipients "" empties it.
  --clear-slack and --clear-webhook remove a target. Setting --webhook-url
  without --webhook-secret CLEARS the stored secret, so pass both to keep one.
  An update that would leave the report with no delivery target is refused.
  --status PAUSED stops it sending without deleting it; ACTIVE resumes it.`;

type UpdateOptions = ReportFlagValues & {
  status?: string;
  clearSlack?: boolean;
  clearWebhook?: boolean;
  body?: string;
};

/** `nexus analytics report update` — returns the leaf so the registrar can bind it LAST. */
export function registerAnalyticsReportUpdateCommand(report: Command, program: Command): Command {
  const update = addReportFlags(
    report.command("update").description("Change a scheduled report — only the fields you name"),
    {
      view: ANALYTICS_REPORT_UPDATE__BODY_QUERY_VIEW,
      filterOp: ANALYTICS_REPORT_UPDATE__BODY_QUERY_FILTERS_ITEM_OP,
      granularity: ANALYTICS_REPORT_UPDATE__BODY_QUERY_GRANULARITY,
      period: ANALYTICS_REPORT_UPDATE__BODY_QUERY_PERIOD,
      order: ANALYTICS_REPORT_UPDATE__BODY_QUERY_ORDER,
      format: ANALYTICS_REPORT_UPDATE__BODY_FORMAT
    },
    false
  );

  update
    .argument("<id>", "Report ID")
    .addOption(
      enumOption("--status <status>", "Pause or resume", ANALYTICS_REPORT_UPDATE__BODY_STATUS)
    )
    .option("--clear-slack", "Remove Slack delivery")
    .option("--clear-webhook", "Remove webhook delivery")
    .option("--body <json>", "Request body as JSON, .json file, or '-' for stdin")
    .addHelpText("after", UPDATE_HELP)
    .action(async (id: string, opts: UpdateOptions) => {
      try {
        if (opts.clearSlack && opts.slackDeploymentId !== undefined) {
          throw new Error("--clear-slack and --slack-deployment-id contradict each other.");
        }
        if (opts.clearWebhook && opts.webhookUrl !== undefined) {
          throw new Error("--clear-webhook and --webhook-url contradict each other.");
        }
        const base = await resolveBody(opts.body);
        // `null` is the route's word for "remove this target"; `undefined` leaves
        // it untouched. Set AFTER the delivery flags so a clear is never
        // overwritten by an absent target, nor the other way round.
        const delivery = deliveryFromFlags(opts);
        if (opts.clearSlack) delivery.slack = null;
        if (opts.clearWebhook) delivery.webhook = null;
        const body = mergeBodyWithFlags(base, {
          name: opts.name,
          cronExpression: opts.cronExpression,
          timezone: opts.timezone,
          format: opts.format,
          status: opts.status,
          ...delivery,
          query: reportQueryFromFlags(opts)
        });
        if (Object.keys(body).length === 0) {
          process.exitCode = refuse(
            "Nothing to update.",
            "Name at least one field — a flag such as --status or --cron-expression, or --body."
          );
          return;
        }
        const client = createClient(program.optsWithGlobals());
        const updated = await client.v1.analyticsReports.analyticsReportUpdate(
          id,
          asRequestBody<V1.AnalyticsReportUpdateBody>(body)
        );
        printRecord(updated, reportFields(updated));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });
  return update;
}
