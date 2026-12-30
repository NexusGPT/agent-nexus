import type { DeprecationNotice } from "./deprecation";
import { NexusError } from "./errors";
import { HttpClient, type RetryNotice } from "./http-client";
import {
  DEFAULT_NEXUS_BASE_URL,
  isNexusRegion,
  NEXUS_REGION_BASE_URLS,
  NEXUS_REGIONS,
  type NexusRegion
} from "./regions";
import { AgentCollectionsResource } from "./resources/agent-collections";
import { AgentsResource } from "./resources/agents";
import { AnalyticsResource } from "./resources/analytics";
import { ApiKeyConnectionsResource } from "./resources/api-key-connections";
import { AssetsResource } from "./resources/assets";
import { AvatarsResource } from "./resources/avatars";
import { ChannelsResource } from "./resources/channels";
import { ChatResource } from "./resources/chat";
import { CloudImportsResource } from "./resources/cloud-imports";
import { ConversationsResource } from "./resources/conversations";
import { CredentialsResource } from "./resources/credentials";
import { CueTranscriptsResource } from "./resources/cue-transcripts";
import { CustomModelsResource } from "./resources/custom-models";
import { CustomersResource } from "./resources/customers";
import { DeploymentFoldersResource } from "./resources/deployment-folders";
import { DeploymentProfileResource } from "./resources/deployment-profile";
import { DeploymentsResource } from "./resources/deployments";
import { DocsResource } from "./resources/docs";
import { DocumentTemplateFoldersResource } from "./resources/document-template-folders";
import { DocumentsResource } from "./resources/documents";
import { EmulatorResource } from "./resources/emulator";
import { EvaluationsResource } from "./resources/evaluations";
import { ExecutionGuardResource } from "./resources/execution-guard";
import { FeatureFlagsResource } from "./resources/feature-flags";
import { FoldersResource } from "./resources/folders";
import { GoldenConversationsResource } from "./resources/golden-conversations";
import { HtmlMessageTemplatesResource } from "./resources/html-message-templates";
import { IssuesResource } from "./resources/issues";
import { KnownIssuesResource } from "./resources/known-issues";
import { McpServersResource } from "./resources/mcp-servers";
import { MeResource } from "./resources/me";
import { ModelsResource } from "./resources/models";
import { PermissionsResource } from "./resources/permissions";
import { PhoneNumbersResource } from "./resources/phone-numbers";
import { PromptAssistantResource } from "./resources/prompt-assistant";
import { PromptEvalRunsResource } from "./resources/prompt-eval-runs";
import { PromptVariantsResource } from "./resources/prompt-variants";
import { RolesResource } from "./resources/roles";
import { ScoresResource } from "./resources/scores";
import { SkillFoldersResource } from "./resources/skill-folders";
import { SkillsResource } from "./resources/skills";
import { TicketsResource } from "./resources/tickets";
import { ToolConnectionResource } from "./resources/tool-connection";
import { ToolDiscoveryResource } from "./resources/tool-discovery";
import { TracingResource } from "./resources/tracing";
import { TracksResource } from "./resources/tracks";
import { UserGroupsResource } from "./resources/user-groups";
import { VaultResource } from "./resources/vault";
import { WorkflowExecutionsResource } from "./resources/workflow-executions";
import { WorkflowsResource } from "./resources/workflows";
import { WorkspacesResource } from "./resources/workspaces";
import type { ContractReporter, RouteShapeManifest } from "./response-contract";
import { V1Api } from "./v1/resources.generated";

// ============================================================================
// Client options
// ============================================================================

export interface NexusClientOptions {
  /**
   * API key for authentication. Falls back to `NEXUS_API_KEY` env var.
   * Generate one in the Nexus dashboard under Settings > API Keys.
   */
  apiKey?: string;

  /**
   * Base URL of the Nexus API. Wins over `region` and over the `NEXUS_BASE_URL`
   * env var; with none of the three set the client targets the EU deployment,
   * `https://api.nexusgpt.io`.
   *
   * Precedence: `baseUrl` > `region` > `NEXUS_BASE_URL` > the EU default.
   */
  baseUrl?: string;

