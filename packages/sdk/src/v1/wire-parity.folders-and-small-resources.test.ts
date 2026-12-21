import { describe, expect, it } from "vitest";

import { AccessCardsResource as AccessCardsResourceImpl } from "../resources/access-cards";
import { AgentCollectionsResource as AgentCollectionsResourceImpl } from "../resources/agent-collections";
import { ApiKeyConnectionsResource as ApiKeyConnectionsResourceImpl } from "../resources/api-key-connections";
import { AvatarsResource as AvatarsResourceImpl } from "../resources/avatars";
import { CredentialsResource as CredentialsResourceImpl } from "../resources/credentials";
import { CueTranscriptsResource as CueTranscriptsResourceImpl } from "../resources/cue-transcripts";
import { CustomModelsResource as CustomModelsResourceImpl } from "../resources/custom-models";
import { CustomersResource as CustomersResourceImpl } from "../resources/customers";
import { DeploymentFoldersResource as DeploymentFoldersResourceImpl } from "../resources/deployment-folders";
import { DocsResource as DocsResourceImpl } from "../resources/docs";
import { DocumentTemplateFoldersResource as DocumentTemplateFoldersResourceImpl } from "../resources/document-template-folders";
import { FoldersResource as FoldersResourceImpl } from "../resources/folders";
import { GoldenConversationsResource as GoldenConversationsResourceImpl } from "../resources/golden-conversations";
import { HtmlMessageTemplatesResource as HtmlMessageTemplatesResourceImpl } from "../resources/html-message-templates";
import { KnownIssuesResource as KnownIssuesResourceImpl } from "../resources/known-issues";
import { MeResource as MeResourceImpl } from "../resources/me";
import { ModelsResource as ModelsResourceImpl } from "../resources/models";
import { PromptEvalRunsResource as PromptEvalRunsResourceImpl } from "../resources/prompt-eval-runs";
import { ScoresResource as ScoresResourceImpl } from "../resources/scores";
import { SkillFoldersResource as SkillFoldersResourceImpl } from "../resources/skill-folders";
import { TicketsResource as TicketsResourceImpl } from "../resources/tickets";
import { TracingResource as TracingResourceImpl } from "../resources/tracing";
import { UserGroupsResource as UserGroupsResourceImpl } from "../resources/user-groups";
import { VersionsResource as VersionsResourceImpl } from "../resources/versions";
import { recordingHttp, sentAs } from "./recording-http.conformance";
import {
  V1AccessCards as V1AccessCardsImpl,
  V1AgentCollections as V1AgentCollectionsImpl,
  V1AgentFolders as V1AgentFoldersImpl,
  V1AgentVersions as V1AgentVersionsImpl,
  V1ApiKeyConnections as V1ApiKeyConnectionsImpl,
  V1Avatars as V1AvatarsImpl,
  V1Credentials as V1CredentialsImpl,
  V1CueTranscripts as V1CueTranscriptsImpl,
  V1Customers as V1CustomersImpl,
  V1CustomModels as V1CustomModelsImpl,
  V1DeploymentFolders as V1DeploymentFoldersImpl,
  V1Docs as V1DocsImpl,
  V1DocumentTemplateFolders as V1DocumentTemplateFoldersImpl,
  V1GoldenConversations as V1GoldenConversationsImpl,
  V1HtmlMessageTemplates as V1HtmlMessageTemplatesImpl,
  V1KnownIssues as V1KnownIssuesImpl,
  V1Me as V1MeImpl,
  V1Models as V1ModelsImpl,
  V1PromptEvalRuns as V1PromptEvalRunsImpl,
  V1Scores as V1ScoresImpl,
  V1SkillFolders as V1SkillFoldersImpl,
  V1Tickets as V1TicketsImpl,
  V1Tracing as V1TracingImpl,
  V1UserGroups as V1UserGroupsImpl
} from "./resources.generated";

