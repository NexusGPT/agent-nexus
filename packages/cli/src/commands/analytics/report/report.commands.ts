import type { Command } from "commander";

import { bindCommand } from "../../../contract-binding";
import {
  ANALYTICS_REPORT_CREATE_CONTRACT,
  ANALYTICS_REPORT_GET_CONTRACT,
  ANALYTICS_REPORT_LIST_CONTRACT,
  ANALYTICS_REPORT_LIST_RUNS_CONTRACT,
  ANALYTICS_REPORT_LIST_SLACK_CHANNELS_CONTRACT,
  ANALYTICS_REPORT_UPDATE_CONTRACT
} from "../../analytics.contract.generated";
import { registerAnalyticsReportCreateCommand } from "./create.command";
import { registerAnalyticsReportDeleteCommand } from "./delete.command";
import { registerAnalyticsReportGetCommand } from "./get.command";
import { registerAnalyticsReportListCommand } from "./list.command";
import { registerAnalyticsReportRunCommand } from "./run.command";
import { registerAnalyticsReportRunsCommand } from "./runs.command";
import { registerAnalyticsReportSlackChannelsCommand } from "./slack-channels.command";
import { registerAnalyticsReportUpdateCommand } from "./update.command";

/** `nexus analytics report …` — scheduled reports over the same views as `metrics`. */
export function registerAnalyticsReportCommands(analytics: Command, program: Command): void {
  const report = analytics
    .command("report")
    .description("Schedule analytics reports and deliver them by email, Slack or webhook");

  report.addHelpText(
    "after",
    `
A REPORT IS A SAVED "analytics metrics" QUERY ON A CRON SCHEDULE. Each run
executes the query and sends the result as a file to every delivery target:
email recipients, one Slack channel, one webhook.

  create   schedule one              update   change only the fields you name
  list     every schedule            get      one schedule, delivery and last run
  run      deliver one now           runs     past runs, row counts and errors
  delete   remove one (asks first)   slack-channels   channels Slack can deliver to

PAUSE RATHER THAN DELETE when a report should stop for a while:
"analytics report update <id> --status PAUSED" keeps it and its run history.`
  );

  const list = registerAnalyticsReportListCommand(report, program);
  const get = registerAnalyticsReportGetCommand(report, program);
  const create = registerAnalyticsReportCreateCommand(report, program);
  const update = registerAnalyticsReportUpdateCommand(report, program);
  registerAnalyticsReportRunCommand(report, program);
  const runs = registerAnalyticsReportRunsCommand(report, program);
  registerAnalyticsReportDeleteCommand(report, program);
  const slackChannels = registerAnalyticsReportSlackChannelsCommand(report, program);

  // Bound LAST, after every option exists — see `bindCommand`. The three reads
  // (and `slack-channels`) are bound so their `GET` is provable: `list` is then the producer the id-thread
  // sweep calls to get a report id, and `get` and `runs` take that id.
  // `run` and `delete` are writes with no enum to check, and binding them would
  // only move them from one excluded reason to another.
  bindCommand(list, ANALYTICS_REPORT_LIST_CONTRACT);
  bindCommand(get, ANALYTICS_REPORT_GET_CONTRACT);
  bindCommand(runs, ANALYTICS_REPORT_LIST_RUNS_CONTRACT);
  bindCommand(slackChannels, ANALYTICS_REPORT_LIST_SLACK_CHANNELS_CONTRACT);
  bindCommand(create, ANALYTICS_REPORT_CREATE_CONTRACT);
  bindCommand(update, ANALYTICS_REPORT_UPDATE_CONTRACT);
}
