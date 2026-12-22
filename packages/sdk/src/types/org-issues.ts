// ============================================================================
// Organization issues — the open operational issues affecting the organization
// ============================================================================

/**
 * One OPEN operational issue. Resolve the title and guidance from `code`; the operator
 * message and the raw provider payload are never returned.
 */
export interface OrgIssue {
  id: string;
  /** The registry key the title and guidance are resolved from. */
  code: string;
  category: string;
  /** The kind of entity the issue is about; `""` when it is about the organization as a whole. */
  entityType: string;
  /** That entity's id; `""` when it is about the organization as a whole. */
  entityId: string;
  /** How many times the issue has recurred while open. */
  count: number;
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface ListOrgIssuesParams {
  /** Narrow to issues about one kind of entity, e.g. `deployment`. */
  entityType?: string;
  /** Narrow to issues about one entity. */
  entityId?: string;
}

export interface ListOrgIssuesResponse {
  issues: OrgIssue[];
}
