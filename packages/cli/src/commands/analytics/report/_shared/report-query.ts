import { parseMetricFilters } from "../../_shared/metric-filters";
import type { ReportFlagValues } from "./report-flags";

/**
 * The structured query the flags describe, or `undefined` when `--view` is absent.
 *
 * `--view` is the switch, because the route replaces a report's query WHOLE —
 * there is no partial query update — and a query cannot exist without a view.
 * So a `--metric` with no `--view` is refused here rather than silently dropped:
 * dropped, an update would answer 200 having changed nothing the person asked
 * to change.
 */
export function reportQueryFromFlags(opts: ReportFlagValues): Record<string, unknown> | undefined {
  if (opts.view === undefined) {
    const stray = queryOnlyFlagsGiven(opts);
    if (stray.length > 0) {
      throw new Error(
        `${stray.join(", ")} describe the report's query and need --view: the query is ` +
          "always sent whole. Add --view, or put the whole query in --body."
      );
    }
    return undefined;
  }
  return {
    view: opts.view,
    metrics: opts.metric ?? ["count"],
    groupBy: opts.groupBy,
    filters: opts.filter === undefined ? undefined : parseMetricFilters(opts.filter),
    granularity: opts.granularity,
    period: opts.period,
    orderBy: opts.orderBy,
    order: opts.order,
    limit: opts.limit
  };
}

/** Which query flags were given — the ones that mean nothing without `--view`. */
function queryOnlyFlagsGiven(opts: ReportFlagValues): string[] {
  const named: [string, unknown][] = [
    ["--metric", opts.metric],
    ["--group-by", opts.groupBy],
    ["--filter", opts.filter],
    ["--granularity", opts.granularity],
    ["--period", opts.period],
    ["--order-by", opts.orderBy],
    ["--order", opts.order],
    ["--limit", opts.limit]
  ];
  return named.filter(([, value]) => value !== undefined).map(([flag]) => flag);
}
