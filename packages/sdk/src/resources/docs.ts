import { V1Docs } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

export interface SearchDocsParams {
  query: string;
  limit?: number;
  section?: string;
}

export interface SearchDocsResult {
  title: string;
  snippet: string;
  url: string;
  section: string;
  score: number;
}

export interface SearchDocsResponse {
  results: SearchDocsResult[];
}

export class DocsResource extends BaseResource {
  private readonly v1 = new V1Docs(this.http);

  async search(params: SearchDocsParams): Promise<SearchDocsResponse> {
    return this.v1.docsSearch(params);
  }
}
