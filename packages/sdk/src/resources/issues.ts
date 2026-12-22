import type { ListOrgIssuesParams, ListOrgIssuesResponse } from "../types/org-issues";
import { V1Issues } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * The open operational issues affecting the organization — a provider rejecting a
 * deployment's credentials, a channel webhook failing. Needs the `issues:read` scope.
 */
export class IssuesResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1Issues(this.http);

  /** The organization's open issues, optionally narrowed to one entity. */
  async list(params?: ListOrgIssuesParams): Promise<ListOrgIssuesResponse> {
    return this.v1.issueList(params);
  }
}
