import { type Command, Option } from "commander";

import { type ContractEnum, enumInCompositeOption, enumOption } from "../../../../contract-binding";
import { parseIdList } from "../../../../util/ids";

/**
 * The flags `analytics report create` and `update` share, in ONE place.
 *
 * The query is the same structured query `analytics metrics` runs, so it is
 * spelled with the same flags: a person who has just tuned a `metrics` call
 * schedules it by swapping the verb. The enums are passed in rather than
 * imported, because create and update are two descriptors and each command must
 * bind against its own.
 */
export interface ReportEnums {
  readonly view: ContractEnum;
  readonly filterOp: ContractEnum;
  readonly granularity: ContractEnum;
  readonly period: ContractEnum;
  readonly order: ContractEnum;
  readonly format: ContractEnum;
}

/** Everything the shared flags put on `opts`. */
export interface ReportFlagValues {
  name?: string;
  cronExpression?: string;
  timezone?: string;
  format?: string;
  recipients?: string;
  slackDeploymentId?: string;
  slackChannelId?: string;
  webhookUrl?: string;
  webhookSecret?: string;
  view?: string;
  metric?: string[];
  groupBy?: string[];
  filter?: string[];
  granularity?: string;
  period?: string;
  orderBy?: string;
  order?: string;
  limit?: number;
}

/**
 * Add the schedule, delivery and query flags.
 *
 * `scheduleRequired` makes --name and --cron-expression mandatory, which is
 * create's contract; update takes every field as optional. Their names match
 * the body fields, so `--body` can satisfy either one.
 */
export function addReportFlags(
  command: Command,
  enums: ReportEnums,
  scheduleRequired: boolean
): Command {
  const name = new Option("--name <name>", "Report name");
  const cron = new Option(
    "--cron-expression <cron>",
    'When to run, as a cron expression ("0 9 * * 1")'
  );
  if (scheduleRequired) {
    name.makeOptionMandatory();
    cron.makeOptionMandatory();
  }
  return command
    .addOption(name)
    .addOption(cron)
    .option("--timezone <tz>", "IANA timezone the cron expression is read in (default UTC)")
    .addOption(enumOption("--format <format>", "File format sent (default CSV)", enums.format))
    .option("--recipients <emails>", 'Comma-separated email recipients ("" clears them)')
    .option("--slack-deployment-id <id>", "Slack deployment that posts the report")
    .option("--slack-channel-id <id>", "Slack channel id it posts to")
    .option("--webhook-url <url>", "Public https endpoint the report is POSTed to")
    .option("--webhook-secret <secret>", "Signing secret for the webhook")
    .addOption(enumOption("--view <view>", "Analytics view to query", enums.view))
    .option("-m, --metric <metric...>", 'metric(s): "count" or "<agg>:<column>" (default count)')
    .option("-g, --group-by <dimension...>", "dimension(s) to group by")
    .addOption(
      enumInCompositeOption(
        "-f, --filter <expr...>",
        'filter(s) as "field:op:value"',
        enums.filterOp,
        "op"
      )
    )
    .addOption(enumOption("--granularity <granularity>", "time bucket", enums.granularity))
    .addOption(enumOption("-p, --period <period>", "time period", enums.period))
    .option("--order-by <alias>", "metric alias, groupBy field, or 'bucket'")
    .addOption(enumOption("--order <order>", "sort direction", enums.order))
    .option("--limit <n>", "max rows", (v) => parseInt(v, 10));
}

/**
 * The delivery targets the flags name, each only when its flag was given.
 *
 * A half-named target throws rather than sending a partial object, because the
 * server's refusal would name a body field the person never typed.
 */
export function deliveryFromFlags(opts: ReportFlagValues): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (opts.recipients !== undefined) out.recipients = parseIdList(opts.recipients);
  const slackGiven = [opts.slackDeploymentId, opts.slackChannelId].filter((v) => v !== undefined);
  if (slackGiven.length === 1) {
    throw new Error("--slack-deployment-id and --slack-channel-id go together; pass both.");
  }
  if (slackGiven.length === 2) {
    out.slack = { deploymentId: opts.slackDeploymentId, channelId: opts.slackChannelId };
  }
  if (opts.webhookSecret !== undefined && opts.webhookUrl === undefined) {
    throw new Error("--webhook-secret needs --webhook-url.");
  }
  if (opts.webhookUrl !== undefined) {
    out.webhook = { url: opts.webhookUrl, secret: opts.webhookSecret };
  }
  return out;
}
