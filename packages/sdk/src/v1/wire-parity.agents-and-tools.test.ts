import { describe, expect, it } from "vitest";

import { HttpClient } from "../http-client";
import { AgentSkillsResource as AgentSkillsResourceImpl } from "../resources/agent-skills";
import { AgentToolsResource as AgentToolsResourceImpl } from "../resources/agent-tools";
import { AgentsResource as AgentsResourceImpl } from "../resources/agents";
import { AnalyticsResource as AnalyticsResourceImpl } from "../resources/analytics";
import { DocumentsResource as DocumentsResourceImpl } from "../resources/documents";
import { McpServersResource as McpServersResourceImpl } from "../resources/mcp-servers";
import { PermissionsResource as PermissionsResourceImpl } from "../resources/permissions";
import { PromptAssistantResource as PromptAssistantResourceImpl } from "../resources/prompt-assistant";
import { RolesResource as RolesResourceImpl } from "../resources/roles";
import { ToolConnectionResource as ToolConnectionResourceImpl } from "../resources/tool-connection";
import { TracksResource as TracksResourceImpl } from "../resources/tracks";
import { VaultResource as VaultResourceImpl } from "../resources/vault";
import { WorkflowExecutionsResource as WorkflowExecutionsResourceImpl } from "../resources/workflow-executions";
import { WorkflowsResource as WorkflowsResourceImpl } from "../resources/workflows";
import { probe, recordingHttp, type Sent, sentAs } from "./recording-http.conformance";
import {
  V1Agents as V1AgentsImpl,
  V1AgentSkills as V1AgentSkillsImpl,
  V1AgentTools as V1AgentToolsImpl,
  V1Analytics as V1AnalyticsImpl,
  V1McpServers as V1McpServersImpl,
  V1Permissions as V1PermissionsImpl,
  V1PromptAssistant as V1PromptAssistantImpl,
  V1Roles as V1RolesImpl,
  V1ToolConnection as V1ToolConnectionImpl,
  V1Tracks as V1TracksImpl,
  V1Vault as V1VaultImpl,
  V1WorkflowBuilder as V1WorkflowBuilderImpl,
  V1WorkflowExecutions as V1WorkflowExecutionsImpl
} from "./resources.generated";

