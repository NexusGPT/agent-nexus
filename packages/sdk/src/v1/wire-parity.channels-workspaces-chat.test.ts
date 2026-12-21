import { describe, expect, it } from "vitest";

import { HttpClient } from "../http-client";
import { AnalyticsResource as AnalyticsResourceImpl } from "../resources/analytics";
import { AssetsResource as AssetsResourceImpl } from "../resources/assets";
import { ChannelsResource as ChannelsResourceImpl } from "../resources/channels";
import { ChatResource } from "../resources/chat";
import { CloudImportsResource as CloudImportsResourceImpl } from "../resources/cloud-imports";
import { ConversationsResource as ConversationsResourceImpl } from "../resources/conversations";
import { CueTranscriptsResource as CueTranscriptsResourceImpl } from "../resources/cue-transcripts";
import { EmulatorResource as EmulatorResourceImpl } from "../resources/emulator";
import { PhoneNumbersResource as PhoneNumbersResourceImpl } from "../resources/phone-numbers";
import { PromptVariantsResource as PromptVariantsResourceImpl } from "../resources/prompt-variants";
import { ToolDiscoveryResource as ToolDiscoveryResourceImpl } from "../resources/tool-discovery";
import { WorkspacesResource as WorkspacesResourceImpl } from "../resources/workspaces";
import { probe, recordingHttp, type Sent, sentAs } from "./recording-http.conformance";
import {
  V1Analytics as V1AnalyticsImpl,
  V1Api,
  V1Assets as V1AssetsImpl,
  V1Calls as V1CallsImpl,
  V1Channels as V1ChannelsImpl,
  V1CloudImports as V1CloudImportsImpl,
  V1Conversations as V1ConversationsImpl,
  V1CueTranscripts as V1CueTranscriptsImpl,
  V1Deployments as V1DeploymentsImpl,
  V1Emulator as V1EmulatorImpl,
  V1PhoneNumbers as V1PhoneNumbersImpl,
  V1PromptVariants as V1PromptVariantsImpl,
  V1ToolDiscovery as V1ToolDiscoveryImpl,
  V1Workspaces as V1WorkspacesImpl
} from "./resources.generated";