  /**
   * The Nexus deployment to target by name — `"eu"` (`https://api.nexusgpt.io`)
   * or `"us"` (`https://api.us.gpt.nexus`). See `NEXUS_REGION_BASE_URLS`.
   *
   * Ignored when `baseUrl` is also passed; wins over `NEXUS_BASE_URL`. A name
   * the table does not hold is refused with a `NexusError` rather than
   * resolved to the default deployment.
   */
  region?: NexusRegion;

  /**
   * Custom `fetch` implementation (e.g., for testing or non-standard runtimes).
   * Defaults to the global `fetch`.
   */
  fetch?: typeof globalThis.fetch;

  /**
   * Organization to act on when authenticating with a personal (cross-org)
   * token — a single token usable across every org the user belongs to. Sent
   * as the `organization-id` header on every request. Falls back to the
   * `NEXUS_ORGANIZATION_ID` env var. See NEX-2474.
   *
   * An ORG-SCOPED key carries its own organization and cannot select another:
   * this value is accepted while it matches that org, and a mismatch is refused
   * with `ORG_SCOPED_KEY_ORG_MISMATCH` (403) rather than served from the key's
   * own org, so a request about one tenant can never be answered with another
   * tenant's data (NEX-3175).
   */
  organizationId?: string;

  /**
   * Additional headers sent with every request.
   */
  defaultHeaders?: Record<string, string>;

  /**
   * How many times a retryable failure may be replayed, on top of the first
   * attempt. `0` disables retrying.
   *
   * @see HttpClientOptions.maxRetries
   */
  maxRetries?: number;

  /**
   * Ceiling on the SUM of every wait in one request's retry sequence, in
   * milliseconds.
   *
   * This is what bounds a `Retry-After` the server states. A stated wait larger
   * than the budget is reported to the caller with the real number rather than
   * silently capped or silently honoured.
   *
   * @see HttpClientOptions.maxTotalRetryWaitMs
   */
  maxTotalRetryWaitMs?: number;

  /**
   * Called before each retry wait, so a caller can tell a user that a slow
   * command is waiting rather than hung.
   *
   * Forwarded to the transport. The SDK never writes anywhere itself — the
   * consumer decides where a notice goes, which for the CLI is stderr, so a
   * `--json` document on stdout stays a single parseable value.
   *
   * @see HttpClientOptions.onRetry
   */
  onRetry?: (notice: RetryNotice) => void;

  /**
   * Called when a response carries `Deprecation` and/or `Sunset`, so an
   * embedding application learns that a route it depends on is being removed
   * while it still has the lead time those headers exist to give it.
   *
   * Forwarded to the transport, which observes it once per response for every
   * resource on this client. The SDK writes nothing itself and a throw from the
   * callback is swallowed.
   *
   * 🔴 No notice means the response said nothing — never that the route is
   * current. A guard rejection (401, 429) answers with neither header.
   *
   * @see HttpClientOptions.onDeprecation
   */
  onDeprecation?: (notice: DeprecationNotice) => void;

  /**
   * Request timeout in milliseconds, applied to EVERY request.
   *
   * Leave it unset and each operation gets the deadline it needs:
   * `DEFAULT_REQUEST_TIMEOUT_MS` (30 s) for an ordinary read or write, and
   * `LONG_RUNNING_TIMEOUT_MS` (10 min) for the routes that run a model before
   * they can answer — `skills.executeTask`, `workflows.testWorkflow`, and the
   * rest of that set.
   *
   * Setting it OVERRIDES those, long-running routes included. That is what the
   * CLI's global `--timeout <seconds>` flag needs, and it is why a value here
   * should be a deliberate ceiling rather than a defensive default: a 30 s
   * value reinstates NEX-2492 for every generation that legitimately takes
   * longer.
   */
  timeout?: number;

  /**
   * Notified of what each read's payload had to say about itself, against the
   * shape its route publishes in the v1 contract. See `./response-contract.ts`.
   *
   * Installing one turns the check ON; with none, nothing is checked and this
   * client behaves exactly as it did before. It NEVER changes what a call
   * returns — a mismatch is described and the payload handed back untouched.
   *
   * A reporter alone checks nothing. {@link responseContract} is what it is
   * checked against.
   */
  onResponseContract?: ContractReporter;