// The wire half of the parity proof for folders, customers, access cards, user groups, scores, tickets, golden conversations, eval runs, models, templates, collections, transcripts, credentials, tracing: each hand-written method and the generated
// method it delegates to send the same request. The type half is
// `generated-matches-hand-written.test.ts`.
describe("the generated v1 client sends what the hand-written resources send — folders and small resources", () => {
  it("deploymentFolders: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new DeploymentFoldersResourceImpl(hand.http);
    const g = new V1DeploymentFoldersImpl(gen.http);

    await h.list();
    await g.deploymentFolderList();
    await h.create({ name: "n" });
    await g.deploymentFolderCreate({ name: "n" });
    await h.update("f-1", { name: "m" });
    await g.deploymentFolderUpdate("f-1", { name: "m" });
    await h.delete("f-1");
    await g.deploymentFolderDelete("f-1");
    await h.assign({ deploymentId: "d", folderId: null });
    await g.deploymentFolderAssign({ deploymentId: "d", folderId: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/deployment-folders", null),
      sentAs("POST", "/deployment-folders", '{"name":"n"}'),
      sentAs("PATCH", "/deployment-folders/f-1", '{"name":"m"}'),
      sentAs("DELETE", "/deployment-folders/f-1", null),
      sentAs("POST", "/deployment-folders/assign", '{"deploymentId":"d","folderId":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("skillFolders: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new SkillFoldersResourceImpl(hand.http);
    const g = new V1SkillFoldersImpl(gen.http);

    await h.list();
    await g.skillFolderList();
    await h.create({ name: "n" });
    await g.skillFolderCreate({ name: "n" });
    await h.update("f-1", { name: "m" });
    await g.skillFolderUpdate("f-1", { name: "m" });
    await h.delete("f-1");
    await g.skillFolderDelete("f-1");
    await h.assign({ skillId: "s", folderId: null });
    await g.skillFolderAssign({ skillId: "s", folderId: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/skill-folders", null),
      sentAs("POST", "/skill-folders", '{"name":"n"}'),
      sentAs("PATCH", "/skill-folders/f-1", '{"name":"m"}'),
      sentAs("DELETE", "/skill-folders/f-1", null),
      sentAs("POST", "/skill-folders/assign", '{"skillId":"s","folderId":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("documentTemplateFolders: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new DocumentTemplateFoldersResourceImpl(hand.http);
    const g = new V1DocumentTemplateFoldersImpl(gen.http);

    await h.list();
    await g.documentTemplateFolderList();
    await h.create({ name: "n" });
    await g.documentTemplateFolderCreate({ name: "n" });
    await h.update("f-1", { name: "m" });
    await g.documentTemplateFolderUpdate("f-1", { name: "m" });
    await h.delete("f-1");
    await g.documentTemplateFolderDelete("f-1");
    await h.assign({ templateId: "t", folderId: null });
    await g.documentTemplateFolderAssign({ templateId: "t", folderId: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/document-template-folders", null),
      sentAs("POST", "/document-template-folders", '{"name":"n"}'),
      sentAs("PATCH", "/document-template-folders/f-1", '{"name":"m"}'),
      sentAs("DELETE", "/document-template-folders/f-1", null),
      sentAs("POST", "/document-template-folders/assign", '{"templateId":"t","folderId":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("customModels: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new CustomModelsResourceImpl(hand.http);
    const g = new V1CustomModelsImpl(gen.http);
    const body = {
      displayName: "m",
      modelName: "x",
      baseUrl: "https://llm.invalid/v1",
      apiKey: "k"
    };

    await h.list();
    await g.customModelList();
    await h.get("cm-1");
    await g.customModelGet("cm-1");
    await h.create(body);
    await g.customModelCreate(body);
    await h.update("cm-1", { displayName: "n" });
    await g.customModelUpdate("cm-1", { displayName: "n" });
    await h.delete("cm-1");
    await g.customModelDelete("cm-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/custom-models", null),
      sentAs("GET", "/custom-models/cm-1", null),
      sentAs("POST", "/custom-models", JSON.stringify(body)),
      sentAs("PATCH", "/custom-models/cm-1", '{"displayName":"n"}'),
      sentAs("DELETE", "/custom-models/cm-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("customers: the paged list's query, the external-id lookup and the note", async () => {
    const hand = recordingHttp([{ id: "c" }], { page: 1, limit: 1, total: 1 });
    const gen = recordingHttp([{ id: "c" }], { page: 1, limit: 1, total: 1 });
    const h = new CustomersResourceImpl(hand.http);
    const g = new V1CustomersImpl(gen.http);
    const params = { search: "ada", page: 1, limit: 1, sortBy: "createdAt" as const };

    const handPage = await h.list(params);
    const genPage = await g.customerList(params);
    await h.getByExternalId("ext/1");
    await g.customerGetByExternalId("ext/1");
    await h.addNote("c-1", { content: "hi" });
    await g.customerAddNote("c-1", { content: "hi" });

    expect(hand.sent).toEqual([
      sentAs("GET", "/customers?search=ada&page=1&limit=1&sortBy=createdAt", null),
      sentAs("GET", "/customers/by-external-id/ext%2F1", null),
      sentAs("POST", "/customers/c-1/notes", '{"content":"hi"}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
    expect(genPage).toEqual(handPage);
  });

  it("folders: same verb, URL and body for every method", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new FoldersResourceImpl(hand.http);
    const g = new V1AgentFoldersImpl(gen.http);

    await h.list();
    await g.folderList();
    await h.create({ name: "n" });
    await g.folderCreate({ name: "n" });
    await h.update("f-1", { name: "m" });
    await g.folderUpdate("f-1", { name: "m" });
    await h.delete("f-1");
    await g.folderDelete("f-1");
    await h.assignAgent({ agentId: "a", folderId: null });
    await g.folderAssignAgent({ agentId: "a", folderId: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/folders", null),
      sentAs("POST", "/folders", '{"name":"n"}'),
      sentAs("PATCH", "/folders/f-1", '{"name":"m"}'),
      sentAs("DELETE", "/folders/f-1", null),
      sentAs("POST", "/folders/assign", '{"agentId":"a","folderId":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("accessCards: nested create, the CRUD, and the adapted available-actions query", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new AccessCardsResourceImpl(hand.http);
    const g = new V1AccessCardsImpl(gen.http);

    await h.listByCredential("cr-1");
    await g.accessCardListByCredential("cr-1");
    await h.create("cr-1", { name: "c", policies: {} });
    await g.accessCardCreate("cr-1", { name: "c", policies: {} });
    await h.get("ac-1");
    await g.accessCardGet("ac-1");
    await h.update("ac-1", { name: "d" });
    await g.accessCardUpdate("ac-1", { name: "d" });
    await h.delete("ac-1");
    await g.accessCardDelete("ac-1");
    await h.availableActions("cr-1");
    await g.accessCardAvailableActions({ credentialId: "cr-1" });

    expect(hand.sent).toEqual([
      sentAs("GET", "/credentials/cr-1/cards", null),
      sentAs("POST", "/credentials/cr-1/cards", '{"name":"c","policies":{}}'),
      sentAs("GET", "/access-cards/ac-1", null),
      sentAs("PATCH", "/access-cards/ac-1", '{"name":"d"}'),
      sentAs("DELETE", "/access-cards/ac-1", null),
      sentAs("GET", "/access-cards/available-actions?credentialId=cr-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("userGroups: a PUT update and the two membership writes", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new UserGroupsResourceImpl(hand.http);
    const g = new V1UserGroupsImpl(gen.http);

    await h.list();
    await g.userGroupsList();
    await h.create({ name: "g" });
    await g.userGroupsCreate({ name: "g" });
    await h.update("ug-1", { name: "h" });
    await g.userGroupsUpdate("ug-1", { name: "h" });
    await h.delete("ug-1");
    await g.userGroupsDelete("ug-1");
    await h.addMember("ug-1", { userId: "u" });
    await g.userGroupsAddMember("ug-1", { userId: "u" });
    await h.removeMember("ug-1", { userId: "u" });
    await g.userGroupsRemoveMember("ug-1", { userId: "u" });

    expect(hand.sent).toEqual([
      sentAs("GET", "/user-groups", null),
      sentAs("POST", "/user-groups", '{"name":"g"}'),
      sentAs("PUT", "/user-groups/ug-1", '{"name":"h"}'),
      sentAs("DELETE", "/user-groups/ug-1", null),
      sentAs("POST", "/user-groups/ug-1/members/add", '{"userId":"u"}'),
      sentAs("POST", "/user-groups/ug-1/members/remove", '{"userId":"u"}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("scores: the union write and the required-params read", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new ScoresResourceImpl(hand.http);
    const g = new V1ScoresImpl(gen.http);
    const body = {
      name: "q",
      scorableType: "CHAT" as const,
      scorableId: "c-1",
      valueType: "NUMERIC" as const,
      numericValue: 1
    };

    await h.record(body);
    await g.scoreRecord(body);
    await h.list({ scorableType: "CHAT", scorableId: "c-1" });
    await g.scoreList({ scorableType: "CHAT", scorableId: "c-1" });

    expect(hand.sent).toEqual([
      sentAs("POST", "/scores", JSON.stringify(body)),
      sentAs("GET", "/scores?scorableType=CHAT&scorableId=c-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("tickets: the paged list, CRUD, comments and the multipart attachment", async () => {
    const hand = recordingHttp([], { page: 1, limit: 1, total: 0 });
    const gen = recordingHttp([], { page: 1, limit: 1, total: 0 });
    const h = new TicketsResourceImpl(hand.http);
    const g = new V1TicketsImpl(gen.http);
    const file = new Blob(["x"], { type: "text/plain" });

    await h.list({ page: 1, limit: 1, status: "OPEN" });
    await g.ticketList({ page: 1, limit: 1, status: "OPEN" });
    await h.get("t-1");
    await g.ticketGet("t-1");
    await h.create({ title: "t" });
    await g.ticketCreate({ title: "t" });
    await h.update("t-1", { title: "u" });
    await g.ticketUpdate("t-1", { title: "u" });
    await h.addComment("t-1", { body: "b" });
    await g.ticketAddComment("t-1", { body: "b" });
    await h.listComments("t-1");
    await g.ticketListComments("t-1");
    await h.uploadAttachment("t-1", file, "a.txt");
    await g.ticketUploadAttachment("t-1", file, "a.txt");
    await h.listAttachments("t-1");
    await g.ticketListAttachments("t-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/tickets?page=1&limit=1&status=OPEN", null),
      sentAs("GET", "/tickets/t-1", null),
      sentAs("POST", "/tickets", '{"title":"t"}'),
      sentAs("PATCH", "/tickets/t-1", '{"title":"u"}'),
      sentAs("POST", "/tickets/t-1/comments", '{"body":"b"}'),
      sentAs("GET", "/tickets/t-1/comments", null),
      { ...sentAs("POST", "/tickets/t-1/attachments", null), formKeys: ["file"] },
      sentAs("GET", "/tickets/t-1/attachments", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("goldenConversations: CRUD and the index-addressed turn writes", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new GoldenConversationsResourceImpl(hand.http);
    const g = new V1GoldenConversationsImpl(gen.http);
    const create = { agentId: "a", deploymentId: "d", title: "t" };
    const base = "/prompt-eval/golden-conversations";

    await h.create(create);
    await g.goldenConversationCreate(create);
    await h.list({ agentId: "a" });
    await g.goldenConversationList({ agentId: "a" });
    await h.get("gc-1");
    await g.goldenConversationGet("gc-1");
    await h.delete("gc-1");
    await g.goldenConversationDelete("gc-1");
    await h.addUserTurn("gc-1", { text: "hi" });
    await g.goldenConversationAddUserTurn("gc-1", { text: "hi" });
    await h.generate("gc-1");
    await g.goldenConversationGenerate("gc-1");
    await h.accept("gc-1", { content: "c" });
    await g.goldenConversationAccept("gc-1", { content: "c" });
    await h.setTurnContent("gc-1", 2, { content: "c" });
    await g.goldenConversationSetTurnContent("gc-1", 2, { content: "c" });
    await h.setCheckpoint("gc-1", 2, { isCheckpoint: true });
    await g.goldenConversationSetCheckpoint("gc-1", 2, { isCheckpoint: true });
    await h.ready("gc-1");
    await g.goldenConversationReady("gc-1");

    expect(hand.sent.map((sent) => [sent.method, sent.url, sent.body])).toEqual(
      [
        ["POST", base, JSON.stringify(create)],
        ["GET", `${base}?agentId=a`, null],
        ["GET", `${base}/gc-1`, null],
        ["DELETE", `${base}/gc-1`, null],
        ["POST", `${base}/gc-1/turns/user`, '{"text":"hi"}'],
        ["POST", `${base}/gc-1/generate`, null],
        ["POST", `${base}/gc-1/accept`, '{"content":"c"}'],
        ["PUT", `${base}/gc-1/turns/2/content`, '{"content":"c"}'],
        ["PUT", `${base}/gc-1/turns/2/checkpoint`, '{"isCheckpoint":true}'],
        ["POST", `${base}/gc-1/ready`, null]
      ].map(([method, url, body]) => [method, `https://example.invalid/api/public/v1${url}`, body])
    );
    expect(gen.sent).toEqual(hand.sent);
  });

  it("promptEvalRuns: create, preview, the reads and the abort", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new PromptEvalRunsResourceImpl(hand.http);
    const g = new V1PromptEvalRunsImpl(gen.http);
    const body = { conversationIds: ["gc-1"], variants: ["v-1"] };

    await h.create(body);
    await g.promptEvalRunCreate(body);
    await h.preview(body);
    await g.promptEvalRunPreview(body);
    await h.list({ agentId: "a" });
    await g.promptEvalRunList({ agentId: "a" });
    await h.get("r-1");
    await g.promptEvalRunGet("r-1");
    await h.abort("r-1");
    await g.promptEvalRunAbort("r-1");
    await h.results("r-1");
    await g.promptEvalRunResults("r-1");
    await h.getCase("r-1", "c-1");
    await g.promptEvalRunCaseGet("r-1", "c-1");

    expect(hand.sent.map((sent) => [sent.method, sent.url, sent.body])).toEqual(
      [
        ["POST", "/prompt-eval/runs", JSON.stringify(body)],
        ["POST", "/prompt-eval/runs/preview", JSON.stringify(body)],
        ["GET", "/prompt-eval/runs?agentId=a", null],
        ["GET", "/prompt-eval/runs/r-1", null],
        ["POST", "/prompt-eval/runs/r-1/abort", null],
        ["GET", "/prompt-eval/runs/r-1/results", null],
        ["GET", "/prompt-eval/runs/r-1/cases/c-1", null]
      ].map(([method, url, b]) => [method, `https://example.invalid/api/public/v1${url}`, b])
    );
    expect(gen.sent).toEqual(hand.sent);
  });

  it("models, me and knownIssues: the reads, and the adapted route query", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});

    await new ModelsResourceImpl(hand.http).list();
    await new V1ModelsImpl(gen.http).modelList();
    await new MeResourceImpl(hand.http).get();
    await new V1MeImpl(gen.http).meGet();
    await new MeResourceImpl(hand.http).organizations();
    await new V1MeImpl(gen.http).meListOrganizations();
    await new KnownIssuesResourceImpl(hand.http).forRoute("POST /api/x");
    await new V1KnownIssuesImpl(gen.http).knownIssuesForRoute({ route: "POST /api/x" });

    expect(hand.sent).toEqual([
      sentAs("GET", "/models", null),
      sentAs("GET", "/me", null),
      sentAs("GET", "/me/organizations", null),
      sentAs("GET", "/known-issues?route=POST+%2Fapi%2Fx", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("htmlMessageTemplates: reads, delete, render and fill send the same requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new HtmlMessageTemplatesResourceImpl(hand.http);
    const g = new V1HtmlMessageTemplatesImpl(gen.http);

    await h.list({ search: "s", limit: 2 });
    await g.htmlMessageTemplateList({ search: "s", limit: 2 });
    await h.get("t-1");
    await g.htmlMessageTemplateGet("t-1");
    await h.delete("t-1");
    await g.htmlMessageTemplateDelete("t-1");
    await h.render("t-1", { data: { a: 1 } });
    await g.htmlMessageTemplateRender("t-1", { data: { a: 1 } });
    await h.fill("t-1", { context: "c" });
    await g.htmlMessageTemplateFill("t-1", { context: "c" });
    const field = { handler: "prompt" as const, type: "string" as const, prompt: "p" };
    const created = {
      name: "n",
      htmlContent: "<p/>",
      deploymentId: "d-1",
      inputSchema: { f: field }
    };
    await h.create(created);
    await g.htmlMessageTemplateCreate(created);
    await h.update("t-1", { inputSchema: null });
    await g.htmlMessageTemplateUpdate("t-1", { inputSchema: null });

    expect(hand.sent).toEqual([
      sentAs("GET", "/html-message-templates?search=s&limit=2", null),
      sentAs("GET", "/html-message-templates/t-1", null),
      sentAs("DELETE", "/html-message-templates/t-1", null),
      sentAs("POST", "/html-message-templates/t-1/render", '{"data":{"a":1}}'),
      sentAs("POST", "/html-message-templates/t-1/fill", '{"context":"c"}'),
      sentAs("POST", "/html-message-templates", JSON.stringify(created)),
      sentAs("PATCH", "/html-message-templates/t-1", '{"inputSchema":null}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("agentCollections, avatars, apiKeyConnections, docs: same requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const body = { collectionIds: ["c-1"] };
    const key = { service: "TELEGRAM" as const, credentials: { token: "t" } };

    await new AgentCollectionsResourceImpl(hand.http).list("a-1");
    await new V1AgentCollectionsImpl(gen.http).agentCollectionList("a-1");
    await new AgentCollectionsResourceImpl(hand.http).attach("a-1", body);
    await new V1AgentCollectionsImpl(gen.http).agentCollectionAttach("a-1", body);
    await new AgentCollectionsResourceImpl(hand.http).detach("a-1", body);
    await new V1AgentCollectionsImpl(gen.http).agentCollectionDetach("a-1", body);
    await new AvatarsResourceImpl(hand.http).listRunway();
    await new V1AvatarsImpl(gen.http).avatarRunwayList();
    await new ApiKeyConnectionsResourceImpl(hand.http).create(key);
    await new V1ApiKeyConnectionsImpl(gen.http).apiKeyConnectionCreate(key);
    await new DocsResourceImpl(hand.http).search({ query: "q", limit: 2 });
    await new V1DocsImpl(gen.http).docsSearch({ query: "q", limit: 2 });

    expect(hand.sent).toEqual([
      sentAs("GET", "/agents/a-1/collections", null),
      sentAs("POST", "/agents/a-1/collections", '{"collectionIds":["c-1"]}'),
      sentAs("DELETE", "/agents/a-1/collections", '{"collectionIds":["c-1"]}'),
      sentAs("GET", "/avatars/runway", null),
      sentAs("POST", "/api-key-connections", '{"service":"TELEGRAM","credentials":{"token":"t"}}'),
      sentAs("POST", "/docs/search", '{"query":"q","limit":2}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("cueTranscripts and versions: same requests", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const hc = new CueTranscriptsResourceImpl(hand.http);
    const gc = new V1CueTranscriptsImpl(gen.http);
    const hv = new VersionsResourceImpl(hand.http);
    const gv = new V1AgentVersionsImpl(gen.http);

    await hc.listConversations({ page: 2, limit: 1 });
    await gc.cueTranscriptsListConversations({ page: 2, limit: 1 });
    await hc.getTranscript("cv-1");
    await gc.cueTranscriptsGetTranscript("cv-1");
    await hv.list("a-1", { limit: 3 });
    await gv.versionList("a-1", { limit: 3 });
    await hv.get("a-1", "v-1");
    await gv.versionGet("a-1", "v-1");
    await hv.createCheckpoint("a-1", { name: "n" });
    await gv.versionCreateCheckpoint("a-1", { name: "n" });
    await hv.update("a-1", "v-1", { name: "m" });
    await gv.versionUpdate("a-1", "v-1", { name: "m" });
    await hv.delete("a-1", "v-1");
    await gv.versionDelete("a-1", "v-1");
    await hv.restore("a-1", "v-1");
    await gv.versionRestore("a-1", "v-1");
    await hv.publish("a-1", "v-1");
    await gv.versionPublish("a-1", "v-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/cue/conversations?page=2&limit=1", null),
      sentAs("GET", "/cue/conversations/cv-1/transcript", null),
      sentAs("GET", "/agents/a-1/versions?limit=3", null),
      sentAs("GET", "/agents/a-1/versions/v-1", null),
      sentAs("POST", "/agents/a-1/versions", '{"name":"n"}'),
      sentAs("PATCH", "/agents/a-1/versions/v-1", '{"name":"m"}'),
      sentAs("DELETE", "/agents/a-1/versions/v-1", null),
      sentAs("POST", "/agents/a-1/versions/v-1/restore", null),
      sentAs("POST", "/agents/a-1/versions/v-1/publish", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("credentials: same requests", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new CredentialsResourceImpl(hand.http);
    const g = new V1CredentialsImpl(gen.http);
    const connect = { authType: "oauth" as const, service: "slack" };

    await h.list({ search: "s", limit: 1 });
    await g.credentialList({ search: "s", limit: 1 });
    await h.connect(connect);
    await g.credentialConnect(connect);
    await h.connectStatus("hs-1");
    await g.credentialConnectStatus("hs-1");
    await h.get("cr-1");
    await g.credentialGet("cr-1");
    await h.update("cr-1", { name: "n" });
    await g.credentialUpdate("cr-1", { name: "n" });
    await h.delete("cr-1");
    await g.credentialDelete("cr-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/credentials?search=s&limit=1", null),
      sentAs("POST", "/credentials/connect", '{"authType":"oauth","service":"slack"}'),
      sentAs("GET", "/credentials/connect/hs-1", null),
      sentAs("GET", "/credentials/cr-1", null),
      sentAs("PATCH", "/credentials/cr-1", '{"name":"n"}'),
      sentAs("DELETE", "/credentials/cr-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("tracing: same requests, an array groupBy repeated on the query", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new TracingResourceImpl(hand.http);
    const g = new V1TracingImpl(gen.http);
    const groupBy: ("model" | "agent")[] = ["model", "agent"];

    await h.listTraces({ status: "FAILED", limit: 1 });
    await g.tracingListTraces({ status: "FAILED", limit: 1 });
    await h.getTrace("t-1");
    await g.tracingGetTrace("t-1");
    await h.deleteTrace("t-1");
    await g.tracingDeleteTrace("t-1");
    await h.listGenerations({ traceId: "t-1" });
    await g.tracingListGenerations({ traceId: "t-1" });
    await h.getGeneration("g-1");
    await g.tracingGetGeneration("g-1");
    await h.listModels();
    await g.tracingListModels();
    await h.getSummary({ startDate: "2026-01-01" });
    await g.tracingAnalyticsSummary({ startDate: "2026-01-01" });
    await h.getCostBreakdown({ groupBy });
    await g.tracingAnalyticsCostBreakdown({ groupBy });
    await h.getTimeline({ granularity: "day" });
    await g.tracingAnalyticsTimeline({ granularity: "day" });
    await h.exportTrace("t-1", { format: "csv" });
    await g.tracingExportTrace("t-1", { format: "csv" });
    await h.bulkExport({ limit: 5 });
    await g.tracingExportBulk({ limit: 5 });

    expect(hand.sent).toEqual([
      sentAs("GET", "/tracing/traces?status=FAILED&limit=1", null),
      sentAs("GET", "/tracing/traces/t-1", null),
      sentAs("DELETE", "/tracing/traces/t-1", null),
      sentAs("GET", "/tracing/generations?traceId=t-1", null),
      sentAs("GET", "/tracing/generations/g-1", null),
      sentAs("GET", "/tracing/models", null),
      sentAs("GET", "/tracing/analytics/summary?startDate=2026-01-01", null),
      sentAs("GET", "/tracing/analytics/cost-breakdown?groupBy=model&groupBy=agent", null),
      sentAs("GET", "/tracing/analytics/timeline?granularity=day", null),
      sentAs("POST", "/tracing/traces/t-1/export", '{"format":"csv"}'),
      sentAs("POST", "/tracing/export", '{"limit":5}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });
});
