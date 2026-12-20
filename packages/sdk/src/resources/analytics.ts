import type {
  AnalyticsOverview,
  AnalyticsOverviewParams,
  FeedbackEntry,
  ListFeedbackParams
} from "../types/analytics";
import type { PageResponse } from "../types/common";
import { V1Analytics } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/** Result of an ad-hoc analytics query. `error` is set for query-level failures. */
export interface AnalyticsQueryResult {
  rows: Array<Record<string, unknown>>;
  rowCount: number;
  fields: Array<{ name: string }>;
  executionTimeMs: number;
  truncated: boolean;
  error?: string;
}

/** A single filter in a structured analytics query. */
export interface AnalyticsStructuredFilter {
  field: string;
  op: "eq" | "neq" | "in" | "gt" | "gte" | "lt" | "lte";
  value: string | number | boolean | Array<string | number>;
}

/** Body for a structured (non-SQL) analytics query. */
export interface AnalyticsStructuredQuery {
  /** Curated view to query. */
  view:
    | "generations"
    | "traces"
    | "conversations"
    | "messages"
    | "executions"
    | "node_runs"
    | "scores"
    | "score_events";
  /** Each metric is `count` or `<agg>:<column>` (agg = sum|avg|min|max). */
  metrics: string[];
  groupBy?: string[];
  filters?: AnalyticsStructuredFilter[];
  granularity?: "hour" | "day" | "week" | "month";
  period?:
    | "last_24_hours"
    | "last_7_days"
    | "last_30_days"
    | "last_90_days"
    | "last_12_months"
    | "all_time";
  limit?: number;
  orderBy?: string;
  order?: "asc" | "desc";
}

/** Result of a structured query — the rows plus the SQL it compiled to. */
export interface AnalyticsStructuredQueryResult extends AnalyticsQueryResult {
  generatedSql: string;
}

export class AnalyticsResource extends BaseResource {
  // `exportCsv` stays hand-written: it returns the CSV text, where the generated method
  // hands back the raw `Response`.
  private readonly v1 = new V1Analytics(this.http);

  /** Headline conversation, message, user and cost metrics for a time window. */
  async getOverview(params?: AnalyticsOverviewParams): Promise<AnalyticsOverview> {
    return this.v1.analyticsOverview(params);
  }

  async exportCsv(params?: AnalyticsOverviewParams): Promise<string> {
    return this.http.requestRaw("GET", "/analytics/export", {
      query: params as Record<string, string | undefined>
    });
  }

  /**
   * List end-user feedback on agent messages.
   *
   * Reads through `requestPage` so `meta.hasMore` is always populated — the
   * hand-rolled `requestWithMeta` call this replaced passed the server's meta
   * straight through, unnormalized.
   */
  async listFeedback(params?: ListFeedbackParams): Promise<PageResponse<FeedbackEntry>> {
    return this.v1.analyticsFeedback(params);
  }

  /** Run a single read-only SQL query over the curated, org-scoped analytics views. */
  async query(params: { query: string }): Promise<AnalyticsQueryResult> {
    return this.v1.analyticsQuery(params);
  }

  /**
   * Run a structured (non-SQL) query over the curated views — pick a view,
   * metrics, groupBy, filters, period and granularity. Returns the rows plus the
   * `generatedSql` the request compiled to.
   */
  async queryStructured(body: AnalyticsStructuredQuery): Promise<AnalyticsStructuredQueryResult> {
    return this.v1.analyticsQueryStructured(body);
  }
}