// The wire half of the parity proof for channels, prompt variants, tool discovery, emulator, workspaces, exports, cloud imports, conversations, chat, phone numbers, assets: each hand-written method and the generated
// method it delegates to send the same request. The type half is
// `generated-matches-hand-written.test.ts`.
describe("the generated v1 client sends what the hand-written resources send — channels workspaces chat", () => {
  it("channels: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new ChannelsResourceImpl(hand.http);
    const g = new V1ChannelsImpl(gen.http);

    await h.listConnections();
    await g.channelConnectionList();
    await h.getConnection("connectionId-1");
    await g.channelConnectionGet("connectionId-1");
    await h.searchAvailablePhoneNumbers(probe());
    await g.channelPhoneNumberSearchAvailable(probe());
    await h.buyPhoneNumber(probe());
    await g.channelPhoneNumberBuy(probe());
    await h.listPhoneNumbers(probe());
    await g.channelPhoneNumberList(probe());
    await h.getPhoneNumber("phoneNumberId-1");
    await g.channelPhoneNumberGet("phoneNumberId-1");
    await h.listWhatsAppSenders();
    await g.channelWhatsappSenderList();
    await h.createWhatsAppSender(probe());
    await g.channelWhatsappSenderCreate(probe());
    await h.getWhatsAppSender("senderId-1");
    await g.channelWhatsappSenderGet("senderId-1");
    await h.listWhatsAppTemplates(probe());
    await g.channelWhatsappTemplateList(probe());
    await h.getWhatsAppTemplate("templateId-1");
    await g.channelWhatsappTemplateGet("templateId-1");
    await h.deleteWhatsAppTemplate("templateId-1");
    await g.channelWhatsappTemplateDelete("templateId-1");
    await h.listTemplateApprovals(probe());
    await g.channelWhatsappTemplateApprovalList(probe());
    await h.submitTemplateApproval(probe());
    await g.channelWhatsappTemplateApprovalSubmit(probe());
    await h.testSendWhatsAppTemplate("templateId-1", probe());
    await g.channelWhatsappTemplateTestSend("templateId-1", probe());
    await h.getTestSendStatus("messageSid-1", probe());
    await g.channelWhatsappTemplateTestSendStatus("messageSid-1", probe());
    await h.createWhatsAppTemplate(probe());
    await g.channelWhatsappTemplateCreate(probe());

    await h.getSetupStatus("WHATSAPP");
    await g.channelSetupGet({ type: "WHATSAPP" });
    await h.autoProvision(probe());
    await g.channelSetupAutoProvision(probe());

    expect(hand.sent).toEqual([
      sentAs("GET", "/channels/connections", null),
      sentAs("GET", "/channels/connections/connectionId-1", null),
      sentAs("GET", "/channels/phone-numbers/available?probe=1", null),
      sentAs("POST", "/channels/phone-numbers/buy", '{"probe":1}'),
      sentAs("GET", "/channels/phone-numbers?probe=1", null),
      sentAs("GET", "/channels/phone-numbers/phoneNumberId-1", null),
      sentAs("GET", "/channels/whatsapp-senders", null),
      sentAs("POST", "/channels/whatsapp-senders", '{"probe":1}'),
      sentAs("GET", "/channels/whatsapp-senders/senderId-1", null),
      sentAs("GET", "/channels/whatsapp-templates?probe=1", null),
      sentAs("GET", "/channels/whatsapp-templates/templateId-1", null),
      sentAs("DELETE", "/channels/whatsapp-templates/templateId-1", null),
      sentAs("GET", "/channels/whatsapp-templates/approvals?probe=1", null),
      sentAs("POST", "/channels/whatsapp-templates/approvals", '{"probe":1}'),
      sentAs("POST", "/channels/whatsapp-templates/templateId-1/test-send", '{"probe":1}'),
      sentAs("GET", "/channels/whatsapp-templates/test-send/messageSid-1/status?probe=1", null),
      sentAs("POST", "/channels/whatsapp-templates", '{"probe":1}'),
      sentAs("GET", "/channels/setup?type=WHATSAPP", null),
      sentAs("POST", "/channels/setup", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("promptVariants: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new PromptVariantsResourceImpl(hand.http);
    const g = new V1PromptVariantsImpl(gen.http);

    await h.create("agentId-1", probe());
    await g.promptVariantCreate("agentId-1", probe());
    await h.rename("agentId-1", "variantRef-1", probe());
    await g.promptVariantRename("agentId-1", "variantRef-1", probe());
    await h.archive("agentId-1", "variantRef-1");
    await g.promptVariantArchive("agentId-1", "variantRef-1");
    await h.fork("agentId-1", "variantRef-1", probe());
    await g.promptVariantFork("agentId-1", "variantRef-1", probe());
    await h.listVersions("agentId-1", "variantRef-1");
    await g.promptVariantVersionList("agentId-1", "variantRef-1");
    await h.graph("agentId-1");
    await g.promptGraph("agentId-1");
    await h.compare("agentId-1", probe());
    await g.promptCompare("agentId-1", probe());
    await h.saveVersion("agentId-1", "variantRef-1", probe());
    await g.promptVariantSaveVersion("agentId-1", "variantRef-1", probe());

    await h.list("agentId-1", { includeArchived: true });
    await g.promptVariantList("agentId-1", { includeArchived: true });
    await h.list("agentId-1");
    await g.promptVariantList("agentId-1");

    expect(hand.sent).toEqual([
      sentAs("POST", "/agents/agentId-1/prompt-variants", '{"probe":1}'),
      sentAs("PATCH", "/agents/agentId-1/prompt-variants/variantRef-1", '{"probe":1}'),
      sentAs("DELETE", "/agents/agentId-1/prompt-variants/variantRef-1", null),
      sentAs("POST", "/agents/agentId-1/prompt-variants/variantRef-1/fork", '{"probe":1}'),
      sentAs("GET", "/agents/agentId-1/prompt-variants/variantRef-1/versions", null),
      sentAs("GET", "/agents/agentId-1/prompt-graph", null),
      sentAs("GET", "/agents/agentId-1/prompt-compare?probe=1", null),
      sentAs("POST", "/agents/agentId-1/prompt-variants/variantRef-1/versions", '{"probe":1}'),
      sentAs("GET", "/agents/agentId-1/prompt-variants?includeArchived=true", null),
      sentAs("GET", "/agents/agentId-1/prompt-variants", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("toolDiscovery: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new ToolDiscoveryResourceImpl(hand.http);
    const g = new V1ToolDiscoveryImpl(gen.http);

    await h.get("toolId-1", probe());
    await g.toolDiscoveryGet("toolId-1", probe());
    await h.credentials("toolId-1");
    await g.toolDiscoveryCredentials("toolId-1");
    await h.resolveOptions("toolId-1", probe());
    await g.toolDiscoveryResolveOptions("toolId-1", probe());
    await h.skills(probe());
    await g.toolDiscoverySkills(probe());
    await h.test("agentId-1", "toolConfigId-1", probe());
    await g.toolDiscoveryTest("agentId-1", "toolConfigId-1", probe());
    await h.execute("toolId-1", probe());
    await g.toolDiscoveryExecute("toolId-1", probe());

    await h.search(probe());
    await g.toolDiscoverySearch(probe());

    expect(hand.sent).toEqual([
      sentAs("GET", "/tools/toolId-1?probe=1", null),
      sentAs("GET", "/tools/toolId-1/credentials", null),
      sentAs("POST", "/tools/toolId-1/resolve-options", '{"probe":1}'),
      sentAs("GET", "/tools/skills?probe=1", null),
      sentAs("POST", "/agents/agentId-1/tools/toolConfigId-1/test", '{"probe":1}'),
      sentAs("POST", "/tools/toolId-1/execute", '{"probe":1}'),
      sentAs("GET", "/tools/search?probe=1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("emulator: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new EmulatorResourceImpl(hand.http);
    const g = new V1EmulatorImpl(gen.http);

    await h.createSession("deploymentId-1", probe());
    await g.emulatorCreateSession("deploymentId-1", probe());
    await h.listSessions("deploymentId-1");
    await g.emulatorListSessions("deploymentId-1");
    await h.getSession("deploymentId-1", "sessionId-1");
    await g.emulatorGetSession("deploymentId-1", "sessionId-1");
    await h.sendMessage("deploymentId-1", "sessionId-1", probe());
    await g.emulatorSendMessage("deploymentId-1", "sessionId-1", probe());
    await h.saveScenario(probe());
    await g.emulatorSaveScenario(probe());
    await h.listScenarios(probe());
    await g.emulatorListScenarios(probe());
    await h.getScenario("scenarioId-1");
    await g.emulatorGetScenario("scenarioId-1");
    await h.replayScenario("scenarioId-1", probe());
    await g.emulatorReplayScenario("scenarioId-1", probe());

    // A 204 route resolves to `undefined`, never to the body the transport hands back.
    expect(await h.deleteSession("deploymentId-1", "sessionId-1")).toBeUndefined();
    expect(await g.emulatorDeleteSession("deploymentId-1", "sessionId-1")).toBeUndefined();
    expect(await h.deleteScenario("scenarioId-1")).toBeUndefined();
    expect(await g.emulatorDeleteScenario("scenarioId-1")).toBeUndefined();

    expect(hand.sent).toEqual([
      sentAs("POST", "/emulator/deploymentId-1/sessions", '{"probe":1}'),
      sentAs("GET", "/emulator/deploymentId-1/sessions", null),
      sentAs("GET", "/emulator/deploymentId-1/sessions/sessionId-1", null),
      sentAs("POST", "/emulator/deploymentId-1/sessions/sessionId-1/messages", '{"probe":1}'),
      sentAs("POST", "/emulator/scenarios", '{"probe":1}'),
      sentAs("GET", "/emulator/scenarios?probe=1", null),
      sentAs("GET", "/emulator/scenarios/scenarioId-1", null),
      sentAs("POST", "/emulator/scenarios/scenarioId-1/replay", '{"probe":1}'),
      sentAs("DELETE", "/emulator/deploymentId-1/sessions/sessionId-1", null),
      sentAs("DELETE", "/emulator/scenarios/scenarioId-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("workspaces: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new WorkspacesResourceImpl(hand.http);
    const g = new V1WorkspacesImpl(gen.http);

    await h.create(probe());
    await g.workspaceCreate(probe());
    await h.rename("slug-1", probe());
    await g.workspaceRename("slug-1", probe());
    await h.delete("slug-1");
    await g.workspaceDelete("slug-1");
    await h.restore("slug-1", probe());
    await g.workspaceRestore("slug-1", probe());
    await h.revert("slug-1", probe());
    await g.workspaceRevert("slug-1", probe());
    await h.listFiles("slug-1", probe());
    await g.workspaceListFolder("slug-1", probe());
    await h.search("slug-1", probe());
    await g.workspaceSearch("slug-1", probe());

    await h.list({ folderStats: true });
    await g.workspaceList({ include: "folder-stats" });
    await h.list();
    await g.workspaceList();
    await h.getFileUrl("slug-1", "docs/a.md", { workspaceId: "ws-1" });
    await g.workspaceGetFile("slug-1", { path: "docs/a.md", workspaceId: "ws-1" });
    await h.history("slug-1", "docs/a.md");
    await g.workspaceFileHistory("slug-1", { path: "docs/a.md" });
    await h.mintMountCredentials("slug-1");
    await g.workspaceMintMountCredentials("slug-1", {});
    await h.mintMountCredentials("slug-1", { access: "read" });
    await g.workspaceMintMountCredentials("slug-1", { access: "read" });

    expect(hand.sent).toEqual([
      sentAs("POST", "/workspaces", '{"probe":1}'),
      sentAs("PATCH", "/workspaces/slug-1", '{"probe":1}'),
      sentAs("DELETE", "/workspaces/slug-1", null),
      sentAs("POST", "/workspaces/slug-1/restore", '{"probe":1}'),
      sentAs("POST", "/workspaces/slug-1/revert", '{"probe":1}'),
      sentAs("GET", "/workspaces/slug-1/files?probe=1", null),
      sentAs("GET", "/workspaces/slug-1/search?probe=1", null),
      sentAs("GET", "/workspaces?include=folder-stats", null),
      sentAs("GET", "/workspaces", null),
      sentAs("GET", "/workspaces/slug-1/file?path=docs%2Fa.md&workspaceId=ws-1", null),
      sentAs("GET", "/workspaces/slug-1/history?path=docs%2Fa.md", null),
      sentAs("POST", "/workspaces/slug-1/mount-credentials", "{}"),
      sentAs("POST", "/workspaces/slug-1/mount-credentials", '{"access":"read"}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("workspaces.uploadBatch sends each file under `files` and their paths as one JSON field", async () => {
    const forms: FormData[] = [];
    const fetchImpl: typeof globalThis.fetch = async (_input, init) => {
      if (init?.body instanceof FormData) forms.push(init.body);
      return new Response(JSON.stringify({ success: true, data: { results: [] } }), {
        status: 200,
        headers: { "content-type": "application/json" }
      });
    };
    const http = new HttpClient({
      baseUrl: "https://example.invalid",
      apiKey: "k",
      fetch: fetchImpl,
      maxRetries: 0
    });
    const docs = new WorkspacesResourceImpl(http);
    const entries = [
      { path: "a/one.txt", file: new Blob(["1"]), fileName: "one.txt" },
      { path: "b/two.txt", file: new Blob(["2"]), fileName: "two.txt" }
    ];

    await docs.uploadBatch("slug-1", entries, { noClobber: true, workspaceId: "ws-1" });
    await docs.uploadBatch("slug-1", entries, { noClobber: false });

    const [clobberSafe, plain] = forms;
    expect(clobberSafe?.getAll("files")).toHaveLength(2);
    expect(clobberSafe?.get("paths")).toBe('["a/one.txt","b/two.txt"]');
    expect(clobberSafe?.get("noClobber")).toBe("true");
    expect(clobberSafe?.get("workspaceId")).toBe("ws-1");
    // `noClobber: false` and an absent `workspaceId` send no field at all.
    expect(plain?.has("noClobber")).toBe(false);
    expect(plain?.has("workspaceId")).toBe(false);
    expect(plain?.get("paths")).toBe('["a/one.txt","b/two.txt"]');
  });

  // The exports return the body's text, the folder archive the raw `Response`, and the two
  // writes send `{}` when called with no body — each is pinned to the generated call it makes.
  it("exports, the folder archive, createConnection and promote send the generated requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});

    const csv = await new AnalyticsResourceImpl(hand.http).exportCsv({ timePeriod: "last_7_days" });
    await new V1AnalyticsImpl(gen.http).analyticsExport({ timePeriod: "last_7_days" });
    const ndjson = await new CueTranscriptsResourceImpl(hand.http).export({
      format: "json",
      limit: 2
    });
    await new V1CueTranscriptsImpl(gen.http).cueTranscriptsExport({ format: "json", limit: 2 });
    await new WorkspacesResourceImpl(hand.http).downloadFolderArchive("slug-1", { path: "docs" });
    await new V1WorkspacesImpl(gen.http).workspaceFolderArchive("slug-1", { path: "docs" });
    await new WorkspacesResourceImpl(hand.http).downloadFolderArchive("slug-1");
    await new V1WorkspacesImpl(gen.http).workspaceFolderArchive("slug-1");
    const hc = new ChannelsResourceImpl(hand.http);
    const gc = new V1ChannelsImpl(gen.http);
    await hc.createConnection();
    await gc.channelConnectionCreate({});
    await hc.createConnection({ region: "ie1" });
    await gc.channelConnectionCreate({ region: "ie1" });
    const hp = new PromptVariantsResourceImpl(hand.http);
    const gp = new V1PromptVariantsImpl(gen.http);
    await hp.promote("agentId-1", "variantRef-1");
    await gp.promptVariantPromote("agentId-1", "variantRef-1", {});
    await hp.promote("agentId-1", "variantRef-1", { publish: true });
    await gp.promptVariantPromote("agentId-1", "variantRef-1", { publish: true });

    // The exports hand back the body as text, untouched.
    expect(csv).toBe('{"success":true,"data":{}}');
    expect(ndjson).toBe(csv);
    expect(hand.sent).toEqual([
      sentAs("GET", "/analytics/export?timePeriod=last_7_days", null),
      sentAs("GET", "/cue/transcripts/export?format=json&limit=2", null),
      sentAs("GET", "/workspaces/slug-1/folder-archive?path=docs", null),
      sentAs("GET", "/workspaces/slug-1/folder-archive", null),
      sentAs("POST", "/channels/connections", "{}"),
      sentAs("POST", "/channels/connections", '{"region":"ie1"}'),
      sentAs("POST", "/agents/agentId-1/prompt-variants/variantRef-1/promote", "{}"),
      sentAs("POST", "/agents/agentId-1/prompt-variants/variantRef-1/promote", '{"publish":true}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("cloudImports: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new CloudImportsResourceImpl(hand.http);
    const g = new V1CloudImportsImpl(gen.http);

    await h.browse("google-drive", probe());
    await g.cloudImportBrowse("google-drive", probe());
    await h.search("google-drive", probe());
    await g.cloudImportSearch("google-drive", probe());
    await h.import("google-drive", probe());
    await g.cloudImportItems("google-drive", probe());

    await h.listProviders();
    await g.cloudImportListProviders();

    expect(hand.sent).toEqual([
      sentAs("GET", "/documents/imports/google-drive/items?probe=1", null),
      sentAs("GET", "/documents/imports/google-drive/search?probe=1", null),
      sentAs("POST", "/documents/imports/google-drive/import", '{"probe":1}'),
      sentAs("GET", "/documents/imports/providers", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("conversations: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new ConversationsResourceImpl(hand.http);
    const g = new V1ConversationsImpl(gen.http);
    const g2 = new V1CallsImpl(gen.http);

    await h.addComment("conversationId-1", probe());
    await g.conversationAddComment("conversationId-1", probe());
    await h.close("conversationId-1");
    await g.conversationClose("conversationId-1");
    await h.getComments("conversationId-1");
    await g.conversationListComments("conversationId-1");
    await h.getMetadata("conversationId-1");
    await g.conversationGetMetadata("conversationId-1");
    await h.markAsRead("conversationId-1");
    await g.conversationMarkAsRead("conversationId-1");
    await h.search(probe());
    await g.conversationSearch(probe());
    await h.sendAgentMessage("conversationId-1", probe());
    await g.conversationSendAgentMessage("conversationId-1", probe());
    await h.sendWhatsappTemplate("conversationId-1", probe());
    await g.conversationSendWhatsappTemplate("conversationId-1", probe());
    await h.getCallRecording("callSid-1");
    await g2.callRecordingGet("callSid-1");
    await h.getAssignedUsers("conversationId-1");
    await g.conversationGetAssignedUsers("conversationId-1");

    await h.list(probe());
    await g.conversationList(probe());
    await h.get("conversationId-1", probe());
    await g.conversationGet("conversationId-1", probe());
    await h.setAssignedUsers("conversationId-1", probe());
    await g.conversationSetAssignedUsers("conversationId-1", probe());
    await h.updateTopic("conversationId-1", probe());
    await g.conversationUpdateTopic("conversationId-1", probe());
    await h.updateMetadata("conversationId-1", probe());
    await g.conversationUpdateMetadata("conversationId-1", probe());
    await h.updateStatuses("conversationId-1", probe());
    await g.conversationUpdateStatuses("conversationId-1", probe());
    await h.getMessages("conversationId-1", probe());
    await g.conversationListMessages("conversationId-1", probe());

    expect(hand.sent).toEqual([
      sentAs("POST", "/conversations/conversationId-1/comments", '{"probe":1}'),
      sentAs("DELETE", "/conversations/conversationId-1", null),
      sentAs("GET", "/conversations/conversationId-1/comments", null),
      sentAs("GET", "/conversations/conversationId-1/metadata", null),
      sentAs("POST", "/conversations/conversationId-1/mark-as-read", null),
      sentAs("GET", "/conversations/search?probe=1", null),
      sentAs("POST", "/conversations/conversationId-1/agent-message", '{"probe":1}'),
      sentAs("POST", "/conversations/conversationId-1/whatsapp-template", '{"probe":1}'),
      sentAs("GET", "/calls/callSid-1/recording", null),
      sentAs("GET", "/conversations/conversationId-1/assigned-users", null),
      sentAs("GET", "/conversations?probe=1", null),
      sentAs("GET", "/conversations/conversationId-1?probe=1", null),
      sentAs("PUT", "/conversations/conversationId-1/assigned-users", '{"probe":1}'),
      sentAs("PATCH", "/conversations/conversationId-1/topic", '{"probe":1}'),
      sentAs("PATCH", "/conversations/conversationId-1/metadata", '{"probe":1}'),
      sentAs("PATCH", "/conversations/conversationId-1/statuses", '{"probe":1}'),
      sentAs("GET", "/conversations/conversationId-1/messages?probe=1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("chat: every delegated method sends the same request, carrying the session token", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const h = new ChatResource(hand.http);
    const asTok = new V1Api(gen.http).withRequestOptions({ chatSessionToken: "tok" });
    const g = asTok.chat;
    const gd = asTok.deployments;
    const file = new Blob(["z"]);

    await h.stop("deploymentId-1", probe(), { token: "tok" });
    await g.chatStopTurn("deploymentId-1", probe());
    await h.status("deploymentId-1", { token: "tok" });
    await g.chatTurnStatus("deploymentId-1");
    await h.uploadAttachments("deploymentId-1", [{ file, fileName: "f.bin" }], { token: "tok" });
    await g.chatUploadAttachments("deploymentId-1", [{ file, fileName: "f.bin" }]);
    await h.streamRaw("deploymentId-1", probe(), { token: "tok" });
    await g.chatSendMessageStream("deploymentId-1", probe());
    // Only `before` and `limit` travel: a caller's object carrying more sends no more.
    const query = { before: "m-1", limit: 5, extra: "x" };
    await h.history("deploymentId-1", { token: "tok" }, query);
    await g.chatHistoryList("deploymentId-1", { before: "m-1", limit: 5 });
    await h.history("deploymentId-1", { token: "tok" });
    await g.chatHistoryList("deploymentId-1");
    await h.refresh("deploymentId-1", { token: "tok" });
    await gd.deploymentChatSessionRefresh("deploymentId-1");
    // The mint is the one chat route on the ORG KEY, never on a session token.
    await h.createSession("deploymentId-1", probe());
    await new V1DeploymentsImpl(gen.http).deploymentChatSessionCreate("deploymentId-1", probe());

    const asVisitor = (sent: Sent): Sent => ({ ...sent, credential: "chat-session" });
    expect(hand.sent).toEqual([
      asVisitor(sentAs("POST", "/deployments/deploymentId-1/chat/stop", '{"probe":1}')),
      asVisitor(sentAs("GET", "/deployments/deploymentId-1/chat/status", null)),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/deployments/deploymentId-1/chat/attachments",
        body: null,
        formKeys: ["files"],
        credential: "chat-session"
      },
      asVisitor(sentAs("POST", "/deployments/deploymentId-1/chat", '{"probe":1}')),
      asVisitor(
        sentAs("GET", "/deployments/deploymentId-1/chat/messages?before=m-1&limit=5", null)
      ),
      asVisitor(sentAs("GET", "/deployments/deploymentId-1/chat/messages", null)),
      asVisitor(sentAs("POST", "/deployments/deploymentId-1/chat-session/refresh", null)),
      sentAs("POST", "/deployments/deploymentId-1/chat-session", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("phoneNumbers: the paged list sends the same query and returns the same page", async () => {
    const hand = recordingHttp([{ id: "p" }], { page: 2, limit: 1, total: 3 });
    const gen = recordingHttp([{ id: "p" }], { page: 2, limit: 1, total: 3 });
    const h = new PhoneNumbersResourceImpl(hand.http);
    const g = new V1PhoneNumbersImpl(gen.http);

    const handPage = await h.list({ page: 2, limit: 1 });
    const genPage = await g.phoneNumberList({ page: 2, limit: 1 });

    expect(gen.sent).toEqual(hand.sent);
    expect(hand.sent.map((sent) => [sent.method, sent.url])).toEqual([
      ["GET", "https://example.invalid/api/public/v1/phone-numbers?page=2&limit=1"]
    ]);
    expect(genPage).toEqual(handPage);
    expect(handPage.meta.paging).toBe("has-more");
  });

  it("assets: the upload is multipart on the same URL, under the same field", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const file = new Blob(["x"], { type: "image/png" });

    await new AssetsResourceImpl(hand.http).upload(file, "a.png");
    await new V1AssetsImpl(gen.http).assetUpload(file, "a.png");

    expect(hand.sent).toEqual([
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/assets",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      }
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });
});
