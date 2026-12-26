import { describe, expect, it } from "vitest";

import { DeploymentsResource as DeploymentsResourceImpl } from "../resources/deployments";
import { DocumentsResource as DocumentsResourceImpl } from "../resources/documents";
import { EvaluationsResource as EvaluationsResourceImpl } from "../resources/evaluations";
import { SkillsResource as SkillsResourceImpl } from "../resources/skills";
import { WorkflowsResource as WorkflowsResourceImpl } from "../resources/workflows";
import { probe, recordingHttp, sentAs } from "./recording-http.conformance";
import {
  V1Deployments as V1DeploymentsImpl,
  V1Documents as V1DocumentsImpl,
  V1Evaluations as V1EvaluationsImpl,
  V1ExternalTools as V1ExternalToolsImpl,
  V1Skills as V1SkillsImpl,
  V1ToolConnection as V1ToolConnectionImpl,
  V1WorkflowBatch as V1WorkflowBatchImpl,
  V1WorkflowBuilder as V1WorkflowBuilderImpl,
  V1WorkflowEdges as V1WorkflowEdgesImpl,
  V1WorkflowNodes as V1WorkflowNodesImpl,
  V1WorkflowOverview as V1WorkflowOverviewImpl,
  V1Workflows as V1WorkflowsImpl,
  V1WorkflowTesting as V1WorkflowTestingImpl
} from "./resources.generated";