  /**
   * The manifest {@link onResponseContract} scores payloads against.
   *
   * ```ts
   * import { V1_RESPONSE_CONTRACT } from "@agent-nexus/sdk/v1-response-contract";
   * ```
   *
   * Supplied rather than bundled, so a consumer with no reporter never receives
   * the table. `./v1-response-contract.ts` has the reasoning; `HttpClientOptions`
   * has what happens when a reporter is installed without one.
   */
  responseContract?: RouteShapeManifest;
}

// ============================================================================
// Env helpers (isomorphic-safe)
// ============================================================================

function getEnv(key: string): string | undefined {
  try {
    return typeof process !== "undefined" ? process.env[key] : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The first PRESENT candidate, or the fallback.
 *
 * `??` is wrong for anything read out of the environment. An environment
 * variable that is SET AND EMPTY is `""`, not `undefined` — `NEXUS_BASE_URL=` in
 * a `.env`, or `export NEXUS_BASE_URL=$SOMETHING_UNSET`, both produce it — and
 * `""` is not nullish, so it WINS a `??` chain and the default beside it is
 * unreachable.
 *
 * Declared here rather than imported from `@nexusgpt/types`, which owns
 * `firstNonBlankOr`. This package publishes standalone with tsup's
 * `skipNodeModulesBundle: true` and holds `@nexusgpt/types` as a devDependency, so
 * an import would emit a CommonJS require for that package into a bundle whose
 * `dependencies` do not contain it: installs fine, throws on first call. Do not
 * replace this with the shared helper.
 *
 * The require call is described rather than written out, matching the CLI's
 * copy of this helper — its sibling gate greps source text for that import and
 * cannot tell a prose example from a real one.
 */
function firstNonBlankOr(candidates: readonly (string | undefined)[], fallback: string): string {
  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim().length > 0) return candidate;
  }
  return fallback;
}

/**
 * The API host `region` names, or `undefined` when no region was passed.
 *
 * 🔴 AN UNKNOWN NAME IS REFUSED, NEVER RESOLVED. The option is typed, but a
 * JavaScript caller or a value read from configuration reaches here untyped,
 * and falling through to the EU default would send a caller who asked for
 * another deployment to this one with nothing on screen saying so.
 */
function regionBaseUrl(region: string | undefined): string | undefined {
  if (region === undefined) return undefined;
  if (isNexusRegion(region)) return NEXUS_REGION_BASE_URLS[region];
  throw new NexusError(
    `Unknown region "${region}". Accepted: ${NEXUS_REGIONS.join(", ")}. ` +
      "Pass `baseUrl` instead to target any other host."
  );
}

// ============================================================================
// NexusClient
// ============================================================================

/**
 * Main entry point for the Nexus SDK.
 *
 * ```ts
 * import { NexusClient } from "@agent-nexus/sdk";
 *
 * const client = new NexusClient({ apiKey: "nxs_..." });
 *
 * // Agents
 * const { data: agents } = await client.agents.list();
 * const agent = await client.agents.create({ firstName: "A", lastName: "B", role: "Assistant" });
 *
 * // Agent tools (sub-resource)
 * const tools = await client.agents.tools.list(agent.id);
 *
 * // Prompt versions (sub-resource)
 * const { data: versions } = await client.agents.versions.list(agent.id);
 *
 * // Folders
 * const { folders } = await client.folders.list();
 *
 * // Tool discovery (search, detail, credentials, dynamic options, skills, test)
 * const results = await client.tools.search({ q: "gmail" });
 * const detail = await client.tools.get(results.tools[0].id);
 * ```
 */
export class NexusClient {
  /** Manage agents, their tool configurations, and prompt versions. */
  public readonly agents: AgentsResource;

  /** Search Nexus product documentation. */
  public readonly docs: DocsResource;

  /** Host public files/media and get stable, permanent public URLs. */
  public readonly assets: AssetsResource;

  /** Create documents via file upload, text, website, or Google Sheet import. */
  public readonly documents: DocumentsResource;

