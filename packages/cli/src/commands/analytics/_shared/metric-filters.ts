import type {
  ANALYTICS_QUERY_STRUCTURED__BODY_FILTERS_ITEM_OP,
  ANALYTICS_QUERY_STRUCTURED__BODY_GRANULARITY,
  ANALYTICS_QUERY_STRUCTURED__BODY_ORDER,
  ANALYTICS_QUERY_STRUCTURED__BODY_PERIOD,
  ANALYTICS_QUERY_STRUCTURED__BODY_VIEW
} from "../../analytics.contract.generated";

/** One of a generated contract enum's values — commander's `.choices()` has already refused the rest. */
type ContractValue<E extends { readonly contractValues: readonly string[] }> =
  E["contractValues"][number];

/** The comparison operators `-f field:op:value` accepts. */
type FilterOp = ContractValue<typeof ANALYTICS_QUERY_STRUCTURED__BODY_FILTERS_ITEM_OP>;

/** One parsed `-f` expression, in the shape the structured route takes. */
export interface MetricFilter {
  readonly field: string;
  readonly op: FilterOp;
  readonly value: string | string[];
}

/** The `<view>` positional — validated by `enumArgument` before the action runs. */
export type MetricsView = ContractValue<typeof ANALYTICS_QUERY_STRUCTURED__BODY_VIEW>;

/** Everything `analytics metrics` reads off its own flags. */
export interface MetricsOptions {
  metric?: string[];
  groupBy?: string[];
  filter?: string[];
  granularity?: ContractValue<typeof ANALYTICS_QUERY_STRUCTURED__BODY_GRANULARITY>;
  period?: ContractValue<typeof ANALYTICS_QUERY_STRUCTURED__BODY_PERIOD>;
  orderBy?: string;
  order?: ContractValue<typeof ANALYTICS_QUERY_STRUCTURED__BODY_ORDER>;
  limit?: number;
  showSql?: boolean;
}

/**
 * Split each `-f` expression on its FIRST TWO colons only.
 *
 * The value may itself contain colons — a timestamp, a URL — so the split is
 * positional rather than a `split(":")`, which would truncate every such value
 * at its first one. `in` is the one operator whose value is a LIST, and it is
 * comma-separated.
 *
 * Throws on a malformed expression: `handleError` in the action turns that into
 * the refusal document with the right exit code, so a bad `-f` never reaches
 * the server.
 */
export function parseMetricFilters(raw: readonly string[] | undefined): MetricFilter[] {
  return (raw ?? []).map((expression) => {
    const idx1 = expression.indexOf(":");
    const idx2 = expression.indexOf(":", idx1 + 1);
    if (idx1 === -1 || idx2 === -1) {
      throw new Error(`Invalid filter "${expression}". Use "field:op:value".`);
    }
    const op = expression.slice(idx1 + 1, idx2);
    const rawValue = expression.slice(idx2 + 1);
    return {
      field: expression.slice(0, idx1),
      op,
      value: op === "in" ? rawValue.split(",") : rawValue
    } as MetricFilter;
  });
}
