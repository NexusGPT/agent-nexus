import type {
  CreateHtmlMessageTemplateBody,
  DeleteHtmlMessageTemplateResponse,
  FillHtmlMessageTemplateBody,
  FillHtmlMessageTemplateResponse,
  HtmlMessageTemplate,
  ListHtmlMessageTemplatesParams,
  ListHtmlMessageTemplatesResponse,
  RenderHtmlMessageTemplateBody,
  RenderHtmlMessageTemplateResponse,
  UpdateHtmlMessageTemplateBody
} from "../types/html-message-templates";
import { V1HtmlMessageTemplates } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * HTML message templates: org-owned HTML + Handlebars templates, filled by the
 * agent at runtime and rendered as rich messages in the embed deployment.
 *
 * Every read, `delete`, `render` and `fill` delegates to the generated
 * `client.v1.htmlMessageTemplates`. `create` and `update` stay hand-written: their bodies
 * take `inputSchema` as an opaque `Record<string, unknown>`, which the generated body's
 * `ParameterSetup` type refuses, so routing them through it would break every caller that
 * builds an input schema the type cannot see into.
 */
export class HtmlMessageTemplatesResource extends BaseResource {
  private readonly v1 = new V1HtmlMessageTemplates(this.http);

  /** List the organization's HTML message templates (summary view). */
  async list(params?: ListHtmlMessageTemplatesParams): Promise<ListHtmlMessageTemplatesResponse> {
    return this.v1.htmlMessageTemplateList(params);
  }

  /** Get a single template including its Handlebars source. */
  async get(templateId: string): Promise<HtmlMessageTemplate> {
    return this.v1.htmlMessageTemplateGet(templateId);
  }

  /** Create an HTML message template. */
  async create(body: CreateHtmlMessageTemplateBody): Promise<HtmlMessageTemplate> {
    return this.http.request<HtmlMessageTemplate>("POST", "/html-message-templates", { body });
  }

  /** Update an existing HTML message template. */
  async update(
    templateId: string,
    body: UpdateHtmlMessageTemplateBody
  ): Promise<HtmlMessageTemplate> {
    return this.http.request<HtmlMessageTemplate>(
      "PATCH",
      `/html-message-templates/${templateId}`,
      { body }
    );
  }

  /** Delete an HTML message template. */
  async delete(templateId: string): Promise<DeleteHtmlMessageTemplateResponse> {
    return this.v1.htmlMessageTemplateDelete(templateId);
  }

  /** Render the template with caller-provided data; returns sanitized HTML. */
  async render(
    templateId: string,
    body: RenderHtmlMessageTemplateBody = {}
  ): Promise<RenderHtmlMessageTemplateResponse> {
    return this.v1.htmlMessageTemplateRender(templateId, body);
  }

  /** Let the agent fill the template's input schema from context, then render. */
  async fill(
    templateId: string,
    body: FillHtmlMessageTemplateBody
  ): Promise<FillHtmlMessageTemplateResponse> {
    return this.v1.htmlMessageTemplateFill(templateId, body);
  }
}