  /** Manage folders and agent-folder assignments. */
  public readonly folders: FoldersResource;

  /** Read the open operational issues affecting the organization. */
  public readonly issues: IssuesResource;

  /** Read what this Nexus deployment offers: profile, vendor selection, feature state. */
  public readonly deploymentProfile: DeploymentProfileResource;

  /** Read or switch the organization's AI kill switch. */
  public readonly executionGuard: ExecutionGuardResource;

  /** Read the feature flags in force for the caller. */
  public readonly featureFlags: FeatureFlagsResource;

  /** Read the platform issues published against a CLI route. */
  public readonly knownIssues: KnownIssuesResource;

  /** Get organization info for the current API key. */
  public readonly me: MeResource;

  /** List available AI models for agents. */
  public readonly models: ModelsResource;

  /** Manage custom AI models with OpenAI-compatible endpoints. */
  public readonly customModels: CustomModelsResource;

  /** Discover marketplace tools, resolve dynamic options, list skills, and test configured tools. */
  public readonly tools: ToolDiscoveryResource;

  /** Browse workflows, AI tasks, collections, and document templates. */
  public readonly skills: SkillsResource;

  /** Manage workflows, nodes, edges, and test executions. */
  public readonly workflows: WorkflowsResource;

  /** Manage workspaces (shared file drives) and browse their files. */
  public readonly workspaces: WorkspacesResource;

  /** Connect tools via OAuth or HTTP credentials. */
  public readonly toolConnection: ToolConnectionResource;

  /** Deploy agents to channels (web widget, WhatsApp, Telegram, etc.). */
  public readonly deployments: DeploymentsResource;

  /** Test deployments with the emulator — sessions, messages, and replayable scenarios. */
  public readonly emulator: EmulatorResource;

  /** Organize deployments into folders. */
  public readonly deploymentFolders: DeploymentFoldersResource;

  /** Organize document templates into folders. */
  public readonly documentTemplateFolders: DocumentTemplateFoldersResource;

  /** Author and render agent-filled HTML message templates for the embed. */
  public readonly htmlMessageTemplates: HtmlMessageTemplatesResource;

  /** Organization analytics and metrics. */
  public readonly analytics: AnalyticsResource;

  /** Attach knowledge collections to agents. */
  public readonly agentCollections: AgentCollectionsResource;

  /** View and debug workflow execution history. */
  public readonly workflowExecutions: WorkflowExecutionsResource;

  /** Evaluate and benchmark AI tasks. */
  public readonly evaluations: EvaluationsResource;

  /** Import documents from Google Drive, SharePoint, Notion. */
  public readonly cloudImports: CloudImportsResource;

  /** Chat with AI to generate high-quality prompts for agents and AI tasks. */
  public readonly promptAssistant: PromptAssistantResource;

  /** Prompt variants: branch-based prompt versioning — fork, save, promote to Main, compare, graph. */
  public readonly promptVariants: PromptVariantsResource;
  public readonly goldenConversations: GoldenConversationsResource;

  /** Prompt eval runs: variants x golden checkpoints, judged. 🔴 Runs the agent live and costs money. */
  public readonly promptEvalRuns: PromptEvalRunsResource;

  /** Organize workflows and AI tasks into skill folders. */
  public readonly skillFolders: SkillFoldersResource;

  /** Search, buy, and manage phone numbers for SMS/Voice deployments. */
  public readonly phoneNumbers: PhoneNumbersResource;

  /** Create and manage support tickets. */
  public readonly tickets: TicketsResource;

  /**
   * OUTBOUND MCP: this organization's OWN connected MCP servers, and one call
   * against one approved tool.
   *
   * 🔴 THE DIRECTION IN WHICH NEXUS IS THE MCP CLIENT. `POST /public/v1/mcp` —
   * singular — is the opposite one, where Nexus IS the server; it has no resource
   * here because `@agent-nexus/mcp-server` forwards its JSON-RPC envelope
   * directly. The two differ by one plural, so nothing but this sentence tells a
   * reader which they are holding.
   *
   * Only an APPROVED tool is callable, and `callTool` dials a third party with
   * this organization's stored credential — see {@link McpServersResource}.
   */
  public readonly mcpServers: McpServersResource;

