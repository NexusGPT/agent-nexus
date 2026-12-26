// GENERATED FILE — DO NOT EDIT.
// Regenerate with: pnpm --filter @agent-nexus/sdk run gen:v1
//
// The Public API v1 writes that remember an `Idempotency-Key`, rendered from the descriptors
// that declare `idempotencyKey: "replayed"`.
// `scripts/v1-sdk.codegen.test.ts` refuses a stale copy.

export const IDEMPOTENT_WRITES: readonly string[] = [
  "PATCH /agents/:agentId",
  "PATCH /deployments/:deploymentId",
  "PATCH /deployments/:deploymentId/embed-config",
  "PATCH /deployments/:deploymentId/whatsapp-templates/:templateId",
  "PATCH /deployments/:deploymentId/whatsapp-templates/settings",
  "PATCH /workflows/:workflowId",
  "POST /agents",
  "POST /agents/:agentId/duplicate",
  "POST /agents/:agentId/favorite",
  "POST /agents/:agentId/generate-profile-picture",
  "POST /agents/:agentId/pause",
  "POST /agents/:agentId/resume",
  "POST /deployments",
  "POST /deployments/:deploymentId/avatar-session/:sessionId/end",
  "POST /deployments/:deploymentId/whatsapp-templates",
  "POST /emulator/:deploymentId/sessions",
  "POST /emulator/:deploymentId/sessions/:sessionId/messages",
  "POST /emulator/scenarios",
  "POST /emulator/scenarios/:scenarioId/replay",
  "POST /phone-numbers/buy",
  "POST /workflows",
  "POST /workflows/:workflowId/duplicate",
  "POST /workflows/:workflowId/publish",
  "POST /workflows/:workflowId/unpublish"
];