// The wire half of the parity proof for workflows, documents, evaluations, deployments, workflow sub-resources, skills: each hand-written method and the generated
// method it delegates to send the same request. The type half is
// `generated-matches-hand-written.test.ts`.
describe("the generated v1 client sends what the hand-written resources send — workflows documents evaluations skills", () => {
  it("workflows: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new WorkflowsResourceImpl(hand.http);
    const g = new V1WorkflowsImpl(gen.http);

    await h.list(probe());
    await g.workflowList(probe());
    await h.create(probe());
    await g.workflowCreate(probe());
    await h.get("workflowId-1");
    await g.workflowGet("workflowId-1");
    await h.delete("workflowId-1");
    await g.workflowDelete("workflowId-1");
    await h.duplicate("workflowId-1");
    await g.workflowDuplicate("workflowId-1");
    await h.publish("workflowId-1");
    await g.workflowPublish("workflowId-1");
    await h.unpublish("workflowId-1");
    await g.workflowUnpublish("workflowId-1");
    await h.getWebhookSecret("workflowId-1", "nodeId-1");
    await g.workflowGetWebhookSecret("workflowId-1", "nodeId-1");
    await h.update("workflowId-1", probe());
    await g.workflowUpdate("workflowId-1", probe());
    await h.uploadIcon("workflowId-1", new Blob(["z"]), "f.csv");
    await g.workflowUploadIcon("workflowId-1", new Blob(["z"]), "f.csv");

    expect(hand.sent).toEqual([
      sentAs("GET", "/workflows?probe=1", null),
      sentAs("POST", "/workflows", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1", null),
      sentAs("DELETE", "/workflows/workflowId-1", null),
      sentAs("POST", "/workflows/workflowId-1/duplicate", null),
      sentAs("POST", "/workflows/workflowId-1/publish", null),
      sentAs("POST", "/workflows/workflowId-1/unpublish", null),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/webhook-secret", null),
      sentAs("PATCH", "/workflows/workflowId-1", '{"probe":1}'),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/workflows/workflowId-1/icon",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      }
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("documents: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new DocumentsResourceImpl(hand.http);
    const g = new V1DocumentsImpl(gen.http);

    await h.get("documentId-1");
    await g.documentGet("documentId-1");
    await h.createText(probe());
    await g.documentCreateText(probe());
    await h.addWebsite(probe());
    await g.documentAddWebsite(probe());
    await h.createGoogleSheet(probe());
    await g.documentCreateGoogleSheet(probe());
    await h.list(probe());
    await g.documentList(probe());
    await h.delete("documentId-1");
    await g.documentDelete("documentId-1");
    await h.getDownloadUrl("documentId-1");
    await g.documentDownload("documentId-1");
    await h.getPreviewUrl("documentId-1");
    await g.documentPreview("documentId-1");
    await h.listChildren("documentId-1", probe());
    await g.documentListChildren("documentId-1", probe());
    await h.reprocess("documentId-1");
    await g.documentReprocess("documentId-1");
    await h.createFolder(probe());
    await g.documentCreateFolder(probe());
    await h.update("documentId-1", probe());
    await g.documentUpdate("documentId-1", probe());

    expect(hand.sent).toEqual([
      sentAs("GET", "/documents/documentId-1", null),
      sentAs("POST", "/documents/text", '{"probe":1}'),
      sentAs("POST", "/documents/website", '{"probe":1}'),
      sentAs("POST", "/documents/google-sheet", '{"probe":1}'),
      sentAs("GET", "/documents?probe=1", null),
      sentAs("DELETE", "/documents/documentId-1", null),
      sentAs("GET", "/documents/documentId-1/download", null),
      sentAs("GET", "/documents/documentId-1/preview", null),
      sentAs("GET", "/documents/documentId-1/children?probe=1", null),
      sentAs("POST", "/documents/documentId-1/reprocess", null),
      sentAs("POST", "/documents/folder", '{"probe":1}'),
      sentAs("PATCH", "/documents/documentId-1", '{"probe":1}')
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("evaluations: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new EvaluationsResourceImpl(hand.http);
    const g = new V1EvaluationsImpl(gen.http);

    await h.createSession("taskId-1", probe());
    await g.evaluationCreate("taskId-1", probe());
    await h.addDatasetRow("taskId-1", "sessionId-1", { input: { q: "x" }, expectedOutput: "y" });
    await g.evaluationDatasetAddRow("taskId-1", "sessionId-1", {
      input: { q: "x" },
      expectedOutput: "y"
    });
    await h.listSessions("taskId-1", probe());
    await g.evaluationList("taskId-1", probe());
    await h.getSession("taskId-1", "sessionId-1");
    await g.evaluationGet("taskId-1", "sessionId-1");
    await h.deleteSession("taskId-1", "sessionId-1");
    await g.evaluationDelete("taskId-1", "sessionId-1");
    await h.getDatasetRows("taskId-1", "sessionId-1", probe());
    await g.evaluationDatasetRows("taskId-1", "sessionId-1", probe());
    await h.execute("taskId-1", "sessionId-1");
    await g.evaluationExecute("taskId-1", "sessionId-1");
    await h.judge("taskId-1", "sessionId-1", probe());
    await g.evaluationJudge("taskId-1", "sessionId-1", probe());
    await h.getResults("taskId-1", "sessionId-1", probe());
    await g.evaluationResults("taskId-1", "sessionId-1", probe());
    await h.listFormats();
    await g.evaluationFormats();
    await h.listJudges();
    await g.evaluationJudges();
    await h.uploadDataset("taskId-1", "sessionId-1", new Blob(["z"]), "f.csv");
    await g.evaluationDatasetUpload("taskId-1", "sessionId-1", new Blob(["z"]), "f.csv");

    expect(hand.sent).toEqual([
      sentAs("POST", "/skills/tasks/taskId-1/evaluations", '{"probe":1}'),
      sentAs(
        "POST",
        "/skills/tasks/taskId-1/evaluations/sessionId-1/dataset/rows",
        '{"input":{"q":"x"},"expectedOutput":"y"}'
      ),
      sentAs("GET", "/skills/tasks/taskId-1/evaluations?probe=1", null),
      sentAs("GET", "/skills/tasks/taskId-1/evaluations/sessionId-1", null),
      sentAs("DELETE", "/skills/tasks/taskId-1/evaluations/sessionId-1", null),
      sentAs("GET", "/skills/tasks/taskId-1/evaluations/sessionId-1/dataset?probe=1", null),
      sentAs("POST", "/skills/tasks/taskId-1/evaluations/sessionId-1/execute", null),
      sentAs("POST", "/skills/tasks/taskId-1/evaluations/sessionId-1/judge", '{"probe":1}'),
      sentAs("GET", "/skills/tasks/taskId-1/evaluations/sessionId-1/results?probe=1", null),
      sentAs("GET", "/skills/evaluations/formats", null),
      sentAs("GET", "/skills/evaluations/judges", null),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/skills/tasks/taskId-1/evaluations/sessionId-1/dataset",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      }
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("deployments: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new DeploymentsResourceImpl(hand.http);
    const g = new V1DeploymentsImpl(gen.http);
    await h.create({ name: "n", type: "EMBED", settings: { a: [1] }, phoneNumberId: "p-1" });
    await g.deploymentCreate({
      name: "n",
      type: "EMBED",
      settings: { a: [1] },
      phoneNumberId: "p-1"
    });
    await h.update("deploymentId-1", { apiKeyConnectionId: null });
    await g.deploymentUpdate("deploymentId-1", { apiKeyConnectionId: null });

    await h.list(probe());
    await g.deploymentList(probe());
    await h.get("deploymentId-1");
    await g.deploymentGet("deploymentId-1");
    await h.delete("deploymentId-1");
    await g.deploymentDelete("deploymentId-1");
    await h.getStatistics("deploymentId-1");
    await g.deploymentStatistics("deploymentId-1");
    await h.getEmbedConfig("deploymentId-1");
    await g.deploymentGetEmbedConfig("deploymentId-1");
    await h.createAvatarSession("deploymentId-1");
    await g.deploymentAvatarSessionCreate("deploymentId-1");
    await h.endAvatarSession("deploymentId-1", "sessionId-1");
    await g.deploymentAvatarSessionEnd("deploymentId-1", "sessionId-1");
    await h.listDeploymentTemplates("deploymentId-1");
    await g.deploymentWhatsappTemplateList("deploymentId-1");
    await h.attachDeploymentTemplate("deploymentId-1", probe());
    await g.deploymentWhatsappTemplateAttach("deploymentId-1", probe());
    await h.detachDeploymentTemplate("deploymentId-1", "templateId-1");
    await g.deploymentWhatsappTemplateDetach("deploymentId-1", "templateId-1");
    await h.updateEmbedConfig("deploymentId-1", probe());
    await g.deploymentUpdateEmbedConfig("deploymentId-1", probe());
    await h.updateDeploymentTemplate("deploymentId-1", "templateId-1", probe());
    await g.deploymentWhatsappTemplateUpdate("deploymentId-1", "templateId-1", probe());
    await h.updateDeploymentTemplateSettings("deploymentId-1", probe());
    await g.deploymentWhatsappTemplateSettingsUpdate("deploymentId-1", probe());

    expect(hand.sent).toEqual([
      sentAs(
        "POST",
        "/deployments",
        '{"name":"n","type":"EMBED","settings":{"a":[1]},"phoneNumberId":"p-1"}'
      ),
      sentAs("PATCH", "/deployments/deploymentId-1", '{"apiKeyConnectionId":null}'),
      sentAs("GET", "/deployments?probe=1", null),
      sentAs("GET", "/deployments/deploymentId-1", null),
      sentAs("DELETE", "/deployments/deploymentId-1", null),
      sentAs("GET", "/deployments/deploymentId-1/statistics", null),
      sentAs("GET", "/deployments/deploymentId-1/embed-config", null),
      sentAs("POST", "/deployments/deploymentId-1/avatar-session", null),
      sentAs("POST", "/deployments/deploymentId-1/avatar-session/sessionId-1/end", null),
      sentAs("GET", "/deployments/deploymentId-1/whatsapp-templates", null),
      sentAs("POST", "/deployments/deploymentId-1/whatsapp-templates", '{"probe":1}'),
      sentAs("DELETE", "/deployments/deploymentId-1/whatsapp-templates/templateId-1", null),
      sentAs("PATCH", "/deployments/deploymentId-1/embed-config", '{"probe":1}'),
      sentAs("PATCH", "/deployments/deploymentId-1/whatsapp-templates/templateId-1", '{"probe":1}'),
      sentAs("PATCH", "/deployments/deploymentId-1/whatsapp-templates/settings", '{"probe":1}')
    ]);

    expect(gen.sent).toEqual(hand.sent);
  });

  it("workflows: every method delegated to a sub-resource class sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new WorkflowsResourceImpl(hand.http);
    const g = {
      batch: new V1WorkflowBatchImpl(gen.http),
      builder: new V1WorkflowBuilderImpl(gen.http),
      edges: new V1WorkflowEdgesImpl(gen.http),
      nodes: new V1WorkflowNodesImpl(gen.http),
      overview: new V1WorkflowOverviewImpl(gen.http),
      testing: new V1WorkflowTestingImpl(gen.http)
    };

    await h.listNodeTypes();
    await g.builder.workflowBuilderListNodeTypes();
    await h.getNodeTypeSchema("nodeType-1");
    await g.builder.workflowBuilderGetNodeTypeSchema("nodeType-1");
    await h.listPlatformListenerEvents();
    await g.builder.workflowBuilderListPlatformListenerEvents();
    await h.createNode("workflowId-1", probe());
    await g.nodes.workflowNodeCreate("workflowId-1", probe());
    await h.getNode("workflowId-1", "nodeId-1");
    await g.nodes.workflowNodeGet("workflowId-1", "nodeId-1");
    await h.deleteNode("workflowId-1", "nodeId-1");
    await g.nodes.workflowNodeDelete("workflowId-1", "nodeId-1");
    await h.replaceTrigger("workflowId-1", probe());
    await g.nodes.workflowNodeReplaceTrigger("workflowId-1", probe());
    await h.listBranches("workflowId-1", "nodeId-1");
    await g.nodes.workflowNodeListBranches("workflowId-1", "nodeId-1");
    await h.createBranch("workflowId-1", "nodeId-1", probe());
    await g.nodes.workflowNodeCreateBranch("workflowId-1", "nodeId-1", probe());
    await h.createEdge("workflowId-1", probe());
    await g.edges.workflowEdgeCreate("workflowId-1", probe());
    await h.getOverview("workflowId-1");
    await g.overview.workflowOverviewGet("workflowId-1");
    await h.layout("workflowId-1");
    await g.overview.workflowOverviewLayout("workflowId-1");
    await h.getAvailableVariables("workflowId-1", "nodeId-1");
    await g.overview.workflowOverviewGetAvailableVariables("workflowId-1", "nodeId-1");
    await h.getOutputFormat("workflowId-1", "nodeId-1");
    await g.overview.workflowOverviewGetOutputFormat("workflowId-1", "nodeId-1");
    await h.getWebhookTestPayload("workflowId-1", "nodeId-1");
    await g.testing.workflowTestingGetWebhookTestPayload("workflowId-1", "nodeId-1");
    await h.validate("workflowId-1");
    await g.overview.workflowOverviewValidate("workflowId-1");
    await h.testNode("workflowId-1", "nodeId-1", probe());
    await g.testing.workflowTestingTestNode("workflowId-1", "nodeId-1", probe());
    await h.testWorkflow("workflowId-1", probe());
    await g.testing.workflowTestingTestWorkflow("workflowId-1", probe());
    await h.getExecutionStatus("workflowId-1", "executionId-1");
    await g.testing.workflowTestingGetExecutionStatus("workflowId-1", "executionId-1");
    await h.getNodeExecutionResult("workflowId-1", "executionId-1", "nodeId-1");
    await g.testing.workflowTestingGetNodeExecutionResult(
      "workflowId-1",
      "executionId-1",
      "nodeId-1"
    );
    await h.stopExecution("workflowId-1", "executionId-1");
    await g.testing.workflowTestingStopExecution("workflowId-1", "executionId-1");
    await h.batch("workflowId-1", probe());
    await g.batch.workflowBatchExecute("workflowId-1", probe());
    await h.updateNode("workflowId-1", "nodeId-1", probe());
    await g.nodes.workflowNodeUpdate("workflowId-1", "nodeId-1", probe());
    await h.reloadProps("workflowId-1", "nodeId-1", probe());
    await g.nodes.workflowNodeReloadProps("workflowId-1", "nodeId-1", probe());
    await h.updateBranch("workflowId-1", "nodeId-1", "branchId-1", probe());
    await g.nodes.workflowNodeUpdateBranch("workflowId-1", "nodeId-1", "branchId-1", probe());

    expect(await h.deleteEdge("workflowId-1", "edgeId-1")).toBeUndefined();
    expect(await g.edges.workflowEdgeDelete("workflowId-1", "edgeId-1")).toBeUndefined();
    expect(await h.deleteBranch("workflowId-1", "nodeId-1", "branchId-1")).toBeUndefined();
    expect(
      await g.nodes.workflowNodeDeleteBranch("workflowId-1", "nodeId-1", "branchId-1")
    ).toBeUndefined();

    expect(hand.sent).toEqual([
      sentAs("GET", "/workflows/node-types", null),
      sentAs("GET", "/workflows/node-types/nodeType-1", null),
      sentAs("GET", "/workflows/platform-listener-events", null),
      sentAs("POST", "/workflows/workflowId-1/nodes", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1", null),
      sentAs("DELETE", "/workflows/workflowId-1/nodes/nodeId-1", null),
      sentAs("PUT", "/workflows/workflowId-1/trigger", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/branches", null),
      sentAs("POST", "/workflows/workflowId-1/nodes/nodeId-1/branches", '{"probe":1}'),
      sentAs("POST", "/workflows/workflowId-1/edges", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1/overview", null),
      sentAs("POST", "/workflows/workflowId-1/layout", null),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/available-variables", null),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/output-format", null),
      sentAs("GET", "/workflows/workflowId-1/nodes/nodeId-1/test-payload", null),
      sentAs("GET", "/workflows/workflowId-1/validate", null),
      sentAs("POST", "/workflows/workflowId-1/nodes/nodeId-1/test", '{"probe":1}'),
      sentAs("POST", "/workflows/workflowId-1/test", '{"probe":1}'),
      sentAs("GET", "/workflows/workflowId-1/executions/executionId-1", null),
      sentAs("GET", "/workflows/workflowId-1/executions/executionId-1/nodes/nodeId-1", null),
      sentAs("POST", "/workflows/workflowId-1/executions/executionId-1/stop", null),
      sentAs("POST", "/workflows/workflowId-1/batch", '{"probe":1}'),
      sentAs("PATCH", "/workflows/workflowId-1/nodes/nodeId-1", '{"probe":1}'),
      sentAs("POST", "/workflows/workflowId-1/nodes/nodeId-1/reload-props", '{"probe":1}'),
      sentAs("PATCH", "/workflows/workflowId-1/nodes/nodeId-1/branches/branchId-1", '{"probe":1}'),
      sentAs("DELETE", "/workflows/workflowId-1/edges/edgeId-1", null),
      sentAs("DELETE", "/workflows/workflowId-1/nodes/nodeId-1/branches/branchId-1", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });

  it("skills: every delegated method sends the same request", async () => {
    const hand = recordingHttp([]);
    const gen = recordingHttp([]);
    const h = new SkillsResourceImpl(hand.http);
    const g = new V1SkillsImpl(gen.http);
    const g2 = new V1ExternalToolsImpl(gen.http);
    const g3 = new V1ToolConnectionImpl(gen.http);

    await h.listWorkflows(probe());
    await g.skillsListWorkflows(probe());
    await h.getWorkflow("workflowId-1");
    await g.skillsGetWorkflow("workflowId-1");
    await h.listTasks(probe());
    await g.skillsListTasks(probe());
    await h.listCollections(probe());
    await g.skillsListCollections(probe());
    await h.getCollection("collectionId-1");
    await g.skillsGetCollection("collectionId-1");
    await h.listDocumentTemplates(probe());
    await g.skillsListDocumentTemplates(probe());
    await h.getDocumentTemplate("templateId-1");
    await g.skillsGetDocumentTemplate("templateId-1");
    await h.createDocumentTemplate(probe());
    await g.skillsCreateDocumentTemplate(probe());
    await h.uploadDocumentTemplateFile("templateId-1", new Blob(["z"]), "f.bin");
    await g.skillsUploadDocumentTemplateFile("templateId-1", new Blob(["z"]), "f.bin");
    await h.deleteDocumentTemplate("templateId-1");
    await g.skillsDeleteDocumentTemplate("templateId-1");
    await h.deleteTask("taskId-1");
    await g.skillsDeleteTask("taskId-1");
    await h.createCollection(probe());
    await g.skillsCreateCollection(probe());
    await h.listExternalTools(probe());
    await g2.skillsListExternalTools(probe());
    await h.getExternalTool("externalToolId-1");
    await g2.skillsGetExternalTool("externalToolId-1");
    await h.uploadExternalToolIcon("externalToolId-1", new Blob(["z"]), "f.bin");
    await g.skillsUploadExternalToolIcon("externalToolId-1", new Blob(["z"]), "f.bin");
    await h.testExternalTool("externalToolId-1", probe());
    await g2.skillsTestExternalTool("externalToolId-1", probe());
    await h.attachDocumentsToCollection("collectionId-1", probe());
    await g.skillsAttachCollectionDocuments("collectionId-1", probe());
    await h.generateDocumentTemplate("templateId-1", probe());
    await g.skillsGenerateDocumentTemplate("templateId-1", probe());
    await h.listCollectionDocuments("collectionId-1", probe());
    await g.skillsListCollectionDocuments("collectionId-1", probe());
    await h.removeCollectionDocument("collectionId-1", "documentId-1");
    await g.skillsRemoveCollectionDocument("collectionId-1", "documentId-1");
    await h.getCollectionStatistics("collectionId-1");
    await g.skillsGetCollectionStatistics("collectionId-1");
    await h.searchCollection("collectionId-1", probe());
    await g.skillsSearchCollection("collectionId-1", probe());
    await h.queryCollection("collectionId-1", probe());
    await g.skillsQueryCollection("collectionId-1", probe());
    await h.searchMultipleCollections(probe());
    await g.skillsSearchMultipleCollections(probe());
    await h.deleteCollection("collectionId-1");
    await g.skillsDeleteCollection("collectionId-1");
    await h.deleteCollection("collectionId-1", { deleteExclusiveDocuments: true });
    await g.skillsDeleteCollection("collectionId-1", { deleteExclusiveDocuments: true });
    await h.getTask("taskId-1");
    await g.skillsGetTask("taskId-1");
    await h.updateCollection("collectionId-1", probe());
    await g.skillsUpdateCollection("collectionId-1", probe());

    await h.createTask(probe());
    await g.skillsCreateTask(probe());
    await h.updateTask("taskId-1", probe());
    await g.skillsUpdateTask("taskId-1", probe());
    await h.executeTask("taskId-1", probe());
    await g.skillsExecuteTask("taskId-1", probe());
    await h.createExternalTool(probe());
    await g2.skillsCreateExternalTool(probe());
    await h.updateExternalToolAuth("externalToolId-1", probe());
    await g2.skillsUpdateExternalTool("externalToolId-1", { auth: probe() });
    await h.duplicateTask("taskId-1", probe());
    await g.skillsDuplicateTask("taskId-1", probe());
    await h.updateExternalTool("externalToolId-1", probe(), { force: true });
    await g2.skillsUpdateExternalTool("externalToolId-1", probe(), { force: "true" });
    await h.updateExternalTool("externalToolId-1", probe(), { force: false });
    await g2.skillsUpdateExternalTool("externalToolId-1", probe());
    await h.deleteExternalTool("externalToolId-1");
    await g2.skillsDeleteExternalTool("externalToolId-1");
    await h.deleteExternalTool("externalToolId-1", { force: true });
    await g2.skillsDeleteExternalTool("externalToolId-1", { force: "true" });
    await h.initiateClientCredentials("externalToolId-1", "ops");
    await g3.toolConnectionInitiateClientCredentials("externalToolId-1", { name: "ops" });
    await h.initiateClientCredentials("externalToolId-1");
    await g3.toolConnectionInitiateClientCredentials("externalToolId-1");

    expect(hand.sent).toEqual([
      sentAs("GET", "/skills/workflows?probe=1", null),
      sentAs("GET", "/skills/workflows/workflowId-1", null),
      sentAs("GET", "/skills/tasks?probe=1", null),
      sentAs("GET", "/skills/collections?probe=1", null),
      sentAs("GET", "/skills/collections/collectionId-1", null),
      sentAs("GET", "/skills/document-templates?probe=1", null),
      sentAs("GET", "/skills/document-templates/templateId-1", null),
      sentAs("POST", "/skills/document-templates", '{"probe":1}'),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/skills/document-templates/templateId-1/upload-file",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      },
      sentAs("DELETE", "/skills/document-templates/templateId-1", null),
      sentAs("DELETE", "/skills/tasks/taskId-1", null),
      sentAs("POST", "/skills/collections", '{"probe":1}'),
      sentAs("GET", "/skills/external-tools?probe=1", null),
      sentAs("GET", "/skills/external-tools/externalToolId-1", null),
      {
        method: "POST",
        url: "https://example.invalid/api/public/v1/skills/external-tools/externalToolId-1/upload-icon",
        body: null,
        formKeys: ["file"],
        credential: "api-key"
      },
      sentAs("POST", "/skills/external-tools/externalToolId-1/test", '{"probe":1}'),
      sentAs("POST", "/skills/collections/collectionId-1/documents", '{"probe":1}'),
      sentAs("POST", "/skills/document-templates/templateId-1/generate", '{"probe":1}'),
      sentAs("GET", "/skills/collections/collectionId-1/documents?probe=1", null),
      sentAs("DELETE", "/skills/collections/collectionId-1/documents/documentId-1", null),
      sentAs("GET", "/skills/collections/collectionId-1/statistics", null),
      sentAs("POST", "/skills/collections/collectionId-1/search", '{"probe":1}'),
      sentAs("POST", "/skills/collections/collectionId-1/query", '{"probe":1}'),
      sentAs("POST", "/skills/collections/search", '{"probe":1}'),
      sentAs("DELETE", "/skills/collections/collectionId-1", null),
      sentAs("DELETE", "/skills/collections/collectionId-1?deleteExclusiveDocuments=true", null),
      sentAs("GET", "/skills/tasks/taskId-1", null),
      sentAs("PATCH", "/skills/collections/collectionId-1", '{"probe":1}'),
      sentAs("POST", "/skills/tasks", '{"probe":1}'),
      sentAs("PATCH", "/skills/tasks/taskId-1", '{"probe":1}'),
      sentAs("POST", "/skills/tasks/taskId-1/execute", '{"probe":1}'),
      sentAs("POST", "/skills/external-tools", '{"probe":1}'),
      sentAs("PATCH", "/skills/external-tools/externalToolId-1", '{"auth":{"probe":1}}'),
      sentAs("POST", "/skills/tasks/taskId-1/duplicate", '{"probe":1}'),
      sentAs("PATCH", "/skills/external-tools/externalToolId-1?force=true", '{"probe":1}'),
      sentAs("PATCH", "/skills/external-tools/externalToolId-1", '{"probe":1}'),
      sentAs("DELETE", "/skills/external-tools/externalToolId-1", null),
      sentAs("DELETE", "/skills/external-tools/externalToolId-1?force=true", null),
      sentAs("POST", "/tools/externalToolId-1/initiate-client-credentials?name=ops", null),
      sentAs("POST", "/tools/externalToolId-1/initiate-client-credentials", null)
    ]);
    expect(gen.sent).toEqual(hand.sent);
  });
});