  /** Set up deployment channels: connections, phone numbers, WhatsApp senders, and setup orchestrator. */
  public readonly channels: ChannelsResource;

  /**
   * The headless chat surface — mint a browser session, then stream a turn.
   *
   * Two hops on purpose: `createSession` spends the ORG API KEY and belongs on a
   * server; `stream` / `streamRaw` spend the SESSION TOKEN and send no api-key
   * at all. See {@link ChatResource}.
   */
  public readonly chat: ChatResource;

  /** View LLM traces, generations, analytics, and export data. */
  public readonly tracing: TracingResource;

  /**
   * Tracks: the ready set, sections, tasks, agents, the diary, memory and events.
   *
   * 🔴 Every task read carries a collision BANNER as its first field, and it is
   * the only place the take-it-over instruction lives. Nothing in this domain
   * locks or refuses a second worker.
   */
  public readonly tracks: TracksResource;

  /**
   * Scores: attach a measured value to a scorable entity, and read one entity's scores.
   *
   * 🔴 Append-only from out here, and `emitterType` is NOT settable — every
   * public write is stamped `CUSTOM_KPI` server-side so an external caller
   * cannot forge a judge or CSAT score.
   */
  public readonly scores: ScoresResource;

  /** Read and bulk-export full Cue conversation transcripts, including subagent traces. */
  public readonly cueTranscripts: CueTranscriptsResource;

  /** List, search, and manage inbox conversations, messages, and assignments. */
  public readonly conversations: ConversationsResource;

  /** Manage credentials and access cards for enterprise credential inventory. */
  public readonly credentials: CredentialsResource;

  /** Create API key connections (e.g. SLACK_BOT bot tokens) for deployments. */
  public readonly apiKeyConnections: ApiKeyConnectionsResource;

  /** Manage CRM customers. */
  public readonly customers: CustomersResource;

  /** Share resources: read a resource's access list, grant and revoke, and read org visibility settings. */
  public readonly permissions: PermissionsResource;

  /** Manage user groups — the `group` principal a permission grant names. */
  public readonly userGroups: UserGroupsResource;

  /**
   * Roles — which Role holds a system, who is in it, what it reaches, and how
   * much of its work is automated.
   *
   * ⚠️ `attachSystem` MOVES a system off whatever Role held it, and `delete`
   * orphans every system a Role held. Read `RolesResource`'s header before any
   * write here.
   */
  public readonly roles: RolesResource;

  /**
   * Video avatars: list the faces in the organization's own Runway project that
   * a deployment's voice call can be shown with.
   *
   * Starting and ending an avatar call is on `deployments`
   * (`createAvatarSession` / `endAvatarSession`), because a call belongs to a
   * deployment.
   */
  public readonly avatars: AvatarsResource;

  /**
   * Vault: the organization's own provider keys (its model keys, and the Runway
   * and LiveKit keys the live video avatar runs on).
   *
   * 🔴 Write-only for values: a secret goes in through `setSecret` and no method
   * returns it, whole or masked. A write moves the whole organization's use of
   * that provider onto the new key. See {@link VaultResource}.
   */
  public readonly vault: VaultResource;

  /**
   * Every Public API v1 route as a typed method, GENERATED from the contract —
   * `client.v1.<contract file>.<route>()`, e.g. `client.v1.analyticsReports.analyticsReportCreate(body)`.
   *
   * A route the server adds reaches this namespace on the next regeneration with
   * no hand-written step, which is why it can be ahead of the hand-written
   * resources above. Where both exist, they call the same route.
   */
  public readonly v1: V1Api;