// The wire half of the parity proof for agent tools and skills, analytics, agents, MCP servers, permissions, vault, prompt assistant, executions, roles, document upload, tracks: each hand-written method and the generated
// method it delegates to send the same request. The type half is
// `generated-matches-hand-written.test.ts`.
describe("the generated v1 client sends what the hand-written resources send — agents and tools", () => {
  it("agentTools, agentSkills, analytics: same requests, the ZIP under the same field", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const ht = new AgentToolsResourceImpl(hand.http);
    const gt = new V1AgentToolsImpl(gen.http);
    const hs = new AgentSkillsResourceImpl(hand.http);
    const gs = new V1AgentSkillsImpl(gen.http);
    const zip = new Blob(["z"], { type: "application/zip" });

    await ht.list("a-1");
    await gt.toolList("a-1");
    await ht.get("a-1", "t-1");
    await gt.toolGet("a-1", "t-1");
    const tool = {
      label: "l",
      type: "WORKFLOW" as const,
      agentInputSchema: {},
      config: {
        workflowId: "w-1",
        parameters: { p: { type: "string" as const, handler: "prompt" as const } }
      }
    };
    await ht.create("a-1", tool);
    await gt.toolCreate("a-1", tool);
    await ht.update("a-1", "t-1", { agentInputSchema: null });
    await gt.toolUpdate("a-1", "t-1", { agentInputSchema: null });
    await ht.delete("a-1", "t-1");
    await gt.toolDelete("a-1", "t-1");
    await ht.attachCollection("a-1", { collectionId: "c-1" });
    await gt.toolAttachCollection("a-1", { collectionId: "c-1" });
    await hs.list("a-1");
    await gs.agentSkillList("a-1");
    await hs.get("a-1", "s-1");
    await gs.agentSkillGet("a-1", "s-1");
    await hs.update("a-1", "s-1", { name: "n" });
    await gs.agentSkillUpdate("a-1", "s-1", { name: "n" });
    await hs.delete("a-1", "s-1");
    await gs.agentSkillDelete("a-1", "s-1");
    await hs.uploadZip("a-1", "s-1", zip);
    await gs.agentSkillUpload("a-1", "s-1", zip, "skill.zip");
    await hs.getDownloadUrl("a-1", "s-1");
    await gs.agentSkillDownloadUrl("a-1", "s-1");
    await new AnalyticsResourceImpl(hand.http).query({ query: "q" });
    await new V1AnalyticsImpl(gen.http).analyticsQuery({ query: "q" });
    const ha = new AnalyticsResourceImpl(hand.http);
    const ga = new V1AnalyticsImpl(gen.http);
    await ha.getOverview({ timePeriod: "last_7_days", deploymentId: "d-1" });
    await ga.analyticsOverview({ timePeriod: "last_7_days", deploymentId: "d-1" });
    await ha.listFeedback({ score: 1, page: 2 });
    await ga.analyticsFeedback({ score: 1, page: 2 });
    await ha.queryStructured({ view: "traces", metrics: ["count"], period: "all_time" });
    await ga.analyticsQueryStructured({ view: "traces", metrics: ["count"], period: "all_time" });

    const upload: Sent = {
      method: "POST",
      url: "https://example.invalid/api/public/v1/agents/a-1/skills/s-1/upload",
      body: null,
      formKeys: ["file"],
      credential: "api-key"
    };
    expect(hand.sent).toEqual([
      sentAs("GET", "/agents/a-1/tools", null),
      sentAs("GET", "/agents/a-1/tools/t-1", null),
      sentAs("POST", "/agents/a-1/tools", JSON.stringify(tool)),
      sentAs("PATCH", "/agents/a-1/tools/t-1", '{"agentInputSchema":null}'),
      sentAs("DELETE", "/agents/a-1/tools/t-1", null),
      sentAs("POST", "/agents/a-1/tools/attach-collection", '{"collectionId":"c-1"}'),
      sentAs("GET", "/agents/a-1/skills", null),
      sentAs("GET", "/agents/a-1/skills/s-1", null),
      sentAs("PATCH", "/agents/a-1/skills/s-1", '{"name":"n"}'),
      sentAs("DELETE", "/agents/a-1/skills/s-1", null),
      upload,
      sentAs("GET", "/agents/a-1/skills/s-1/download", null),
      sentAs("POST", "/analytics/query", '{"query":"q"}'),
      sentAs("GET", "/analytics/overview?timePeriod=last_7_days&deploymentId=d-1", null),
      sentAs("GET", "/analytics/feedback?score=1&page=2", null),
      sentAs(
        "POST",
        "/analytics/query/structured",
        '{"view":"traces","metrics":["count"],"period":"all_time"}'
      )
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("agentSkills.uploadZip names a bare Blob `skill.zip`, as it did before delegating", async () => {
    const names: string[] = [];
    const fetchImpl: typeof globalThis.fetch = async (_input, init) => {
      const part = init?.body instanceof FormData ? init.body.get("file") : null;
      names.push(part instanceof File ? part.name : "<none>");
      return new Response(JSON.stringify({ success: true, data: {} }), {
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
    const skills = new AgentSkillsResourceImpl(http);

    await skills.uploadZip("a-1", "s-1", new Blob(["z"]));
    await skills.uploadZip("a-1", "s-1", new Blob(["z"]), "named.zip");

    expect(names).toEqual(["skill.zip", "named.zip"]);
  });

  it("agents, mcpServers, permissions, vault, toolConnection: same requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const ha = new AgentsResourceImpl(hand.http);
    const ga = new V1AgentsImpl(gen.http);
    const hm = new McpServersResourceImpl(hand.http);
    const gm = new V1McpServersImpl(gen.http);
    const hp = new PermissionsResourceImpl(hand.http);
    const gp = new V1PermissionsImpl(gen.http);
    const hv = new VaultResourceImpl(hand.http);
    const gv = new V1VaultImpl(gen.http);
    const ht = new ToolConnectionResourceImpl(hand.http);
    const gt = new V1ToolConnectionImpl(gen.http);
    const agent = { firstName: "F", lastName: "L", role: "r" };
    const call = { toolName: "t", expectedSchemaHash: "h" };
    const grant = {
      resourceType: "agent" as const,
      resourceId: "a-1",
      subjectType: "user" as const,
      subjectId: "u-1",
      relation: "viewer" as const
    };
    const revoke = {
      resourceType: "agent" as const,
      resourceId: "a-1",
      subjectType: "user" as const,
      subjectId: "u-1"
    };
    const visibility = { resourceType: "agent" as const, visibility: "closed" as const };

    await ha.list({ limit: 2 });
    await ga.agentList({ limit: 2 });
    await ha.get("a-1");
    await ga.agentGet("a-1");
    await ha.create(agent);
    await ga.agentCreate(agent);
    await ha.update("a-1", { firstName: "G" });
    await ga.agentUpdate("a-1", { firstName: "G" });
    await ha.delete("a-1");
    await ga.agentDelete("a-1");
    await ha.duplicate("a-1");
    await ga.agentDuplicate("a-1");
    await hm.list();
    await gm.mcpServerList();
    await hm.get("m-1");
    await gm.mcpServerGet("m-1");
    await hm.sync("m-1");
    await gm.mcpServerSync("m-1");
    await hm.callTool("m-1", call);
    await gm.mcpServerToolCall("m-1", call);
    await hp.listResourceAccess("agent", "a-1");
    await gp.permissionsListResourceAccess("agent", "a-1");
    await hp.grant(grant);
    await gp.permissionsGrant(grant);
    await hp.revoke(revoke);
    await gp.permissionsRevoke(revoke);
    await hp.getOrgSettings();
    await gp.permissionsGetOrgSettings();
    await hp.updateResourceTypeVisibility(visibility);
    await gp.permissionsUpdateResourceTypeVisibility(visibility);
    await hv.listProviders();
    await gv.vaultProviderList();
    await hv.listSecrets();
    await gv.vaultSecretList();
    await hv.setSecret("openai", { secrets: { key: "v" } });
    await gv.vaultSecretPut("openai", { secrets: { key: "v" } });
    await hv.deleteSecret("openai");
    await gv.vaultSecretDelete("openai");
    await ht.connect("tl-1", { authType: "oauth" });
    await gt.toolConnectionConnect("tl-1", { authType: "oauth" });
    await ht.pollStatus("hs-1");
    await gt.toolConnectionGetHandshakeStatus("hs-1");
    await ht.createPipedreamCredential("tl-1", { accountId: "acc" });
    await gt.toolConnectionCreatePipedreamCredential("tl-1", { accountId: "acc" });
    await ht.deleteCredential("tl-1", "cr-1");
    await gt.toolConnectionDeleteCredential("tl-1", "cr-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/agents?limit=2", null),
      sentAs("GET", "/agents/a-1", null),
      sentAs("POST", "/agents", JSON.stringify(agent)),
      sentAs("PATCH", "/agents/a-1", '{"firstName":"G"}'),
      sentAs("DELETE", "/agents/a-1", null),
      sentAs("POST", "/agents/a-1/duplicate", null),
      sentAs("GET", "/mcp-servers", null),
      sentAs("GET", "/mcp-servers/m-1", null),
      sentAs("POST", "/mcp-servers/m-1/sync", null),
      sentAs("POST", "/mcp-servers/m-1/tools/call", JSON.stringify(call)),
      sentAs("GET", "/permissions/agent/a-1/access", null),
      sentAs("POST", "/permissions/grant", JSON.stringify(grant)),
      sentAs("POST", "/permissions/revoke", JSON.stringify(revoke)),
      sentAs("GET", "/permissions/org-settings", null),
      sentAs("PATCH", "/permissions/org-settings/resource-type", JSON.stringify(visibility)),
      sentAs("GET", "/vault/providers", null),
      sentAs("GET", "/vault/secrets", null),
      sentAs("PUT", "/vault/secrets/openai", '{"secrets":{"key":"v"}}'),
      sentAs("DELETE", "/vault/secrets/openai", null),
      sentAs("POST", "/tools/tl-1/connect", '{"authType":"oauth"}'),
      sentAs("GET", "/tools/connect/hs-1/status", null),
      sentAs("POST", "/tools/tl-1/credentials", '{"accountId":"acc"}'),
      sentAs("DELETE", "/tools/tl-1/credentials/cr-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("promptAssistant and workflowExecutions: same requests", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const hp = new PromptAssistantResourceImpl(hand.http);
    const gp = new V1PromptAssistantImpl(gen.http);
    const hw = new WorkflowExecutionsResourceImpl(hand.http);
    const gw = new V1WorkflowExecutionsImpl(gen.http);
    const chat = { message: "m", mode: "agent" as const };

    await hp.chat(chat);
    await gp.promptAssistantChat(chat);
    await hp.listThreads({ limit: 1 });
    await gp.promptAssistantListThreads({ limit: 1 });
    await hp.getThread("th-1");
    await gp.promptAssistantGetThread("th-1");
    await hp.deleteThread("th-1");
    await gp.promptAssistantDeleteThread("th-1");
    await hw.list({ limit: 1 });
    await gw.workflowExecutionList({ limit: 1 });
    await hw.listByWorkflow("w-1", { limit: 1 });
    await gw.workflowExecutionListForWorkflow("w-1", { limit: 1 });
    await hw.get("e-1");
    await gw.workflowExecutionGet("e-1");
    await hw.getNodeResult("e-1", "n-1");
    await gw.workflowExecutionGetNodeResult("e-1", "n-1");
    await hw.getOutput("e-1");
    await gw.workflowExecutionGetOutput("e-1");
    await hw.retryNode("e-1", "n-1");
    await gw.workflowExecutionRetryNode("e-1", "n-1");
    await hw.cancel("e-1");
    await gw.workflowExecutionCancel("e-1");
    await hw.poll("e-1");
    await gw.workflowExecutionPoll("e-1");
    await hw.pollByToken("pt-1");
    await gw.workflowExecutionPollByToken("pt-1");
    await hw.export("e-1");
    await gw.workflowExecutionExport("e-1");

    expect(hand.sent).toEqual([
      sentAs("POST", "/prompt-assistant/chat", JSON.stringify(chat)),
      sentAs("GET", "/prompt-assistant/threads?limit=1", null),
      sentAs("GET", "/prompt-assistant/threads/th-1", null),
      sentAs("DELETE", "/prompt-assistant/threads/th-1", null),
      sentAs("GET", "/workflows/executions?limit=1", null),
      sentAs("GET", "/workflows/w-1/executions?limit=1", null),
      sentAs("GET", "/workflows/executions/e-1", null),
      sentAs("GET", "/workflows/executions/e-1/nodes/n-1", null),
      sentAs("GET", "/workflows/executions/e-1/output", null),
      sentAs("POST", "/workflows/executions/e-1/nodes/n-1/retry", null),
      sentAs("POST", "/workflows/executions/e-1/cancel", null),
      sentAs("GET", "/workflows/executions/e-1/poll", null),
      sentAs("GET", "/workflows/executions/poll/pt-1", null),
      sentAs("POST", "/workflows/executions/e-1/export", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("roles: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new RolesResourceImpl(hand.http);
    const g = new V1RolesImpl(gen.http);

    await h.list();
    await g.rolesList();
    await h.update("roleId-1", { name: "n" });
    await g.rolesUpdate("roleId-1", { name: "n" });
    await h.listAccessRequests("roleId-1", { status: "PENDING" });
    await g.rolesListAccessRequests("roleId-1", { status: "PENDING" });
    await h.listCreationRequests({ status: "PENDING" });
    await g.roleCreationRequestsList({ status: "PENDING" });
    await h.listDeletionRequests();
    await g.roleDeletionRequestsList();
    await h.get("roleId-1");
    await g.rolesGet("roleId-1");
    await h.listSystems("roleId-1");
    await g.rolesListResources("roleId-1");
    await h.listMembers("roleId-1");
    await g.rolesListMembers("roleId-1");
    await h.listPermissionSets("roleId-1");
    await g.rolesListPermissionSets("roleId-1");
    await h.listCollectionGrants("roleId-1");
    await g.rolesListCollectionGrants("roleId-1");
    await h.listWorkspaceGrants("roleId-1");
    await g.rolesListWorkspaceGrants("roleId-1");
    await h.getCoverage("roleId-1");
    await g.rolesGetCoverage("roleId-1");
    await h.listJobTypes();
    await g.roleJobTypesList();
    await h.create(probe());
    await g.rolesCreate(probe());
    await h.delete("roleId-1");
    await g.rolesDelete("roleId-1");
    await h.pause("roleId-1");
    await g.rolesPause("roleId-1");
    await h.resume("roleId-1");
    await g.rolesResume("roleId-1");
    await h.attachSystem("roleId-1", probe());
    await g.rolesAttachResource("roleId-1", probe());
    await h.detachSystem("agent", "resourceId-1");
    await g.rolesDetachResource("agent", "resourceId-1");
    await h.upsertMember("roleId-1", probe());
    await g.rolesUpsertMember("roleId-1", probe());
    await h.removeMember("roleId-1", "userId-1");
    await g.rolesRemoveMember("roleId-1", "userId-1");
    await h.grantCollection("roleId-1", probe());
    await g.rolesCreateCollectionGrant("roleId-1", probe());
    await h.revokeCollection("roleId-1", "grantId-1");
    await g.rolesDeleteCollectionGrant("roleId-1", "grantId-1");
    await h.grantWorkspace("roleId-1", probe());
    await g.rolesCreateWorkspaceGrant("roleId-1", probe());
    await h.revokeWorkspace("roleId-1", "grantId-1");
    await g.rolesDeleteWorkspaceGrant("roleId-1", "grantId-1");
    await h.createPermissionSet("roleId-1", probe());
    await g.rolesCreatePermissionSet("roleId-1", probe());
    await h.updatePermissionSet("roleId-1", "permissionSetId-1", probe());
    await g.rolesUpdatePermissionSet("roleId-1", "permissionSetId-1", probe());
    await h.deletePermissionSet("roleId-1", "permissionSetId-1");
    await g.rolesDeletePermissionSet("roleId-1", "permissionSetId-1");
    await h.addPermissionSetMember("roleId-1", "permissionSetId-1", probe());
    await g.rolesAddPermissionSetMember("roleId-1", "permissionSetId-1", probe());
    await h.removePermissionSetMember("roleId-1", "permissionSetId-1", "userId-1");
    await g.rolesRemovePermissionSetMember("roleId-1", "permissionSetId-1", "userId-1");
    await h.createAccessRequest("roleId-1", probe());
    await g.roleAccessRequestsCreate("roleId-1", probe());
    await h.reviewAccessRequest("roleId-1", "requestId-1", probe());
    await g.roleAccessRequestsReview("roleId-1", "requestId-1", probe());
    await h.getManagementSettings();
    await g.roleManagementSettingsGet();
    await h.getCreationRequest("requestId-1");
    await g.roleCreationRequestsGet("requestId-1");
    await h.reviewCreationRequest("requestId-1", probe());
    await g.roleCreationRequestsReview("requestId-1", probe());
    await h.getDeletionRequest("requestId-1");
    await g.roleDeletionRequestsGet("requestId-1");
    await h.reviewDeletionRequest("requestId-1", probe());
    await g.roleDeletionRequestsReview("requestId-1", probe());
    await h.createJobType(probe());
    await g.roleJobTypesCreate(probe());
    await h.updateJobType("jobTypeId-1", probe());
    await g.roleJobTypesUpdate("jobTypeId-1", probe());
    await h.deleteJobType("jobTypeId-1");
    await g.roleJobTypesDelete("jobTypeId-1");
    await h.getAutomationSettings();
    await g.roleAutomationSettingsGet();
    await h.upsertAutomationSettings(probe());
    await g.roleAutomationSettingsUpsert(probe());
    await h.listScopeLines("roleId-1");
    await g.rolesListScopeLines("roleId-1");
    await h.replaceScopeLines("roleId-1", probe());
    await g.rolesReplaceScopeLines("roleId-1", probe());
    await h.listVariables("roleId-1");
    await g.rolesListVariables("roleId-1");
    await h.replaceVariables("roleId-1", probe());
    await g.rolesReplaceVariables("roleId-1", probe());
    await h.getWorkingYear("roleId-1");
    await g.rolesGetWorkingYear("roleId-1");
    await h.upsertWorkingYear("roleId-1", probe());
    await g.rolesUpsertWorkingYear("roleId-1", probe());
    await h.getSystemPolicy("roleId-1");
    await g.rolesGetSystemPolicy("roleId-1");
    await h.upsertSystemPolicy("roleId-1", probe());
    await g.rolesUpsertSystemPolicy("roleId-1", probe());
    await h.transitionSystemLifecycle("roleId-1", "roleResourceId-1", probe());
    await g.rolesTransitionSystemLifecycle("roleId-1", "roleResourceId-1", probe());
    await h.listResponsibilities("roleId-1");
    await g.rolesListResponsibilities("roleId-1");
    await h.addResponsibility("roleId-1", probe());
    await g.rolesAddResponsibility("roleId-1", probe());
    await h.removeResponsibility("roleId-1", "responsibilityId-1");
    await g.rolesRemoveResponsibility("roleId-1", "responsibilityId-1");
    await h.listTasks("roleId-1");
    await g.rolesListTasks("roleId-1");
    await h.replaceTasks("roleId-1", probe());
    await g.rolesReplaceTasks("roleId-1", probe());
    await h.listTaskDuties("roleId-1", "taskId-1");
    await g.rolesListTaskDuties("roleId-1", "taskId-1");
    await h.replaceTaskDuties("roleId-1", "taskId-1", probe());
    await g.rolesReplaceTaskDuties("roleId-1", "taskId-1", probe());
    await h.listBoards("roleId-1");
    await g.rolesListBoards("roleId-1");
    await h.createBoard("roleId-1", probe());
    await g.rolesCreateBoard("roleId-1", probe());
    await h.reorderBoards("roleId-1", probe());
    await g.rolesReorderBoards("roleId-1", probe());
    await h.updateBoard("roleId-1", "boardId-1", probe());
    await g.rolesUpdateBoard("roleId-1", "boardId-1", probe());
    await h.deleteBoard("roleId-1", "boardId-1");
    await g.rolesDeleteBoard("roleId-1", "boardId-1");
    await h.moveBoardCard("roleId-1", "workflow", "cardId-1", probe());
    await g.rolesMoveBoardCard("roleId-1", "workflow", "cardId-1", probe());

    expect(hand.sent).toEqual([
      sentAs("GET", "/roles", null),
      sentAs("PATCH", "/roles/roleId-1", '{"name":"n"}'),
      sentAs("GET", "/roles/roleId-1/access-requests?status=PENDING", null),
      sentAs("GET", "/role-creation-requests?status=PENDING", null),
      sentAs("GET", "/role-deletion-requests", null),
      sentAs("GET", "/roles/roleId-1", null),
      sentAs("GET", "/roles/roleId-1/resources", null),
      sentAs("GET", "/roles/roleId-1/members", null),
      sentAs("GET", "/roles/roleId-1/permission-sets", null),
      sentAs("GET", "/roles/roleId-1/collection-grants", null),
      sentAs("GET", "/roles/roleId-1/workspace-grants", null),
      sentAs("GET", "/roles/roleId-1/coverage", null),
      sentAs("GET", "/role-job-types", null),
      sentAs("POST", "/roles", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1", null),
      sentAs("POST", "/roles/roleId-1/pause", null),
      sentAs("POST", "/roles/roleId-1/resume", null),
      sentAs("POST", "/roles/roleId-1/resources", '{"probe":1}'),
      sentAs("DELETE", "/role-resources/agent/resourceId-1", null),
      sentAs("POST", "/roles/roleId-1/members", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/members/userId-1", null),
      sentAs("POST", "/roles/roleId-1/collection-grants", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/collection-grants/grantId-1", null),
      sentAs("POST", "/roles/roleId-1/workspace-grants", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/workspace-grants/grantId-1", null),
      sentAs("POST", "/roles/roleId-1/permission-sets", '{"probe":1}'),
      sentAs("PATCH", "/roles/roleId-1/permission-sets/permissionSetId-1", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/permission-sets/permissionSetId-1", null),
      sentAs("POST", "/roles/roleId-1/permission-sets/permissionSetId-1/members", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/permission-sets/permissionSetId-1/members/userId-1", null),
      sentAs("POST", "/roles/roleId-1/access-requests", '{"probe":1}'),
      sentAs("PATCH", "/roles/roleId-1/access-requests/requestId-1", '{"probe":1}'),
      sentAs("GET", "/role-management-settings", null),
      sentAs("GET", "/role-creation-requests/requestId-1", null),
      sentAs("PATCH", "/role-creation-requests/requestId-1", '{"probe":1}'),
      sentAs("GET", "/role-deletion-requests/requestId-1", null),
      sentAs("PATCH", "/role-deletion-requests/requestId-1", '{"probe":1}'),
      sentAs("POST", "/role-job-types", '{"probe":1}'),
      sentAs("PUT", "/role-job-types/jobTypeId-1", '{"probe":1}'),
      sentAs("DELETE", "/role-job-types/jobTypeId-1", null),
      sentAs("GET", "/role-automation-settings", null),
      sentAs("PUT", "/role-automation-settings", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/scope-lines", null),
      sentAs("PUT", "/roles/roleId-1/scope-lines", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/variables", null),
      sentAs("PUT", "/roles/roleId-1/variables", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/working-year", null),
      sentAs("PUT", "/roles/roleId-1/working-year", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/system-policy", null),
      sentAs("PUT", "/roles/roleId-1/system-policy", '{"probe":1}'),
      sentAs("PUT", "/roles/roleId-1/systems/roleResourceId-1/lifecycle", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/responsibilities", null),
      sentAs("POST", "/roles/roleId-1/responsibilities", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/responsibilities/responsibilityId-1", null),
      sentAs("GET", "/roles/roleId-1/tasks", null),
      sentAs("PUT", "/roles/roleId-1/tasks", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/tasks/taskId-1/duties", null),
      sentAs("PUT", "/roles/roleId-1/tasks/taskId-1/duties", '{"probe":1}'),
      sentAs("GET", "/roles/roleId-1/boards", null),
      sentAs("POST", "/roles/roleId-1/boards", '{"probe":1}'),
      sentAs("PUT", "/roles/roleId-1/boards", '{"probe":1}'),
      sentAs("PATCH", "/roles/roleId-1/boards/boardId-1", '{"probe":1}'),
      sentAs("DELETE", "/roles/roleId-1/boards/boardId-1", null),
      sentAs("PATCH", "/roles/roleId-1/cards/workflow/cardId-1", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("documents.uploadFile sends the file, description and metadata JSON as form parts", async () => {
    const forms: [string, string][][] = [];
    const http = new HttpClient({
      baseUrl: "https://example.invalid",
      apiKey: "k",
      maxRetries: 0,
      fetch: async (_input, init) => {
        const body = init?.body;
        forms.push(
          body instanceof FormData
            ? [...body.entries()].map(([k, v]) => [
                k,
                typeof v === "string" ? v : `<file ${v.size}>`
              ])
            : []
        );
        return new Response(JSON.stringify({ success: true, data: {} }), {
          status: 200,
          headers: { "content-type": "application/json" }
        });
      }
    });
    const docs = new DocumentsResourceImpl(http);
    const file = new Blob(["abc"], { type: "application/pdf" });

    await docs.uploadFile(file, "r.pdf", "Q4", { team: "finance", year: 2026 });
    await docs.uploadFile(file, "r.pdf", "", {});

    expect(forms).toEqual([
      [
        ["file", "<file 3>"],
        ["description", "Q4"],
        ["metadata", '{"team":"finance","year":2026}']
      ],
      [["file", "<file 3>"]]
    ]);
  });

  it("profile pictures, rollups, diagnose, listener events: same requests", async () => {
    const hand = recordingHttp({});
    const gen = recordingHttp({});
    const picture = new Blob(["p"], { type: "image/png" });

    await new AgentsResourceImpl(hand.http).uploadProfilePicture("a-1", picture, "p.png");
    await new V1AgentsImpl(gen.http).agentUploadProfilePicture("a-1", picture, "p.png");
    await new AgentsResourceImpl(hand.http).generateProfilePicture("a-1", { customPrompt: "c" });
    await new V1AgentsImpl(gen.http).agentGenerateProfilePicture("a-1", { customPrompt: "c" });
    await new TracksResourceImpl(hand.http).readRollups(["t-1", "t-2"]);
    await new V1TracksImpl(gen.http).trackListRollups({ trackIds: "t-1,t-2" });
    await new WorkflowExecutionsResourceImpl(hand.http).diagnose("e-1", { verbose: true });
    await new V1WorkflowExecutionsImpl(gen.http).workflowExecutionDiagnose("e-1", {
      verbose: true
    });
    await new WorkflowExecutionsResourceImpl(hand.http).diagnose("e-1", { verbose: false });
    await new V1WorkflowExecutionsImpl(gen.http).workflowExecutionDiagnose("e-1");
    await new WorkflowsResourceImpl(hand.http).listPlatformListenerEvents();
    await new V1WorkflowBuilderImpl(gen.http).workflowBuilderListPlatformListenerEvents();

    expect(hand.sent).toEqual([
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/agents/a-1/profile-picture",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      },
      sentAs("POST", "/agents/a-1/generate-profile-picture", '{"customPrompt":"c"}'),
      sentAs("GET", "/tracks/rollup?trackIds=t-1%2Ct-2", null),
      sentAs("GET", "/workflows/executions/e-1/diagnose?verbose=true", null),
      sentAs("GET", "/workflows/executions/e-1/diagnose", null),
      sentAs("GET", "/workflows/platform-listener-events", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("tracks: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new TracksResourceImpl(hand.http);
    const g = new V1TracksImpl(gen.http);

    await h.create(probe());
    await g.trackCreate(probe());
    await h.updateCurrentStep("trackId-1", probe());
    await g.trackUpdateCurrentStep("trackId-1", probe());
    await h.setStatus("trackId-1", probe());
    await g.trackSetStatus("trackId-1", probe());
    await h.archive("trackId-1", probe());
    await g.trackArchive("trackId-1", probe());
    await h.setNextOwner("trackId-1", probe());
    await g.trackSetNextOwner("trackId-1", probe());
    await h.list(probe());
    await g.trackList(probe());
    await h.get("trackId-1");
    await g.trackRead("trackId-1");
    await h.readRollup("trackId-1");
    await g.trackReadRollup("trackId-1");
    await h.listReady(probe());
    await g.trackListReady(probe());
    await h.listReadyTasks("trackId-1", probe());
    await g.trackListReadyTasks("trackId-1", probe());
    await h.listTasks("trackId-1");
    await g.trackListTasks("trackId-1");
    await h.createDependencyEdge(probe());
    await g.trackCreateDependencyEdge(probe());
    await h.createSection("trackId-1", probe());
    await g.trackCreateSection("trackId-1", probe());
    await h.listSections("trackId-1");
    await g.trackListSections("trackId-1");
    await h.renameSection("trackId-1", "sectionId-1", probe());
    await g.trackRenameSection("trackId-1", "sectionId-1", probe());
    await h.readTask("taskId-1");
    await g.trackReadTask("taskId-1");
    await h.claimTask("taskId-1", probe());
    await g.trackClaimTask("taskId-1", probe());
    await h.toggleTask("taskId-1", probe());
    await g.trackToggleTask("taskId-1", probe());
    await h.createTaskEdge("trackId-1", probe());
    await g.trackCreateTaskEdge("trackId-1", probe());
    await h.listTaskEdges("trackId-1");
    await g.trackListTaskEdges("trackId-1");
    await h.importPlan("trackId-1", probe());
    await g.trackImportPlan("trackId-1", probe());
    await h.listAgents("trackId-1", probe());
    await g.trackListAgents("trackId-1", probe());
    await h.openAgent("trackId-1", probe());
    await g.trackOpenAgent("trackId-1", probe());
    await h.beatAgent("trackId-1", "agentId-1");
    await g.trackBeatAgent("trackId-1", "agentId-1");
    await h.closeAgent("trackId-1", "agentId-1", probe());
    await g.trackCloseAgent("trackId-1", "agentId-1", probe());
    await h.listDiaryEntries("trackId-1", probe());
    await g.trackListDiaryEntries("trackId-1", probe());
    await h.appendDiaryEntry("trackId-1", probe());
    await g.trackAppendDiaryEntry("trackId-1", probe());
    await h.listMemoryEntries("trackId-1");
    await g.trackListMemoryEntries("trackId-1");
    await h.putMemoryEntry("trackId-1", probe());
    await g.trackPutMemoryEntry("trackId-1", probe());
    await h.deleteMemoryEntry("trackId-1", "key-1");
    await g.trackDeleteMemoryEntry("trackId-1", "key-1");
    await h.listEvents("trackId-1", probe());
    await g.trackListEvents("trackId-1", probe());
    await h.listOrganizationEvents(probe());
    await g.trackListOrganizationEvents(probe());
    await h.appendEvent("trackId-1", probe());
    await g.trackAppendEvent("trackId-1", probe());

    expect(hand.sent).toEqual([
      sentAs("POST", "/tracks", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/current-step", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/status", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/archive", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/next-owner", '{"probe":1}'),
      sentAs("GET", "/tracks?probe=1", null),
      sentAs("GET", "/tracks/trackId-1", null),
      sentAs("GET", "/tracks/trackId-1/rollup", null),
      sentAs("GET", "/tracks/ready?probe=1", null),
      sentAs("GET", "/tracks/trackId-1/tasks/ready?probe=1", null),
      sentAs("GET", "/tracks/trackId-1/tasks", null),
      sentAs("POST", "/tracks/dependencies", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/sections", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/sections", null),
      sentAs("POST", "/tracks/trackId-1/sections/sectionId-1/rename", '{"probe":1}'),
      sentAs("GET", "/tracks/tasks/taskId-1", null),
      sentAs("POST", "/tracks/tasks/taskId-1/claim", '{"probe":1}'),
      sentAs("POST", "/tracks/tasks/taskId-1/toggle", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/task-edges", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/task-edges", null),
      sentAs("POST", "/tracks/trackId-1/import-plan", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/agents?probe=1", null),
      sentAs("POST", "/tracks/trackId-1/agents", '{"probe":1}'),
      sentAs("POST", "/tracks/trackId-1/agents/agentId-1/beat", null),
      sentAs("POST", "/tracks/trackId-1/agents/agentId-1/close", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/diary?probe=1", null),
      sentAs("POST", "/tracks/trackId-1/diary", '{"probe":1}'),
      sentAs("GET", "/tracks/trackId-1/memory", null),
      sentAs("PUT", "/tracks/trackId-1/memory", '{"probe":1}'),
      sentAs("DELETE", "/tracks/trackId-1/memory/key-1", null),
      sentAs("GET", "/tracks/trackId-1/events?probe=1", null),
      sentAs("GET", "/track-events?probe=1", null),
      sentAs("POST", "/tracks/trackId-1/events", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });
});