  constructor(opts: NexusClientOptions = {}) {
    const apiKey = opts.apiKey ?? getEnv("NEXUS_API_KEY");
    if (!apiKey) {
      throw new NexusError(
        "No API key provided. Pass `apiKey` in options or set the NEXUS_API_KEY environment variable."
      );
    }

    // NOT `??`. A blank `NEXUS_BASE_URL` is a real and common shape, and under
    // `??` it made every request target the empty string while the documented
    // default sat unreachable one operand to the right.
    //
    // The two chains beside this one are deliberately left as `??`: `apiKey`
    // is followed by `if (!apiKey) throw` and `organizationId` by a truthiness
    // test, so a blank is already caught in both.
    //
    // The order IS the precedence: an explicit `baseUrl`, then the named
    // `region`, then the env var, then the EU default. `regions.ts` states why.
    const baseUrl = firstNonBlankOr(
      [opts.baseUrl, regionBaseUrl(opts.region), getEnv("NEXUS_BASE_URL")],
      DEFAULT_NEXUS_BASE_URL
    );

    // Personal (cross-org) tokens select their acting org via the
    // `organization-id` header; merge it ahead of any explicit defaultHeaders.
    const organizationId = opts.organizationId ?? getEnv("NEXUS_ORGANIZATION_ID");
    const defaultHeaders = {
      ...(organizationId ? { "organization-id": organizationId } : {}),
      ...opts.defaultHeaders
    };

    const http = new HttpClient({
      baseUrl,
      apiKey,
      fetch: opts.fetch,
      defaultHeaders,
      timeout: opts.timeout,
      maxRetries: opts.maxRetries,
      maxTotalRetryWaitMs: opts.maxTotalRetryWaitMs,
      onRetry: opts.onRetry,
      onDeprecation: opts.onDeprecation,
      onResponseContract: opts.onResponseContract,
      responseContract: opts.responseContract
    });

    this.agents = new AgentsResource(http);
    this.docs = new DocsResource(http);
    this.assets = new AssetsResource(http);
    this.documents = new DocumentsResource(http);
    this.folders = new FoldersResource(http);
    this.issues = new IssuesResource(http);
    this.deploymentProfile = new DeploymentProfileResource(http);
    this.executionGuard = new ExecutionGuardResource(http);
    this.featureFlags = new FeatureFlagsResource(http);
    this.knownIssues = new KnownIssuesResource(http);
    this.me = new MeResource(http);
    this.models = new ModelsResource(http);
    this.customModels = new CustomModelsResource(http);
    this.tools = new ToolDiscoveryResource(http);
    this.skills = new SkillsResource(http);
    this.workflows = new WorkflowsResource(http);
    this.workspaces = new WorkspacesResource(http);
    this.toolConnection = new ToolConnectionResource(http);
    this.deployments = new DeploymentsResource(http);
    this.emulator = new EmulatorResource(http);
    this.deploymentFolders = new DeploymentFoldersResource(http);
    this.documentTemplateFolders = new DocumentTemplateFoldersResource(http);
    this.htmlMessageTemplates = new HtmlMessageTemplatesResource(http);
    this.analytics = new AnalyticsResource(http);
    this.agentCollections = new AgentCollectionsResource(http);
    this.workflowExecutions = new WorkflowExecutionsResource(http);
    this.evaluations = new EvaluationsResource(http);
    this.cloudImports = new CloudImportsResource(http);
    this.promptAssistant = new PromptAssistantResource(http);
    this.promptVariants = new PromptVariantsResource(http);
    this.goldenConversations = new GoldenConversationsResource(http);
    this.promptEvalRuns = new PromptEvalRunsResource(http);
    this.skillFolders = new SkillFoldersResource(http);
    this.phoneNumbers = new PhoneNumbersResource(http);
    this.tickets = new TicketsResource(http);
    this.mcpServers = new McpServersResource(http);
    this.channels = new ChannelsResource(http);
    this.chat = new ChatResource(http);
    this.tracing = new TracingResource(http);
    this.tracks = new TracksResource(http);
    this.scores = new ScoresResource(http);
    this.cueTranscripts = new CueTranscriptsResource(http);
    this.conversations = new ConversationsResource(http);
    this.credentials = new CredentialsResource(http);
    this.apiKeyConnections = new ApiKeyConnectionsResource(http);
    this.customers = new CustomersResource(http);
    this.permissions = new PermissionsResource(http);
    this.userGroups = new UserGroupsResource(http);
    this.roles = new RolesResource(http);
    this.avatars = new AvatarsResource(http);
    this.vault = new VaultResource(http);
    this.v1 = new V1Api(http);
  }
}
