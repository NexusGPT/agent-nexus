// GENERATED FILE — DO NOT EDIT.
// Regenerate with: pnpm --filter @agent-nexus/sdk run gen:v1
//
// The error codes a Public API v1 route can answer with, rendered from
// `V1_ERROR_CODES` in `@nexusgpt/types/public-api-v1`.
// `scripts/v1-sdk.codegen.test.ts` refuses a stale copy.

/**
 * The error codes the API answers with, each with its HTTP status and what it means. The
 * server can answer with a code this version of the SDK does not list.
 */
export const NEXUS_ERROR_CODES = {
  /** 401 — The request names no acting user, and this operation needs one. */
  ACTOR_REQUIRED: { status: 401, meaning: "The request names no acting user, and this operation needs one." },
  /** 404 — The agent was deleted. Stop retrying this id. */
  AGENT_DELETED: { status: 404, meaning: "The agent was deleted. Stop retrying this id." },
  /** 400 — The agent's model has no code interpreter, so no workspace can be attached to it. */
  AGENT_MODEL_NOT_CODE_INTERPRETER: { status: 400, meaning: "The agent's model has no code interpreter, so no workspace can be attached to it." },
  /** 404 — No such agent in this organization. */
  AGENT_NOT_FOUND: { status: 404, meaning: "No such agent in this organization." },
  /** 404 — No such agent in this organization. */
  AGENT_NOT_IN_ORG: { status: 404, meaning: "No such agent in this organization." },
  /** 409 — Only a paused agent can be resumed. The message names the agent's status. */
  AGENT_NOT_PAUSED: { status: 409, meaning: "Only a paused agent can be resumed. The message names the agent's status." },
  /** 409 — Only a published agent can be paused. The message names the agent's status. */
  AGENT_NOT_PUBLISHED: { status: 409, meaning: "Only a published agent can be paused. The message names the agent's status." },
  /** 403 — The route returns an organization-wide credential, which an agent's own skill key may not read. Use a key you hold yourself. */
  AGENT_SKILL_KEY_DENIED: { status: 403, meaning: "The route returns an organization-wide credential, which an agent's own skill key may not read. Use a key you hold yourself." },
  /** 409 — The phone number was already released. */
  ALREADY_RELEASED: { status: 409, meaning: "The phone number was already released." },
  /** 400 — A mock input matches both a node id and a variable name. Key it by the node id. */
  AMBIGUOUS_MOCK_INPUT: { status: 400, meaning: "A mock input matches both a node id and a variable name. Key it by the node id." },
  /** 503 — Raw SQL analytics is switched off for now. Use the structured query endpoint instead. */
  ANALYTICS_RAW_SQL_DISABLED: { status: 503, meaning: "Raw SQL analytics is switched off for now. Use the structured query endpoint instead." },
  /** 401 — The API key is past its expiry date. Create a new one. */
  API_KEY_EXPIRED: { status: 401, meaning: "The API key is past its expiry date. Create a new one." },
  /** 401 — The API key's owner left its organization, so the key stopped working. An organization admin must create a new one. */
  API_KEY_OWNER_NOT_MEMBER: { status: 401, meaning: "The API key's owner left its organization, so the key stopped working. An organization admin must create a new one." },
  /** 401 — A signed-in browser session was sent to a route that takes an API key. */
  API_KEY_REQUIRED: { status: 401, meaning: "A signed-in browser session was sent to a route that takes an API key." },
  /** 401 — The connection to the provider expired. Connect it again. */
  AUTH_EXPIRED: { status: 401, meaning: "The connection to the provider expired. Connect it again." },
  /** 401 — The provider refused the connection's credentials. Connect it again. */
  AUTH_INVALID: { status: 401, meaning: "The provider refused the connection's credentials. Connect it again." },
  /** 424 — The organization has no usable key for a provider the avatar needs. `details.missing` names which. */
  AVATAR_PROVIDER_NOT_CONFIGURED: { status: 424, meaning: "The organization has no usable key for a provider the avatar needs. `details.missing` names which." },
  /** 400 — The request was refused for the reason in the message. */
  BAD_REQUEST: { status: 400, meaning: "The request was refused for the reason in the message." },
  /** 400 — The batch defines branches on a node that does not branch. */
  BATCH_BRANCHES_ON_NON_BRANCHING: { status: 400, meaning: "The batch defines branches on a node that does not branch." },
  /** 400 — Two nodes of the batch share a label. */
  BATCH_DUPLICATE_LABEL: { status: 400, meaning: "Two nodes of the batch share a label." },
  /** 400 — Two items of the batch share a ref. */
  BATCH_DUPLICATE_REF: { status: 400, meaning: "Two items of the batch share a ref." },
  /** 409 — The workflow already has a node with that label and another type. */
  BATCH_LABEL_CONFLICT: { status: 409, meaning: "The workflow already has a node with that label and another type." },
  /** 400 — The batch sets a trigger type and the workflow has no trigger node. */
  BATCH_NO_TRIGGER_NODE: { status: 400, meaning: "The batch sets a trigger type and the workflow has no trigger node." },
  /** 400 — The batch uses a ref that none of its items defines. */
  BATCH_UNRESOLVED_REF: { status: 400, meaning: "The batch uses a ref that none of its items defines." },
  /** 400 — A branching node's type cannot change while it holds rules. Clear them in the same request. */
  BRANCHING_TYPE_LOCKED: { status: 400, meaning: "A branching node's type cannot change while it holds rules. Clear them in the same request." },
  /** 409 — Another branch of this node already has that name. */
  BRANCH_DUPLICATE_NAME: { status: 409, meaning: "Another branch of this node already has that name." },
  /** 400 — Branches exist only on a branching node. */
  BRANCH_NODE_NOT_BRANCHING: { status: 400, meaning: "Branches exist only on a branching node." },
  /** 404 — No such branch on this node. */
  BRANCH_NOT_FOUND: { status: 404, meaning: "No such branch on this node." },
  /** 409 — The conversation could not be created. */
  CHAT_ROOM_NOT_CREATABLE: { status: 409, meaning: "The conversation could not be created." },
  /** 400 — A code workspace cannot hold a git reference. */
  CODE_WORKSPACE_CANNOT_HOLD_REFERENCE: { status: 400, meaning: "A code workspace cannot hold a git reference." },
  /** 403 — A code workspace shows a git project. Push to that project to change its files. */
  CODE_WORKSPACE_READ_ONLY: { status: 403, meaning: "A code workspace shows a git project. Push to that project to change its files." },
  /** 400 — A code workspace can only be attached in read mode. */
  CODE_WORKSPACE_READ_WRITE_NOT_ALLOWED: { status: 400, meaning: "A code workspace can only be attached in read mode." },
  /** 409 — The collection holds documents the caller cannot access, so nothing was deleted. */
  COLLECTION_HOLDS_DOCUMENTS_OUTSIDE_REACH: { status: 409, meaning: "The collection holds documents the caller cannot access, so nothing was deleted." },
  /** 422 — The comment filter matches too many conversations. Narrow it and retry. */
  COMMENT_FILTER_TOO_BROAD: { status: 422, meaning: "The comment filter matches too many conversations. Narrow it and retry." },
  /** 409 — Another reassignment of the sender finished first. Read it again, then retry. */
  CONCURRENT_SENDER_REASSIGNMENT: { status: 409, meaning: "Another reassignment of the sender finished first. Read it again, then retry." },
  /** 400 — The connection to the provider is not set up correctly. */
  CONFIGURATION_ERROR: { status: 400, meaning: "The connection to the provider is not set up correctly." },
  /** 409 — The request contradicts the resource's current state, such as a duplicate. */
  CONFLICT: { status: 409, meaning: "The request contradicts the resource's current state, such as a duplicate." },
  /** 400 — Two mock inputs set the same upstream value. */
  CONFLICTING_MOCK_INPUT: { status: 400, meaning: "Two mock inputs set the same upstream value." },
  /** 400 — The connection is not a Twilio connection. */
  CONNECTION_INVALID_TYPE: { status: 400, meaning: "The connection is not a Twilio connection." },
  /** 404 — No such connection in this organization. */
  CONNECTION_NOT_FOUND: { status: 404, meaning: "No such connection in this organization." },
  /** 400 — The connection is for another service than the deployment type needs. */
  CONNECTION_SERVICE_MISMATCH: { status: 400, meaning: "The connection is for another service than the deployment type needs." },
  /** 400 — Only the credential's owner can hold Owner access. */
  CREDENTIAL_OWNER_NOT_GRANTABLE: { status: 400, meaning: "Only the credential's owner can hold Owner access." },
  /** 404 — No such customer in this organization. */
  CUSTOMER_NOT_FOUND: { status: 404, meaning: "No such customer in this organization." },
  /** 403 — The caller may not grant more access than they hold themselves. */
  DELEGATION_VIOLATION: { status: 403, meaning: "The caller may not grant more access than they hold themselves." },
  /** 400 — Deployment settings must be a JSON object of JSON values. Nothing was saved. */
  DEPLOYMENT_SETTINGS_NOT_JSON: { status: 400, meaning: "Deployment settings must be a JSON object of JSON values. Nothing was saved." },
  /** 400 — The body sends fields the agent API removed. The message names them and what replaced them. */
  DEPRECATED_FIELDS: { status: 400, meaning: "The body sends fields the agent API removed. The message names them and what replaced them." },
  /** 403 — A Vibe app may not execute tools directly. Route the call through the credential broker. */
  DIRECT_EXECUTION_REQUIRES_BROKER: { status: 403, meaning: "A Vibe app may not execute tools directly. Route the call through the credential broker." },
  /** 503 — The documentation index is empty. */
  DOCS_SEARCH_COLLECTION_EMPTY: { status: 503, meaning: "The documentation index is empty." },
  /** 503 — The documentation index is unavailable. */
  DOCS_SEARCH_COLLECTION_MISSING: { status: 503, meaning: "The documentation index is unavailable." },
  /** 502 — The documentation search provider returned an unreadable answer. */
  DOCS_SEARCH_MALFORMED_RESPONSE: { status: 502, meaning: "The documentation search provider returned an unreadable answer." },
  /** 503 — Documentation search is not set up on this server. */
  DOCS_SEARCH_NOT_CONFIGURED: { status: 503, meaning: "Documentation search is not set up on this server." },
  /** 502 — The documentation search provider refused the request. */
  DOCS_SEARCH_UPSTREAM_REJECTED: { status: 502, meaning: "The documentation search provider refused the request." },
  /** 503 — The documentation search provider refused the server's credentials. */
  DOCS_SEARCH_UPSTREAM_UNAUTHORIZED: { status: 503, meaning: "The documentation search provider refused the server's credentials." },
  /** 503 — The documentation search provider is unavailable. Retry later. */
  DOCS_SEARCH_UPSTREAM_UNAVAILABLE: { status: 503, meaning: "The documentation search provider is unavailable. Retry later." },
  /** 403 — This deployment does not accept documents in chat. */
  DOCUMENTS_IN_CHAT_DISABLED: { status: 403, meaning: "This deployment does not accept documents in chat." },
  /** 409 — Agent skills or tasks still use the template. Detach it from them first. */
  DOCUMENT_TEMPLATE_HAS_DEPENDENTS: { status: 409, meaning: "Agent skills or tasks still use the template. Detach it from them first." },
  /** 404 — No such document template. */
  DOCUMENT_TEMPLATE_NOT_FOUND: { status: 404, meaning: "No such document template." },
  /** 409 — An access request for this resource is already waiting for review. */
  DUPLICATE_PENDING_ACCESS_REQUEST: { status: 409, meaning: "An access request for this resource is already waiting for review." },
  /** 409 — The user already has a Role creation request waiting for review. */
  DUPLICATE_PENDING_ROLE_CREATION_REQUEST: { status: 409, meaning: "The user already has a Role creation request waiting for review." },
  /** 409 — The Role already has a deletion request waiting for review. */
  DUPLICATE_PENDING_ROLE_DELETION_REQUEST: { status: 409, meaning: "The Role already has a deletion request waiting for review." },
  /** 409 — An AI task with this exact system prompt already exists. The message names it. */
  DUPLICATE_TASK_PROMPT: { status: 409, meaning: "An AI task with this exact system prompt already exists. The message names it." },
  /** 409 — The reverse edge already exists, so this one would deadlock the workflow. */
  EDGE_BIDIRECTIONAL_CYCLE: { status: 409, meaning: "The reverse edge already exists, so this one would deadlock the workflow." },
  /** 409 — The edge would close a cycle and deadlock the workflow. */
  EDGE_CYCLE_DETECTED: { status: 409, meaning: "The edge would close a cycle and deadlock the workflow." },
  /** 409 or 400 — The same edge already exists. A batch that repeats an edge answers 400. */
  EDGE_DUPLICATE: { status: 409, otherStatuses: [400], meaning: "The same edge already exists. A batch that repeats an edge answers 400." },
  /** 400 — The edge starts from an input handle. It must start from an output. */
  EDGE_INVALID_HANDLE_DIRECTION: { status: 400, meaning: "The edge starts from an input handle. It must start from an output." },
  /** 400 — The source handle names no output of the source node. */
  EDGE_INVALID_SOURCE_HANDLE: { status: 400, meaning: "The source handle names no output of the source node." },
  /** 400 — The edge's source or target node is not in this workflow. */
  EDGE_NODES_NOT_FOUND: { status: 400, meaning: "The edge's source or target node is not in this workflow." },
  /** 404 — No such edge in this workflow. */
  EDGE_NOT_FOUND: { status: 404, meaning: "No such edge in this workflow." },
  /** 400 — The edge crosses a loop's boundary. */
  EDGE_SCOPE_VIOLATION: { status: 400, meaning: "The edge crosses a loop's boundary." },
  /** 400 — An edge cannot join a node to itself. */
  EDGE_SELF_LOOP: { status: 400, meaning: "An edge cannot join a node to itself." },
  /** 400 — The dataset file has no rows. */
  EMPTY_DATASET: { status: 400, meaning: "The dataset file has no rows." },
  /** 400 — The execution has already finished. */
  EXECUTION_ALREADY_COMPLETED: { status: 400, meaning: "The execution has already finished." },
  /** 400 — The execution cannot be cancelled in its current state. */
  EXECUTION_NOT_CANCELLABLE: { status: 400, meaning: "The execution cannot be cancelled in its current state." },
  /** 404 — No such execution. */
  EXECUTION_NOT_FOUND: { status: 404, meaning: "No such execution." },
  /** 404 — No such external tool, or this organization cannot reach it. */
  EXTERNAL_TOOL_NOT_FOUND: { status: 404, meaning: "No such external tool, or this organization cannot reach it." },
  /** 400 — The upload carries no file. */
  FILE_REQUIRED: { status: 400, meaning: "The upload carries no file." },
  /** 400 or 413 — The file is over the size limit: `400` for a dataset, `413` for a cloud import. */
  FILE_TOO_LARGE: { status: 400, otherStatuses: [413], meaning: "The file is over the size limit: `400` for a dataset, `413` for a cloud import." },
  /** 409 — The folder holds documents the caller cannot access, so nothing was changed. */
  FOLDER_HOLDS_DOCUMENTS_OUTSIDE_REACH: { status: 409, meaning: "The folder holds documents the caller cannot access, so nothing was changed." },
  /** 403 — The caller may not do this, for the reason in the message. */
  FORBIDDEN: { status: 403, meaning: "The caller may not do this, for the reason in the message." },
  /** 403 — The first request with this Idempotency-Key completed, and the API key's access has changed since, so its answer is not given back. Read the resource instead. */
  IDEMPOTENCY_ACCESS_CHANGED: { status: 403, meaning: "The first request with this Idempotency-Key completed, and the API key's access has changed since, so its answer is not given back. Read the resource instead." },
  /** 409 — The first request with this Idempotency-Key completed, and its answer was not kept: it was too large or carried a secret. `details.status` is the status it answered. Read the resource instead. */
  IDEMPOTENCY_ANSWER_NOT_KEPT: { status: 409, meaning: "The first request with this Idempotency-Key completed, and its answer was not kept: it was too large or carried a secret. `details.status` is the status it answered. Read the resource instead." },
  /** 400 — The Idempotency-Key header is not 1 to 128 characters of letters, digits, '.', '_', ':' and '-'. */
  IDEMPOTENCY_KEY_INVALID: { status: 400, meaning: "The Idempotency-Key header is not 1 to 128 characters of letters, digits, '.', '_', ':' and '-'." },
  /** 409 — No answer is recorded yet for the first request with this Idempotency-Key: it is still running, or its answer is still being recorded. Wait for Retry-After, then send the same request again. */
  IDEMPOTENCY_KEY_IN_FLIGHT: { status: 409, meaning: "No answer is recorded yet for the first request with this Idempotency-Key: it is still running, or its answer is still being recorded. Wait for Retry-After, then send the same request again." },
  /** 422 — This Idempotency-Key already names another request. Send a new key with a different route, query or body. */
  IDEMPOTENCY_KEY_REUSED: { status: 422, meaning: "This Idempotency-Key already names another request. Send a new key with a different route, query or body." },
  /** 409 — The first request with this Idempotency-Key left no recorded answer, so it may or may not have taken effect. Read the resource, then send a new key if the write is still needed. */
  IDEMPOTENCY_OUTCOME_UNKNOWN: { status: 409, meaning: "The first request with this Idempotency-Key left no recorded answer, so it may or may not have taken effect. Read the resource, then send a new key if the write is still needed." },
  /** 503 — The Idempotency-Key could not be recorded, so the request did not run. Send the same request again after Retry-After. */
  IDEMPOTENCY_STORE_UNAVAILABLE: { status: 503, meaning: "The Idempotency-Key could not be recorded, so the request did not run. Send the same request again after Retry-After." },
  /** 409 — The proven identity already belongs to another customer. */
  IDENTITY_BELONGS_TO_ANOTHER_CUSTOMER: { status: 409, meaning: "The proven identity already belongs to another customer." },
  /** 403 — The API key lacks the scope this route requires. */
  INSUFFICIENT_SCOPE: { status: 403, meaning: "The API key lacks the scope this route requires." },
  /** 500 — The server failed to complete the operation. */
  INTERNAL_ERROR: { status: 500, meaning: "The server failed to complete the operation." },
  /** 401 — The API key does not exist, is malformed, or was revoked. */
  INVALID_API_KEY: { status: 401, meaning: "The API key does not exist, is malformed, or was revoked." },
  /** 422 — The page cursor is not one the API returned, nor an ISO-8601 timestamp. */
  INVALID_CURSOR: { status: 422, meaning: "The page cursor is not one the API returned, nor an ISO-8601 timestamp." },
  /** 400 — The deployment is not of the type this operation works on. */
  INVALID_DEPLOYMENT_TYPE: { status: 400, meaning: "The deployment is not of the type this operation works on." },
  /** 400 — The dataset file cannot be parsed. */
  INVALID_FORMAT: { status: 400, meaning: "The dataset file cannot be parsed." },
  /** 400 — No such judge model. The message lists the available ones. */
  INVALID_JUDGE_MODEL: { status: 400, meaning: "No such judge model. The message lists the available ones." },
  /** 400 — A mock input names nothing upstream of the node, or has the wrong shape. */
  INVALID_MOCK_INPUT: { status: 400, meaning: "A mock input names nothing upstream of the node, or has the wrong shape." },
  /** 400 — The tool has no such operation. */
  INVALID_OPERATION_ID: { status: 400, meaning: "The tool has no such operation." },
  /** 422 — The account id is not a Pipedream account id. */
  INVALID_PIPEDREAM_ACCOUNT_ID: { status: 422, meaning: "The account id is not a Pipedream account id." },
  /** 400 — The evaluation session's status does not allow this step. */
  INVALID_STATE: { status: 400, meaning: "The evaluation session's status does not allow this step." },
  /** 401 — The chat-session token is malformed, expired, or was minted for something else. */
  INVALID_TOKEN: { status: 401, meaning: "The chat-session token is malformed, expired, or was minted for something else." },
  /** 400 — The credential does not exist, or it belongs to another tool or organization. */
  INVALID_TOOL_CREDENTIAL: { status: 400, meaning: "The credential does not exist, or it belongs to another tool or organization." },
  /** 400 — A tool's input schema is not valid JSON Schema 2020-12. `details.schemaErrors` lists each fault. */
  INVALID_TOOL_INPUT_SCHEMA: { status: 400, meaning: "A tool's input schema is not valid JSON Schema 2020-12. `details.schemaErrors` lists each fault." },
  /** 400 — A loop's source must be a variable reference. */
  ITERATIONS_SETUP_HANDLER_UNSUPPORTED: { status: 400, meaning: "A loop's source must be a variable reference." },
  /** 400 — A JSONata variable has no name. */
  JSONATA_VARIABLE_NAME_REQUIRED: { status: 400, meaning: "A JSONata variable has no name." },
  /** 400 — The resource's last owner cannot be removed. Transfer ownership first. */
  LAST_OWNER_PROTECTED: { status: 400, meaning: "The resource's last owner cannot be removed. Transfer ownership first." },
  /** 409 — The organization already has its one messaging connection. */
  LIMIT_REACHED: { status: 409, meaning: "The organization already has its one messaging connection." },
  /** 400 — The id of the skill to attach is not a string. */
  MALFORMED_SKILL_REFERENCE: { status: 400, meaning: "The id of the skill to attach is not a string." },
  /** 400 — A tool of type `MCP` must name an MCP server. */
  MCP_CONFIG_REQUIRES_MCP_SERVER: { status: 400, meaning: "A tool of type `MCP` must name an MCP server." },
  /** 404 — No such MCP server in this organization. */
  MCP_SERVER_NOT_FOUND: { status: 404, meaning: "No such MCP server in this organization." },
  /** 400 — The tool is an MCP server. Attach it through the MCP servers routes. */
  MCP_SERVER_REQUIRES_PIN: { status: 400, meaning: "The tool is an MCP server. Attach it through the MCP servers routes." },
  /** 409 — The tool's approved schema is not the one the call expected. Read it, then retry. */
  MCP_TOOL_CONTRACT_CHANGED: { status: 409, meaning: "The tool's approved schema is not the one the call expected. Read it, then retry." },
  /** 409 — The MCP tool cannot be called in its current state. The message says why. */
  MCP_TOOL_NOT_CALLABLE: { status: 409, meaning: "The MCP tool cannot be called in its current state. The message says why." },
  /** 404 — The MCP server has no tool with this name. List its tools and use one of those names. */
  MCP_TOOL_NOT_FOUND_ON_SERVER: { status: 404, meaning: "The MCP server has no tool with this name. List its tools and use one of those names." },
  /** 400 — The deployment type needs a connection, and the body names none. */
  MISSING_CONNECTION: { status: 400, meaning: "The deployment type needs a connection, and the body names none." },
  /** 400 — The deployment type needs a phone number. Buy one, then send `phoneNumberId`. */
  MISSING_PHONE_NUMBER: { status: 400, meaning: "The deployment type needs a phone number. Buy one, then send `phoneNumberId`." },
  /** 400 — The WhatsApp Business Account id (`wabaId`) is missing. Connect the account with Meta first. */
  MISSING_WABA_ID: { status: 400, meaning: "The WhatsApp Business Account id (`wabaId`) is missing. Connect the account with Meta first." },
  /** 400 — The chosen model cannot do what the task asks. `details.refusals` names each field and why. */
  MODEL_CANNOT_ANSWER_TASK: { status: 400, meaning: "The chosen model cannot do what the task asks. `details.refusals` names each field and why." },
  /** 403 — The organization already has a Twilio connection, and may not hold a second one. */
  MULTIPLE_TWILIO_CONNECTIONS_NOT_ENABLED: { status: 403, meaning: "The organization already has a Twilio connection, and may not hold a second one." },
  /** 503 — The provider could not be reached. Retry later. */
  NETWORK_ERROR: { status: 503, meaning: "The provider could not be reached. Retry later." },
  /** 400 — A Nexus API node's action belongs to another category. */
  NEXUS_API_ACTION_CATEGORY_MISMATCH: { status: 400, meaning: "A Nexus API node's action belongs to another category." },
  /** 400 — A Nexus API node names an action that does not exist. */
  NEXUS_API_ACTION_INVALID: { status: 400, meaning: "A Nexus API node names an action that does not exist." },
  /** 400 — A Nexus API node names a category that does not exist. */
  NEXUS_API_CATEGORY_INVALID: { status: 400, meaning: "A Nexus API node names a category that does not exist." },
  /** 400 — A Nexus API node names an action without its category. */
  NEXUS_API_CATEGORY_REQUIRED: { status: 400, meaning: "A Nexus API node names an action without its category." },
  /** 400 — The record a destructive action targets may not be chosen by a model at run time. */
  NEXUS_API_IDENTIFIER_NOT_PROMPTABLE: { status: 400, meaning: "The record a destructive action targets may not be chosen by a model at run time." },
  /** 409 — The new data cannot be merged into what the node stores. The message says how to repair it. */
  NODE_DATA_NOT_MERGEABLE: { status: 409, meaning: "The new data cannot be merged into what the node stores. The message says how to repair it." },
  /** 400 — A do-while's start node is deleted with the do-while, never on its own. */
  NODE_DO_WHILE_START_DELETE_FORBIDDEN: { status: 400, meaning: "A do-while's start node is deleted with the do-while, never on its own." },
  /** 400 — A do-while's start node is created with the do-while, never on its own. */
  NODE_DO_WHILE_START_DIRECT_CREATE: { status: 400, meaning: "A do-while's start node is created with the do-while, never on its own." },
  /** 409 — The workflow already has a trigger. Replace it instead of adding a second one. */
  NODE_DUPLICATE_TRIGGER: { status: 409, meaning: "The workflow already has a trigger. Replace it instead of adding a second one." },
  /** 404 — The node was not part of this execution. */
  NODE_EXECUTION_NOT_FOUND: { status: 404, meaning: "The node was not part of this execution." },
  /** 400 — A field holds a value its node type does not accept. The message lists the accepted ones. */
  NODE_FIELD_VALUE_INVALID: { status: 400, meaning: "A field holds a value its node type does not accept. The message lists the accepted ones." },
  /** 400 — The node's component id holds characters it may not. */
  NODE_INVALID_COMPONENT: { status: 400, meaning: "The node's component id holds characters it may not." },
  /** 400 — A trigger cannot be tested on its own. Test the workflow instead. */
  NODE_IS_TRIGGER: { status: 400, meaning: "A trigger cannot be tested on its own. Test the workflow instead." },
  /** 400 — The request would put too many nodes in the workflow, or too many branches on the node. */
  NODE_LIMIT_REACHED: { status: 400, meaning: "The request would put too many nodes in the workflow, or too many branches on the node." },
  /** 400 — A loop's start node is deleted with the loop, never on its own. */
  NODE_LOOP_START_DELETE_FORBIDDEN: { status: 400, meaning: "A loop's start node is deleted with the loop, never on its own." },
  /** 400 — A loop's start node is created with the loop, never on its own. */
  NODE_LOOP_START_DIRECT_CREATE: { status: 400, meaning: "A loop's start node is created with the loop, never on its own." },
  /** 400 — The node has no tool configured yet. */
  NODE_NOT_CONFIGURED: { status: 400, meaning: "The node has no tool configured yet." },
  /** 404 — No such node in this workflow. */
  NODE_NOT_FOUND: { status: 404, meaning: "No such node in this workflow." },
  /** 400 — Test payloads exist only for webhook triggers. */
  NODE_NOT_WEBHOOK_TRIGGER: { status: 400, meaning: "Test payloads exist only for webhook triggers." },
  /** 400 — The parent node is not a loop or a do-while. */
  NODE_PARENT_NOT_CONTAINER: { status: 400, meaning: "The parent node is not a loop or a do-while." },
  /** 400 — This node type cannot be moved to another parent. */
  NODE_PARENT_NOT_REASSIGNABLE: { status: 400, meaning: "This node type cannot be moved to another parent." },
  /** 400 — The node's configured props are over 50 KB. */
  NODE_PROPS_TOO_LARGE: { status: 400, meaning: "The node's configured props are over 50 KB." },
  /** 400 — A sub-workflow node names the workflow it belongs to. */
  NODE_SELF_REFERENCE: { status: 400, meaning: "A sub-workflow node names the workflow it belongs to." },
  /** 400 — A node's text field is over its length limit. */
  NODE_TEXT_TOO_LONG: { status: 400, meaning: "A node's text field is over its length limit." },
  /** 403 — The workflow's only trigger cannot be deleted. Replace it instead. */
  NODE_TRIGGER_DELETE_FORBIDDEN: { status: 403, meaning: "The workflow's only trigger cannot be deleted. Replace it instead." },
  /** 400 — The node or trigger type does not exist, or cannot be created directly. */
  NODE_TYPE_INVALID: { status: 400, meaning: "The node or trigger type does not exist, or cannot be created directly." },
  /** 400 — This node type cannot run, so it cannot be created. */
  NODE_TYPE_NOT_EXECUTABLE: { status: 400, meaning: "This node type cannot run, so it cannot be created." },
  /** 400 — Embed configuration was requested for a deployment that is not an embed. */
  NOT_AN_EMBED_DEPLOYMENT: { status: 400, meaning: "Embed configuration was requested for a deployment that is not an embed." },
  /** 404 — The resource does not exist, or the caller may not see it. */
  NOT_FOUND: { status: 404, meaning: "The resource does not exist, or the caller may not see it." },
  /** 403 — The personal token's owner is not a member of the organization the request named, or it does not exist. */
  NOT_ORG_MEMBER: { status: 403, meaning: "The personal token's owner is not a member of the organization the request named, or it does not exist." },
  /** 400 — No judge model is available. */
  NO_JUDGE_AVAILABLE: { status: 400, meaning: "No judge model is available." },
  /** 400 — The session has no completed output to judge. Run it first. */
  NO_RESULTS_TO_JUDGE: { status: 400, meaning: "The session has no completed output to judge. Run it first." },
  /** 403 — The API key has no scopes at all. Create a new key with the scopes it needs. */
  NO_SCOPES: { status: 403, meaning: "The API key has no scopes at all. Create a new key with the scopes it needs." },
  /** 403 — Connecting a built-in OAuth service needs a key owned by a user, or a signed-in user. */
  OAUTH_ACTOR_REQUIRED: { status: 403, meaning: "Connecting a built-in OAuth service needs a key owned by a user, or a signed-in user." },
  /** 409 — The credential the connection was for no longer exists. Start the connection again. */
  OAUTH_CREDENTIAL_NOT_PENDING: { status: 409, meaning: "The credential the connection was for no longer exists. Start the connection again." },
  /** 403 — Connecting a tool with OAuth needs a signed-in user. */
  OAUTH_FLOW_ACTOR_REQUIRED: { status: 403, meaning: "Connecting a tool with OAuth needs a signed-in user." },
  /** 409 — The connection attempt was already used. */
  OAUTH_FLOW_ALREADY_USED: { status: 409, meaning: "The connection attempt was already used." },
  /** 400 — The connection attempt expired. Start the connection again. */
  OAUTH_FLOW_EXPIRED: { status: 400, meaning: "The connection attempt expired. Start the connection again." },
  /** 400 — The connection attempt predates a security update. Start the connection again. */
  OAUTH_FLOW_LEGACY_STATE: { status: 400, meaning: "The connection attempt predates a security update. Start the connection again." },
  /** 404 — The connection attempt does not exist. Start the connection again. */
  OAUTH_FLOW_NOT_FOUND: { status: 404, meaning: "The connection attempt does not exist. Start the connection again." },
  /** 400 — The provider did not grant the access. Start the connection again to retry. */
  OAUTH_PROVIDER_DENIED: { status: 400, meaning: "The provider did not grant the access. Start the connection again to retry." },
  /** 400 — The provider refused to issue a token. Start the connection again, or check the tool's client id and secret when it connects without a sign-in. */
  OAUTH_TOKEN_EXCHANGE_FAILED: { status: 400, meaning: "The provider refused to issue a token. Start the connection again, or check the tool's client id and secret when it connects without a sign-in." },
  /** 400 — The tool cannot be connected with OAuth. The message says why. */
  OAUTH_TOOL_NOT_CONFIGURED: { status: 400, meaning: "The tool cannot be connected with OAuth. The message says why." },
  /** 400 — The route is not served at the requested API version. `details.servedAt` lists the versions that serve it. */
  OPERATION_NOT_IN_API_VERSION: { status: 400, meaning: "The route is not served at the requested API version. `details.servedAt` lists the versions that serve it." },
  /** 403 — A personal token called an organization's route without naming one. Send the `organization-id` header. */
  ORGANIZATION_REQUIRED: { status: 403, meaning: "A personal token called an organization's route without naming one. Send the `organization-id` header." },
  /** 403 — The key's owner must be an admin of this organization. */
  ORG_ADMIN_REQUIRED: { status: 403, meaning: "The key's owner must be an admin of this organization." },
  /** 403 — The API key belongs to one organization and the request named another. Use a personal token, or drop the `organization-id` header. */
  ORG_SCOPED_KEY_ORG_MISMATCH: { status: 403, meaning: "The API key belongs to one organization and the request named another. Use a personal token, or drop the `organization-id` header." },
  /** 400 — The capability belongs to the organization, so a permission set cannot grant it. */
  ORG_SCOPED_ONLY_ROLE_CAPABILITY: { status: 400, meaning: "The capability belongs to the organization, so a permission set cannot grant it." },
  /** 409 — Another deployment that is switched on reads a different mailbox through this Outlook connection. Use the same mailbox, or the connection of another Microsoft account. To move both to a new mailbox, switch the other deployment off first, change both, then switch it on again. The Public API (`isActive`), the CLI (`--active`) and a workflow can switch an Outlook deployment; the console cannot. For the account's own mailbox, leave `sharedMailboxEmail` empty: its address typed there counts as a different mailbox. */
  OUTLOOK_CONNECTION_READS_ANOTHER_MAILBOX: { status: 409, meaning: "Another deployment that is switched on reads a different mailbox through this Outlook connection. Use the same mailbox, or the connection of another Microsoft account. To move both to a new mailbox, switch the other deployment off first, change both, then switch it on again. The Public API (`isActive`), the CLI (`--active`) and a workflow can switch an Outlook deployment; the console cannot. For the account's own mailbox, leave `sharedMailboxEmail` empty: its address typed there counts as a different mailbox." },
  /** 400 — The node's parameter setup is invalid. The message names what is wrong. */
  PARAMETERS_SETUP_INVALID: { status: 400, meaning: "The node's parameter setup is invalid. The message names what is wrong." },
  /** 403 — The connected account may not read this item. */
  PERMISSION_DENIED: { status: 403, meaning: "The connected account may not read this item." },
  /** 404 — The subject holds no such permission on the resource. */
  PERMISSION_NOT_FOUND: { status: 404, meaning: "The subject holds no such permission on the resource." },
  /** 404 — The user or group to grant to does not exist in this organization. */
  PERMISSION_SUBJECT_NOT_FOUND: { status: 404, meaning: "The user or group to grant to does not exist in this organization." },
  /** 409 — The phone number already has a WhatsApp sender. Delete it before creating another. */
  PHONE_NUMBER_ALREADY_HAS_SENDER: { status: 409, meaning: "The phone number already has a WhatsApp sender. Delete it before creating another." },
  /** 409 — The organization has more than one active number with this value. Send `phoneNumberId`. */
  PHONE_NUMBER_AMBIGUOUS: { status: 409, meaning: "The organization has more than one active number with this value. Send `phoneNumberId`." },
  /** 422 — `apiKeyConnectionId` is not the Twilio connection that hosts the number. Omit it to use the number's own. */
  PHONE_NUMBER_CONNECTION_MISMATCH: { status: 422, meaning: "`apiKeyConnectionId` is not the Twilio connection that hosts the number. Omit it to use the number's own." },
  /** 400 or 409 — The phone number is not active, so no deployment can use it. */
  PHONE_NUMBER_NOT_ACTIVE: { status: 400, otherStatuses: [409], meaning: "The phone number is not active, so no deployment can use it." },
  /** 404 — No such phone number in this organization. */
  PHONE_NUMBER_NOT_FOUND: { status: 404, meaning: "No such phone number in this organization." },
  /** 400 — `phoneNumberId` and `deploymentSettings.phoneNumber` name different numbers. */
  PHONE_NUMBER_SETTINGS_MISMATCH: { status: 400, meaning: "`phoneNumberId` and `deploymentSettings.phoneNumber` name different numbers." },
  /** 400 — An MCP server backs this skill, so its type cannot change. Detach it, then attach the one you want. */
  PINNED_SKILL_TYPE_IMMUTABLE: { status: 400, meaning: "An MCP server backs this skill, so its type cannot change. Detach it, then attach the one you want." },
  /** 422 — The service is not in the marketplace yet. */
  PIPEDREAM_TOOL_NOT_IN_MARKETPLACE: { status: 422, meaning: "The service is not in the marketplace yet." },
  /** 404 — No such prompt-assistant thread in this organization. */
  PROMPT_ASSISTANT_THREAD_NOT_FOUND: { status: 404, meaning: "No such prompt-assistant thread in this organization." },
  /** 502 or 503 — The provider failed, or it is unavailable. Retry later. */
  PROVIDER_ERROR: { status: 502, otherStatuses: [503], meaning: "The provider failed, or it is unavailable. Retry later." },
  /** 400 — Importing from this provider is not supported. */
  PROVIDER_IMPORT_NOT_SUPPORTED: { status: 400, meaning: "Importing from this provider is not supported." },
  /** 429 — The provider received too many requests. Wait, then retry. */
  RATE_LIMITED: { status: 429, meaning: "The provider received too many requests. Wait, then retry." },
  /** 429 — Too many bulk exports in a minute. Wait, then retry. */
  RATE_LIMIT_EXCEEDED: { status: 429, meaning: "Too many bulk exports in a minute. Wait, then retry." },
  /** 401 — The connection needs a new sign-in with the provider. */
  REAUTH_REQUIRED: { status: 401, meaning: "The connection needs a new sign-in with the provider." },
  /** 500 — The tool's props could not be reloaded. */
  RELOAD_PROPS_FAILED: { status: 500, meaning: "The tool's props could not be reloaded." },
  /** 400 — The organization's first retention policy must name an action: `ARCHIVE`, `DELETE` or `SHRED`. */
  RETENTION_POLICY_ACTION_REQUIRED: { status: 400, meaning: "The organization's first retention policy must name an action: `ARCHIVE`, `DELETE` or `SHRED`." },
  /** 409 — The board gained a card while it was being deleted. Retry. */
  ROLE_BOARD_BUSY: { status: 409, meaning: "The board gained a card while it was being deleted. Retry." },
  /** 404 — The Role has no such board card. */
  ROLE_BOARD_CARD_NOT_FOUND: { status: 404, meaning: "The Role has no such board card." },
  /** 404 — The Role has no such board. */
  ROLE_BOARD_NOT_FOUND: { status: 404, meaning: "The Role has no such board." },
  /** 400 — The submitted board order names a board twice. */
  ROLE_BOARD_ORDER_NOT_DISTINCT: { status: 400, meaning: "The submitted board order names a board twice." },
  /** 409 — The submitted order does not match the Role's boards. Read them again, then retry. */
  ROLE_BOARD_ORDER_STALE: { status: 409, meaning: "The submitted order does not match the Role's boards. Read them again, then retry." },
  /** 403 — The key's owner does not hold the capability this operation needs. */
  ROLE_CAPABILITY_FORBIDDEN: { status: 403, meaning: "The key's owner does not hold the capability this operation needs." },
  /** 404 — The collection to grant does not exist in this organization. */
  ROLE_COLLECTION_GRANT_TARGET_COLLECTION_NOT_FOUND: { status: 404, meaning: "The collection to grant does not exist in this organization." },
  /** 409 — The Role creation request already has a verdict. Read it instead. */
  ROLE_CREATION_REQUEST_ALREADY_REVIEWED: { status: 409, meaning: "The Role creation request already has a verdict. Read it instead." },
  /** 404 — No such Role creation request in this organization. */
  ROLE_CREATION_REQUEST_NOT_FOUND: { status: 404, meaning: "No such Role creation request in this organization." },
  /** 409 — The agent's model has no code interpreter, so it cannot be the Role's Cue. */
  ROLE_CUE_AGENT_LACKS_CODE_INTERPRETER: { status: 409, meaning: "The agent's model has no code interpreter, so it cannot be the Role's Cue." },
  /** 409 — The agent is not one of the Role's agents, so it cannot be its Cue. */
  ROLE_CUE_AGENT_NOT_HELD: { status: 409, meaning: "The agent is not one of the Role's agents, so it cannot be its Cue." },
  /** 409 — The Role deletion request already has a verdict. Read it instead. */
  ROLE_DELETION_REQUEST_ALREADY_REVIEWED: { status: 409, meaning: "The Role deletion request already has a verdict. Read it instead." },
  /** 404 — No such Role deletion request in this organization. */
  ROLE_DELETION_REQUEST_NOT_FOUND: { status: 404, meaning: "No such Role deletion request in this organization." },
  /** 403 — Only an organization admin may do this. */
  ROLE_GOVERNANCE_FORBIDDEN: { status: 403, meaning: "Only an organization admin may do this." },
  /** 404 — The subject cannot hold a permission set of this Role. */
  ROLE_GROUP_MEMBER_SUBJECT_NOT_IN_ROLE: { status: 404, meaning: "The subject cannot hold a permission set of this Role." },
  /** 404 — The Role has no such permission set. */
  ROLE_GROUP_NOT_FOUND: { status: 404, meaning: "The Role has no such permission set." },
  /** 400 — The permission set names a surface that gives access to nothing. */
  ROLE_GROUP_SURFACE_GRANTS_NOTHING: { status: 400, meaning: "The permission set names a surface that gives access to nothing." },
  /** 409 — Scope lines still use the job type. Remove them first. */
  ROLE_JOB_TYPE_IN_USE: { status: 409, meaning: "Scope lines still use the job type. Remove them first." },
  /** 404 — No such job type in this organization. */
  ROLE_JOB_TYPE_NOT_FOUND: { status: 404, meaning: "No such job type in this organization." },
  /** 403 — The organization does not let the key's owner do this to Roles. */
  ROLE_MANAGEMENT_FORBIDDEN: { status: 403, meaning: "The organization does not let the key's owner do this to Roles." },
  /** 404 — No such Role management request that this key can read. */
  ROLE_MANAGEMENT_REQUEST_NOT_FOUND: { status: 404, meaning: "No such Role management request that this key can read." },
  /** 404 — No such user in this organization. */
  ROLE_MEMBER_TARGET_USER_NOT_FOUND: { status: 404, meaning: "No such user in this organization." },
  /** 404 — No such Role in this organization. */
  ROLE_NOT_FOUND: { status: 404, meaning: "No such Role in this organization." },
  /** 409 — The Role changed owner during the update. Read it again, then retry. */
  ROLE_OWNERSHIP_CHANGED: { status: 409, meaning: "The Role changed owner during the update. Read it again, then retry." },
  /** 403 — Only the Role's owner or an organization admin can transfer it. */
  ROLE_OWNERSHIP_TRANSFER_FORBIDDEN: { status: 403, meaning: "Only the Role's owner or an organization admin can transfer it." },
  /** 409 — The user owns the Role, so they cannot also be its member. */
  ROLE_OWNER_CANNOT_BE_MEMBER: { status: 409, meaning: "The user owns the Role, so they cannot also be its member." },
  /** 409 — The access request already has a verdict. Read it instead. */
  ROLE_RESOURCE_ACCESS_REQUEST_ALREADY_REVIEWED: { status: 409, meaning: "The access request already has a verdict. Read it instead." },
  /** 404 — The Role has no such access request. */
  ROLE_RESOURCE_ACCESS_REQUEST_NOT_FOUND: { status: 404, meaning: "The Role has no such access request." },
  /** 400 — Access to this type of resource is not granted one resource at a time. */
  ROLE_RESOURCE_ACCESS_REQUEST_UNGRANTABLE_RESOURCE_TYPE: { status: 400, meaning: "Access to this type of resource is not granted one resource at a time." },
  /** 404 — The resource to attach does not exist in this organization. */
  ROLE_RESOURCE_ASSIGNMENT_TARGET_NOT_FOUND: { status: 404, meaning: "The resource to attach does not exist in this organization." },
  /** 404 — The Role has no such responsibility. */
  ROLE_RESPONSIBILITY_NOT_FOUND: { status: 404, meaning: "The Role has no such responsibility." },
  /** 400 — The body names scope lines of another Role. */
  ROLE_SCOPE_LINE_FOREIGN: { status: 400, meaning: "The body names scope lines of another Role." },
  /** 409 — A task still uses a scope line this save removes. Change the task first. */
  ROLE_SCOPE_LINE_IN_USE: { status: 409, meaning: "A task still uses a scope line this save removes. Change the task first." },
  /** 400 — A scope line names a job type this organization does not have. */
  ROLE_SCOPE_LINE_JOB_TYPE_UNKNOWN: { status: 400, meaning: "A scope line names a job type this organization does not have." },
  /** 409 — The system changed during the request. Read it again, then retry. */
  ROLE_SYSTEM_LIFECYCLE_CONFLICT: { status: 409, meaning: "The system changed during the request. Read it again, then retry." },
  /** 400 — A system cannot go from its current stage to the requested one. */
  ROLE_SYSTEM_LIFECYCLE_TRANSITION_NOT_ALLOWED: { status: 400, meaning: "A system cannot go from its current stage to the requested one." },
  /** 409 — The system is already at the requested stage. */
  ROLE_SYSTEM_LIFECYCLE_UNCHANGED: { status: 409, meaning: "The system is already at the requested stage." },
  /** 404 — The Role has no such attached system. */
  ROLE_SYSTEM_NOT_ATTACHED: { status: 404, meaning: "The Role has no such attached system." },
  /** 403 — The Role needs a second person to approve the system before it goes live. */
  ROLE_SYSTEM_REVIEW_REQUIRED: { status: 403, meaning: "The Role needs a second person to approve the system before it goes live." },
  /** 400 — A task is assigned to someone or something outside this organization. */
  ROLE_TASK_ASSIGNMENT_FOREIGN: { status: 400, meaning: "A task is assigned to someone or something outside this organization." },
  /** 400 — The body names tasks of another Role. */
  ROLE_TASK_FOREIGN: { status: 400, meaning: "The body names tasks of another Role." },
  /** 404 — The Role has no such task. */
  ROLE_TASK_NOT_FOUND: { status: 404, meaning: "The Role has no such task." },
  /** 400 — The body names responsibilities of another Role. */
  ROLE_TASK_RESPONSIBILITY_FOREIGN: { status: 400, meaning: "The body names responsibilities of another Role." },
  /** 400 — A task names a scope line of another Role. */
  ROLE_TASK_SCOPE_LINE_FOREIGN: { status: 400, meaning: "A task names a scope line of another Role." },
  /** 404 — The workspace to grant does not exist in this organization. */
  ROLE_WORKSPACE_GRANT_TARGET_WORKSPACE_NOT_FOUND: { status: 404, meaning: "The workspace to grant does not exist in this organization." },
  /** 503 — The server is momentarily busy. The same request can succeed shortly after. */
  SERVICE_UNAVAILABLE: { status: 503, meaning: "The server is momentarily busy. The same request can succeed shortly after." },
  /** 404 — No such evaluation session. */
  SESSION_NOT_FOUND: { status: 404, meaning: "No such evaluation session." },
  /** 403 — A shared workspace is read-only for every organization. */
  SHARED_WORKSPACE_READ_ONLY: { status: 403, meaning: "A shared workspace is read-only for every organization." },
  /** 400 — An import from SharePoint names no site. */
  SITE_ID_REQUIRED: { status: 400, meaning: "An import from SharePoint names no site." },
  /** 404 — No such skill within the caller's reach in this organization. */
  SKILL_NOT_FOUND: { status: 404, meaning: "No such skill within the caller's reach in this organization." },
  /** 404 — The skill to attach does not exist in this organization. */
  SKILL_REFERENCE_NOT_FOUND: { status: 404, meaning: "The skill to attach does not exist in this organization." },
  /** 400 — An SMS deployment's number is its `phoneNumberId`. Omit `deploymentSettings.phoneNumber`. */
  SMS_PHONE_NUMBER_IS_THE_LINK: { status: 400, meaning: "An SMS deployment's number is its `phoneNumberId`. Omit `deploymentSettings.phoneNumber`." },
  /** 404 — The workflow has no trigger node to start from. */
  START_NODE_NOT_FOUND: { status: 404, meaning: "The workflow has no trigger node to start from." },
  /** 500 — The phone number's release could not be saved. */
  STORAGE_FAILED: { status: 500, meaning: "The phone number's release could not be saved." },
  /** 400 — Role membership manages this permission, so it cannot be changed directly. */
  SYSTEM_MANAGED_GRANT: { status: 400, meaning: "Role membership manages this permission, so it cannot be changed directly." },
  /** 409 — The permission set ships with Nexus. Only its members can be changed. */
  SYSTEM_ROLE_GROUP_IS_IMMUTABLE: { status: 409, meaning: "The permission set ships with Nexus. Only its members can be changed." },
  /** 409 — Agent skills or workflows still use the task. Detach it from them first. */
  TASK_HAS_DEPENDENTS: { status: 409, meaning: "Agent skills or workflows still use the task. Detach it from them first." },
  /** 404 — No such AI task, or the caller may not reach it. */
  TASK_NOT_FOUND: { status: 404, meaning: "No such AI task, or the caller may not reach it." },
  /** 400 — A template field is over its length limit. The message names each one. */
  TEMPLATE_FIELD_LENGTH_EXCEEDED: { status: 400, meaning: "A template field is over its length limit. The message names each one." },
  /** 504 — The provider took too long to answer. Retry later. */
  TIMEOUT: { status: 504, meaning: "The provider took too long to answer. Retry later." },
  /** 409 — Agents or workflows still use the tool. `details` counts them. Send `force=true` to delete it anyway. */
  TOOL_HAS_ATTACHMENTS: { status: 409, meaning: "Agents or workflows still use the tool. `details` counts them. Send `force=true` to delete it anyway." },
  /** 404 — No such tool, or this organization cannot reach it. */
  TOOL_NOT_FOUND: { status: 404, meaning: "No such tool, or this organization cannot reach it." },
  /** 422 — The tool cannot start an OAuth sign-in here. The message names the route that works. */
  TOOL_NOT_OAUTH_CONNECTABLE: { status: 422, meaning: "The tool cannot start an OAuth sign-in here. The message names the route that works." },
  /** 422 — The tool is not a Pipedream tool, so it holds no Pipedream account. */
  TOOL_NOT_PIPEDREAM: { status: 422, meaning: "The tool is not a Pipedream tool, so it holds no Pipedream account." },
  /** 409 — The new OpenAPI spec removes actions that are in use. `details.removedActions` names them. Send `force=true` to apply it anyway. */
  TOOL_SPEC_BREAKING_CHANGE: { status: 409, meaning: "The new OpenAPI spec removes actions that are in use. `details.removedActions` names them. Send `force=true` to apply it anyway." },
  /** 400 — The dataset has more rows than a session may hold. */
  TOO_MANY_ROWS: { status: 400, meaning: "The dataset has more rows than a session may hold." },
  /** 409 — The agent claiming the task is not open on this track. */
  TRACK_AGENT_NOT_OPEN: { status: 409, meaning: "The agent claiming the task is not open on this track." },
  /** 409 — The reverse dependency between the two tracks already exists. */
  TRACK_DEPENDENCY_BIDIRECTIONAL_CYCLE: { status: 409, meaning: "The reverse dependency between the two tracks already exists." },
  /** 409 — The dependency would make tracks wait for each other. `error.labels` names the circle. */
  TRACK_DEPENDENCY_CYCLE: { status: 409, meaning: "The dependency would make tracks wait for each other. `error.labels` names the circle." },
  /** 404 — The dependency names a track or task that does not exist here. */
  TRACK_EDGE_ENDPOINT_NOT_FOUND: { status: 404, meaning: "The dependency names a track or task that does not exist here." },
  /** 400 — The page cursor is not one the API returned, or it was issued for other filters. Read the first page again. */
  TRACK_LIST_CURSOR_INVALID: { status: 400, meaning: "The page cursor is not one the API returned, or it was issued for other filters. Read the first page again." },
  /** 404 — The track whose sections are being changed does not exist here. */
  TRACK_NOT_FOUND_FOR_SECTION_WRITE: { status: 404, meaning: "The track whose sections are being changed does not exist here." },
  /** 409 — The plan names the same dependency more than once. */
  TRACK_PLAN_DUPLICATE_EDGE: { status: 409, meaning: "The plan names the same dependency more than once." },
  /** 422 — A dependency in the plan names a task index the plan does not have. */
  TRACK_PLAN_EDGE_OUT_OF_RANGE: { status: 422, meaning: "A dependency in the plan names a task index the plan does not have." },
  /** 422 — The imported plan has no tasks. */
  TRACK_PLAN_EMPTY: { status: 422, meaning: "The imported plan has no tasks." },
  /** 404 — The parent task the plan is imported under does not exist. */
  TRACK_PLAN_PARENT_NOT_FOUND: { status: 404, meaning: "The parent task the plan is imported under does not exist." },
  /** 404 — No such section in this track. */
  TRACK_SECTION_NOT_FOUND: { status: 404, meaning: "No such section in this track." },
  /** 400 — The section path holds a character it may not. */
  TRACK_SECTION_PATH_PREFIX_NOT_LITERAL: { status: 400, meaning: "The section path holds a character it may not." },
  /** 409 — The track already has a section at this path. */
  TRACK_SECTION_PATH_TAKEN: { status: 409, meaning: "The track already has a section at this path." },
  /** 400 — A section slug is lowercase letters and digits, in groups joined by single hyphens. */
  TRACK_SECTION_SLUG_INVALID: { status: 400, meaning: "A section slug is lowercase letters and digits, in groups joined by single hyphens." },
  /** 409 — The organization already has a track with this slug. */
  TRACK_SLUG_TAKEN: { status: 409, meaning: "The organization already has a track with this slug." },
  /** 409 — The reverse dependency between the two tasks already exists. */
  TRACK_TASK_BIDIRECTIONAL_CYCLE: { status: 409, meaning: "The reverse dependency between the two tasks already exists." },
  /** 409 — The dependency would make tasks wait for each other. `error.labels` names the circle. */
  TRACK_TASK_CYCLE: { status: 409, meaning: "The dependency would make tasks wait for each other. `error.labels` names the circle." },
  /** 422 — The task is a gate, so it can only be ticked with evidence. */
  TRACK_TASK_EVIDENCE_REQUIRED: { status: 422, meaning: "The task is a gate, so it can only be ticked with evidence." },
  /** 422 — Gates below the task have no evidence yet. `error.gates` names some of them, and `error.hasMore` says whether there are others. */
  TRACK_TASK_GATE_UNEVIDENCED: { status: 422, meaning: "Gates below the task have no evidence yet. `error.gates` names some of them, and `error.hasMore` says whether there are others." },
  /** 404 — No such task in this organization. */
  TRACK_TASK_NOT_FOUND: { status: 404, meaning: "No such task in this organization." },
  /** 400 — The trigger has no connected account. Connect one, then retry. */
  TRIGGER_ACCOUNT_NOT_CONNECTED: { status: 400, meaning: "The trigger has no connected account. Connect one, then retry." },
  /** 422 — The trigger's provider refused it. The message says why. */
  TRIGGER_DEPLOYMENT_FAILED: { status: 422, meaning: "The trigger's provider refused it. The message says why." },
  /** 422 — This trigger cannot be tested through this endpoint. The message says what to do instead. */
  TRIGGER_NOT_SYNC_TESTABLE: { status: 422, meaning: "This trigger cannot be tested through this endpoint. The message says what to do instead." },
  /** 400 — The trigger's configuration is invalid. The message names what is wrong. */
  TRIGGER_VALIDATION_ERROR: { status: 400, meaning: "The trigger's configuration is invalid. The message names what is wrong." },
  /** 409 — The webhook trigger's secret cannot be read. Rotate it; deliveries are refused until then. */
  TRIGGER_WEBHOOK_SECRET_UNREADABLE: { status: 409, meaning: "The webhook trigger's secret cannot be read. Rotate it; deliveries are refused until then." },
  /** 400 — A second Twilio connection needs a name. */
  TWILIO_CONNECTION_NAME_REQUIRED: { status: 400, meaning: "A second Twilio connection needs a name." },
  /** 404 — No credentials are stored for that Twilio account. */
  TWILIO_CONSOLE_ACCOUNT_CREDENTIALS_MISSING: { status: 404, meaning: "No credentials are stored for that Twilio account." },
  /** 409 — The Twilio connection has no usable credentials. Reconnect it, then retry. */
  TWILIO_CREDENTIALS_UNUSABLE: { status: 409, meaning: "The Twilio connection has no usable credentials. Reconnect it, then retry." },
  /** 400 — Twilio refused the connection's credentials. */
  TWILIO_INVALID_CREDENTIALS: { status: 400, meaning: "Twilio refused the connection's credentials." },
  /** 400 — The phone number lacks a capability this use needs. */
  TWILIO_PHONE_INVALID_CAPABILITY: { status: 400, meaning: "The phone number lacks a capability this use needs." },
  /** 409 — The phone number is no longer for sale. Pick another one. */
  TWILIO_PHONE_NOT_AVAILABLE: { status: 409, meaning: "The phone number is no longer for sale. Pick another one." },
  /** 400 — Twilio sells this number only to an account with a registered address. */
  TWILIO_PHONE_REQUIRES_REGULATORY_ADDRESS: { status: 400, meaning: "Twilio sells this number only to an account with a registered address." },
  /** 409 — The Twilio connection holds no auth token for that region. Store one first. */
  TWILIO_REGION_TOKEN_MISSING: { status: 409, meaning: "The Twilio connection holds no auth token for that region. Store one first." },
  /** 409 — The organization has as many Twilio subaccounts as Twilio allows. */
  TWILIO_SUBACCOUNT_LIMIT_REACHED: { status: 409, meaning: "The organization has as many Twilio subaccounts as Twilio allows." },
  /** 401 — The request carried no credential this route accepts. Send an API key. */
  UNAUTHORIZED: { status: 401, meaning: "The request carried no credential this route accepts. Send an API key." },
  /** 400 — No such API version. `details.knownVersions` lists the ones that exist. */
  UNKNOWN_API_VERSION: { status: 400, meaning: "No such API version. `details.knownVersions` lists the ones that exist." },
  /** 403 — The caller's organization role is not one the API recognises. An organization admin must check the membership. */
  UNRECOGNISED_ORG_ROLE: { status: 403, meaning: "The caller's organization role is not one the API recognises. An organization admin must check the membership." },
  /** 400 — The dataset file's extension is not supported. */
  UNSUPPORTED_FORMAT: { status: 400, meaning: "The dataset file's extension is not supported." },
  /** 422 — No such built-in OAuth service. The message lists the supported ones. */
  UNSUPPORTED_OAUTH_SERVICE: { status: 422, meaning: "No such built-in OAuth service. The message lists the supported ones." },
  /** 400 — The request does not match the route's schema. The message names what is wrong. */
  VALIDATION_ERROR: { status: 400, meaning: "The request does not match the route's schema. The message names what is wrong." },
  /** 400 — A variable reference points to no node of this workflow. */
  VARIABLE_REFERENCE_MALFORMED: { status: 400, meaning: "A variable reference points to no node of this workflow." },
  /** 400 — A field in `secrets` cannot be used as sent. The message says why. */
  VAULT_INVALID_SECRET_FIELD: { status: 400, meaning: "A field in `secrets` cannot be used as sent. The message says why." },
  /** 400 — `secrets` lacks a field the provider needs. `details.missingField` names it. */
  VAULT_MISSING_REQUIRED_FIELD: { status: 400, meaning: "`secrets` lacks a field the provider needs. `details.missingField` names it." },
  /** 400 — No key can be stored for this provider. `details.configurableProviders` lists the ones that take one. */
  VAULT_PROVIDER_NOT_CONFIGURABLE: { status: 400, meaning: "No key can be stored for this provider. `details.configurableProviders` lists the ones that take one." },
  /** 404 — The organization has stored no key for this provider. */
  VAULT_SECRET_NOT_FOUND: { status: 404, meaning: "The organization has stored no key for this provider." },
  /** 409 — Nexus lends the organization this key. Release it in Settings > API Keys before you store or delete one. */
  VAULT_SECRET_POOL_MANAGED: { status: 409, meaning: "Nexus lends the organization this key. Release it in Settings > API Keys before you store or delete one." },
  /** 400 — `secrets` holds a field the provider does not take. `details.allowedFields` lists the ones it takes. */
  VAULT_UNKNOWN_SECRET_FIELD: { status: 400, meaning: "`secrets` holds a field the provider does not take. `details.allowedFields` lists the ones it takes." },
  /** 409 — This user already decided on the approval request. */
  VIBE_APPROVAL_DECISION_ALREADY_RECORDED: { status: 409, meaning: "This user already decided on the approval request." },
  /** 409 — The deployment the request gates has already ended. */
  VIBE_APPROVAL_DEPLOYMENT_ENDED: { status: 409, meaning: "The deployment the request gates has already ended." },
  /** 500 — The approval could not be saved or read. */
  VIBE_APPROVAL_PERSISTENCE_FAILED: { status: 500, meaning: "The approval could not be saved or read." },
  /** 409 — The approval request already has a verdict. */
  VIBE_APPROVAL_REQUEST_ALREADY_DECIDED: { status: 409, meaning: "The approval request already has a verdict." },
  /** 409 — The approval request expired. Deploy again to get a new one. */
  VIBE_APPROVAL_REQUEST_EXPIRED: { status: 409, meaning: "The approval request expired. Deploy again to get a new one." },
  /** 404 — The deployment has no approval request. */
  VIBE_APPROVAL_REQUEST_NOT_FOUND: { status: 404, meaning: "The deployment has no approval request." },
  /** 403 — A user cannot decide on the approval of their own deployment. */
  VIBE_APPROVAL_SELF_APPROVAL_DENIED: { status: 403, meaning: "A user cannot decide on the approval of their own deployment." },
  /** 403 — The caller may not do this on this Vibe app, or no such app exists in the organization. */
  VIBE_APP_ACCESS_DENIED: { status: 403, meaning: "The caller may not do this on this Vibe app, or no such app exists in the organization." },
  /** 409 — The Vibe app is archived. Unarchive it before deploying or rolling it back. */
  VIBE_APP_ARCHIVED: { status: 409, meaning: "The Vibe app is archived. Unarchive it before deploying or rolling it back." },
  /** 409 — A deployment of the app is still running. Cancel it or wait, then archive. */
  VIBE_APP_ARCHIVE_DEPLOY_IN_FLIGHT: { status: 409, meaning: "A deployment of the app is still running. Cancel it or wait, then archive." },
  /** 403 — The app's creator cannot hold a seat on it. The message says why. */
  VIBE_APP_CREATOR_NOT_A_MEMBER: { status: 403, meaning: "The app's creator cannot hold a seat on it. The message says why." },
  /** 409 — The app is already bound to this credential. */
  VIBE_APP_CREDENTIAL_BINDING_ALREADY_EXISTS: { status: 409, meaning: "The app is already bound to this credential." },
  /** 404 — No such credential binding on the app. */
  VIBE_APP_CREDENTIAL_BINDING_NOT_FOUND: { status: 404, meaning: "No such credential binding on the app." },
  /** 500 — The credential binding could not be saved or read. */
  VIBE_APP_CREDENTIAL_BINDING_PERSISTENCE_FAILED: { status: 500, meaning: "The credential binding could not be saved or read." },
  /** 500 — The app's edge-auth token could not be decrypted. */
  VIBE_APP_EDGE_TOKEN_DECRYPT_FAILED: { status: 500, meaning: "The app's edge-auth token could not be decrypted." },
  /** 409 — The Vibe app has no edge-auth token to reveal. */
  VIBE_APP_EDGE_TOKEN_NOT_SET: { status: 409, meaning: "The Vibe app has no edge-auth token to reveal." },
  /** 404 — No such environment variable on the app. */
  VIBE_APP_ENV_VAR_NOT_FOUND: { status: 404, meaning: "No such environment variable on the app." },
  /** 500 — The environment variable could not be saved or read. */
  VIBE_APP_ENV_VAR_PERSISTENCE_FAILED: { status: 500, meaning: "The environment variable could not be saved or read." },
  /** 409 — The app's git project changed during the request. Read it again, then retry. */
  VIBE_APP_GIT_PROJECT_CONFLICT: { status: 409, meaning: "The app's git project changed during the request. Read it again, then retry." },
  /** 400 — The icon was refused. The message says why. */
  VIBE_APP_ICON_INVALID: { status: 400, meaning: "The icon was refused. The message says why." },
  /** 500 — The app icon could not be stored or read. */
  VIBE_APP_ICON_STORAGE_FAILED: { status: 500, meaning: "The app icon could not be stored or read." },
  /** 409 — No icon could be fetched for the app. */
  VIBE_APP_ICON_UNAVAILABLE: { status: 409, meaning: "No icon could be fetched for the app." },
  /** 400 — `minInstances` is greater than `maxInstances`. Name a `maxInstances` at least as large. */
  VIBE_APP_INVALID_COPY_RANGE: { status: 400, meaning: "`minInstances` is greater than `maxInstances`. Name a `maxInstances` at least as large." },
  /** 400 — The Vibe app name is invalid. The message says why. */
  VIBE_APP_INVALID_NAME: { status: 400, meaning: "The Vibe app name is invalid. The message says why." },
  /** 403 — The API key lacks the scope Vibe apps require. */
  VIBE_APP_KEY_SCOPE_MISSING: { status: 403, meaning: "The API key lacks the scope Vibe apps require." },
  /** 500 — The log gateway answered with something unusable. */
  VIBE_APP_LOGS_GATEWAY_FAILED: { status: 500, meaning: "The log gateway answered with something unusable." },
  /** 503 — The log gateway could not be reached. Retry later. */
  VIBE_APP_LOGS_GATEWAY_UNREACHABLE: { status: 503, meaning: "The log gateway could not be reached. Retry later." },
  /** 409 — The organization's log gateway is not set up yet. */
  VIBE_APP_LOGS_TENANT_NOT_READY: { status: 409, meaning: "The organization's log gateway is not set up yet." },
  /** 409 — The organization already has a Vibe app with this name. */
  VIBE_APP_NAME_CONFLICT: { status: 409, meaning: "The organization already has a Vibe app with this name." },
  /** 404 — No such Vibe app in this organization. */
  VIBE_APP_NOT_FOUND: { status: 404, meaning: "No such Vibe app in this organization." },
  /** 409 — The Vibe app has no public URL yet. */
  VIBE_APP_NOT_REACHABLE: { status: 409, meaning: "The Vibe app has no public URL yet." },
  /** 500 — The Vibe app could not be saved or read. */
  VIBE_APP_PERSISTENCE_FAILED: { status: 500, meaning: "The Vibe app could not be saved or read." },
  /** 409 — The Vibe app is public, so it has no edge-auth token to rotate. */
  VIBE_APP_PUBLIC_NO_EDGE_TOKEN: { status: 409, meaning: "The Vibe app is public, so it has no edge-auth token to rotate." },
  /** 400 — The return URL does not belong to this Vibe app. */
  VIBE_APP_RETURN_TO_REJECTED: { status: 400, meaning: "The return URL does not belong to this Vibe app." },
  /** 404 — No such secret on the app. */
  VIBE_APP_SECRET_REF_NOT_FOUND: { status: 404, meaning: "No such secret on the app." },
  /** 403 — The platform manages this secret, so it cannot be changed. */
  VIBE_APP_SECRET_REF_NOT_TENANT_MUTABLE: { status: 403, meaning: "The platform manages this secret, so it cannot be changed." },
  /** 500 — The secret could not be saved or read. */
  VIBE_APP_SECRET_REF_PERSISTENCE_FAILED: { status: 500, meaning: "The secret could not be saved or read." },
  /** 500 — The app starter bundle could not be assembled. */
  VIBE_APP_STARTER_ASSEMBLY_FAILED: { status: 500, meaning: "The app starter bundle could not be assembled." },
  /** 502 — The starter package does not match its published digest. */
  VIBE_APP_STARTER_INTEGRITY_MISMATCH: { status: 502, meaning: "The starter package does not match its published digest." },
  /** 500 — The starter package is not one the platform allows. */
  VIBE_APP_STARTER_PACKAGE_NOT_ALLOWED: { status: 500, meaning: "The starter package is not one the platform allows." },
  /** 502 — The package registry failed to answer. */
  VIBE_APP_STARTER_REGISTRY_ERROR: { status: 502, meaning: "The package registry failed to answer." },
  /** 503 — The app starter is unavailable on this server. */
  VIBE_APP_STARTER_REGISTRY_NOT_CONFIGURED: { status: 503, meaning: "The app starter is unavailable on this server." },
  /** 500 — The starter package depends on private packages the bundle does not carry. */
  VIBE_APP_STARTER_UNVENDORED_PRIVATE_DEPENDENCY: { status: 500, meaning: "The starter package depends on private packages the bundle does not carry." },
  /** 404 — No published version of the starter package matches. */
  VIBE_APP_STARTER_VERSION_NOT_FOUND: { status: 404, meaning: "No published version of the starter package matches." },
  /** 409 — The app changed during the request. Read it again, then retry. */
  VIBE_APP_VISIBILITY_CONFLICT: { status: 409, meaning: "The app changed during the request. Read it again, then retry." },
  /** 409 — The app is private, and its edge has not confirmed it enforces that yet. Retry shortly. */
  VIBE_APP_VISIBILITY_NOT_ENFORCED: { status: 409, meaning: "The app is private, and its edge has not confirmed it enforces that yet. Retry shortly." },
  /** 500 — The audit event could not be saved or read. */
  VIBE_AUDIT_EVENT_PERSISTENCE_FAILED: { status: 500, meaning: "The audit event could not be saved or read." },
  /** 500 — The cost event could not be saved or read. */
  VIBE_AWS_COST_EVENT_PERSISTENCE_FAILED: { status: 500, meaning: "The cost event could not be saved or read." },
  /** 409 — The build job cannot move to that state from its current one. */
  VIBE_BUILD_JOB_INVALID_TRANSITION: { status: 409, meaning: "The build job cannot move to that state from its current one." },
  /** 500 — The build job is in a state it should never reach. */
  VIBE_BUILD_JOB_INVARIANT_VIOLATION: { status: 500, meaning: "The build job is in a state it should never reach." },
  /** 404 — No such build job. */
  VIBE_BUILD_JOB_NOT_FOUND: { status: 404, meaning: "No such build job." },
  /** 409 — The organization already has as many builds running as it may. Retry later. */
  VIBE_BUILD_JOB_ORG_AT_CAPACITY: { status: 409, meaning: "The organization already has as many builds running as it may. Retry later." },
  /** 500 — The build job could not be saved or read. */
  VIBE_BUILD_JOB_PERSISTENCE_FAILED: { status: 500, meaning: "The build job could not be saved or read." },
  /** 409 — The region already runs as many builds as it may. Retry later. */
  VIBE_BUILD_JOB_REGION_AT_CAPACITY: { status: 409, meaning: "The region already runs as many builds as it may. Retry later." },
  /** 409 — This user already decided on the capacity request. */
  VIBE_CAPACITY_APPROVAL_DECISION_ALREADY_RECORDED: { status: 409, meaning: "This user already decided on the capacity request." },
  /** 400 — The approved size must be larger than the current one, since a volume cannot shrink. */
  VIBE_CAPACITY_APPROVAL_INVALID_TARGET: { status: 400, meaning: "The approved size must be larger than the current one, since a volume cannot shrink." },
  /** 500 — The capacity approval could not be saved or read. */
  VIBE_CAPACITY_APPROVAL_PERSISTENCE_FAILED: { status: 500, meaning: "The capacity approval could not be saved or read." },
  /** 409 — The capacity request already has a verdict. */
  VIBE_CAPACITY_APPROVAL_REQUEST_ALREADY_DECIDED: { status: 409, meaning: "The capacity request already has a verdict." },
  /** 409 — The capacity request expired. Ask for the growth again. */
  VIBE_CAPACITY_APPROVAL_REQUEST_EXPIRED: { status: 409, meaning: "The capacity request expired. Ask for the growth again." },
  /** 404 — No such capacity approval request. */
  VIBE_CAPACITY_APPROVAL_REQUEST_NOT_FOUND: { status: 404, meaning: "No such capacity approval request." },
  /** 403 — A user cannot decide on their own capacity request. */
  VIBE_CAPACITY_APPROVAL_SELF_APPROVAL_DENIED: { status: 403, meaning: "A user cannot decide on their own capacity request." },
  /** 409 — The app already uses this environment variable name. Bind under another name. */
  VIBE_CREDENTIAL_ENV_NAME_CONFLICT: { status: 409, meaning: "The app already uses this environment variable name. Bind under another name." },
  /** 400 — The credential's value is too large to inject into an app. */
  VIBE_CREDENTIAL_MATERIAL_TOO_LARGE: { status: 400, meaning: "The credential's value is too large to inject into an app." },
  /** 404 — No such credential in this organization. */
  VIBE_CREDENTIAL_NOT_FOUND: { status: 404, meaning: "No such credential in this organization." },
  /** 400 — Only API-key credentials can be bound into a Vibe app for now. */
  VIBE_CREDENTIAL_NOT_RESOLVABLE: { status: 400, meaning: "Only API-key credentials can be bound into a Vibe app for now." },
  /** 409 — Nothing is pushed to the deploy branch. Push to it, or deploy a given commit. */
  VIBE_DEPLOYMENT_BRANCH_HEAD_MISSING: { status: 409, meaning: "Nothing is pushed to the deploy branch. Push to it, or deploy a given commit." },
  /** 409 — The app has no git project. Attach or create one before deploying. */
  VIBE_DEPLOYMENT_GIT_PROJECT_MISSING: { status: 409, meaning: "The app has no git project. Attach or create one before deploying." },
  /** 409 — The deployment cannot move to that state from its current one. */
  VIBE_DEPLOYMENT_INVALID_TRANSITION: { status: 409, meaning: "The deployment cannot move to that state from its current one." },
  /** 404 — No such Vibe deployment. */
  VIBE_DEPLOYMENT_NOT_FOUND: { status: 404, meaning: "No such Vibe deployment." },
  /** 500 — The deployment could not be saved or read. */
  VIBE_DEPLOYMENT_PERSISTENCE_FAILED: { status: 500, meaning: "The deployment could not be saved or read." },
  /** 503 — The organization has no active edge signing key. Retry later. */
  VIBE_EDGE_SIGNING_KEY_UNAVAILABLE: { status: 503, meaning: "The organization has no active edge signing key. Retry later." },
  /** 409 — Another variable or secret of the app already holds this name at this scope. */
  VIBE_ENV_NAME_TAKEN: { status: 409, meaning: "Another variable or secret of the app already holds this name at this scope." },
  /** 400 — The value looks like a secret. Store it as a secret instead. */
  VIBE_ENV_VAR_SECRET_MATERIAL: { status: 400, meaning: "The value looks like a secret. Store it as a secret instead." },
  /** 401 — The build callback token is invalid or expired. */
  VIBE_EXECUTOR_BUILD_CALLBACK_TOKEN_INVALID: { status: 401, meaning: "The build callback token is invalid or expired." },
  /** 401 — The deployment callback token is invalid or expired. */
  VIBE_EXECUTOR_CALLBACK_TOKEN_INVALID: { status: 401, meaning: "The deployment callback token is invalid or expired." },
  /** 500 — The exchange rate could not be saved or read. */
  VIBE_FX_RATE_PERSISTENCE_FAILED: { status: 500, meaning: "The exchange rate could not be saved or read." },
  /** 422 — No exchange rate exists yet for the billing currency. Retry once the daily rate arrives. */
  VIBE_FX_RATE_UNAVAILABLE: { status: 422, meaning: "No exchange rate exists yet for the billing currency. Retry once the daily rate arrives." },
  /** 404 — The repository has nothing at that path or ref. */
  VIBE_GIT_CONTENTS_NOT_FOUND: { status: 404, meaning: "The repository has nothing at that path or ref." },
  /** 500 — The git host refused the platform's credential. */
  VIBE_GIT_CONTENTS_UPSTREAM_AUTH_FAILED: { status: 500, meaning: "The git host refused the platform's credential." },
  /** 500 — The git host failed to answer. */
  VIBE_GIT_CONTENTS_UPSTREAM_FAILED: { status: 500, meaning: "The git host failed to answer." },
  /** 500 — The stored git credential could not be decrypted. */
  VIBE_GIT_CREDENTIALS_DECRYPT_FAILED: { status: 500, meaning: "The stored git credential could not be decrypted." },
  /** 409 — Git credentials are not available yet. Retry shortly. */
  VIBE_GIT_CREDENTIALS_NOT_READY: { status: 409, meaning: "Git credentials are not available yet. Retry shortly." },
  /** 409 — The git project already exists. */
  VIBE_GIT_PROJECT_ALREADY_EXISTS: { status: 409, meaning: "The git project already exists." },
  /** 409 — The organization's cluster is not ready for git projects yet. Retry later. */
  VIBE_GIT_PROJECT_CLUSTER_NOT_READY: { status: 409, meaning: "The organization's cluster is not ready for git projects yet. Retry later." },
  /** 400 — The default branch name is invalid. The message says why. */
  VIBE_GIT_PROJECT_DEFAULT_BRANCH_INVALID: { status: 400, meaning: "The default branch name is invalid. The message says why." },
  /** 400 — The git project name is invalid. The message says why. */
  VIBE_GIT_PROJECT_NAME_INVALID: { status: 400, meaning: "The git project name is invalid. The message says why." },
  /** 404 — No such git project in this organization. */
  VIBE_GIT_PROJECT_NOT_FOUND: { status: 404, meaning: "No such git project in this organization." },
  /** 409 — The git project is not ready yet. Retry shortly. */
  VIBE_GIT_PROJECT_NOT_READY: { status: 409, meaning: "The git project is not ready yet. Retry shortly." },
  /** 409 — The git project cannot be provisioned again in its current state. */
  VIBE_GIT_PROJECT_NOT_REPROVISIONABLE: { status: 409, meaning: "The git project cannot be provisioned again in its current state." },
  /** 500 — The git project could not be saved or read. */
  VIBE_GIT_PROJECT_PERSISTENCE_FAILED: { status: 500, meaning: "The git project could not be saved or read." },
  /** 400 — An invoice period must be one whole calendar month, in UTC. */
  VIBE_INVOICE_INVALID_PERIOD: { status: 400, meaning: "An invoice period must be one whole calendar month, in UTC." },
  /** 422 — The invoice period has not ended yet, so it cannot be closed. */
  VIBE_INVOICE_PERIOD_NOT_ENDED: { status: 422, meaning: "The invoice period has not ended yet, so it cannot be closed." },
  /** 500 — The invoice could not be saved or read. */
  VIBE_INVOICE_PERSISTENCE_FAILED: { status: 500, meaning: "The invoice could not be saved or read." },
  /** 500 — The organization's Vibe app defaults could not be saved or read. */
  VIBE_ORG_APP_DEFAULTS_PERSISTENCE_FAILED: { status: 500, meaning: "The organization's Vibe app defaults could not be saved or read." },
  /** 422 — The consumption cap change is not valid, such as one that changes nothing. */
  VIBE_ORG_CONSUMPTION_CAP_INVALID_STATE: { status: 422, meaning: "The consumption cap change is not valid, such as one that changes nothing." },
  /** 500 — The organization's consumption cap could not be saved or read. */
  VIBE_ORG_CONSUMPTION_CAP_PERSISTENCE_FAILED: { status: 500, meaning: "The organization's consumption cap could not be saved or read." },
  /** 422 — The cost-safety change is not a valid combination, such as a suspension with no reason. */
  VIBE_ORG_COST_SAFETY_INVALID_STATE: { status: 422, meaning: "The cost-safety change is not a valid combination, such as a suspension with no reason." },
  /** 500 — The organization's cost-safety state could not be saved or read. */
  VIBE_ORG_COST_SAFETY_PERSISTENCE_FAILED: { status: 500, meaning: "The organization's cost-safety state could not be saved or read." },
  /** 403 — Vibe deploys are suspended for this organization. */
  VIBE_ORG_COST_SAFETY_SUSPENDED: { status: 403, meaning: "Vibe deploys are suspended for this organization." },
  /** 500 — The spend ceiling could not be saved or read. */
  VIBE_ORG_SPEND_CEILING_PERSISTENCE_FAILED: { status: 500, meaning: "The spend ceiling could not be saved or read." },
  /** 500 — The pending secret write could not be saved or read. */
  VIBE_PENDING_SECRET_WRITE_PERSISTENCE_FAILED: { status: 500, meaning: "The pending secret write could not be saved or read." },
  /** 422 — The stored price policy cannot be used to price usage. Contact support. */
  VIBE_PRICE_POLICY_INVALID: { status: 422, meaning: "The stored price policy cannot be used to price usage. Contact support." },
  /** 404 — No Vibe price policy applies to the organization at that time. */
  VIBE_PRICE_POLICY_NOT_FOUND: { status: 404, meaning: "No Vibe price policy applies to the organization at that time." },
  /** 500 — The price policy could not be saved or read. */
  VIBE_PRICE_POLICY_PERSISTENCE_FAILED: { status: 500, meaning: "The price policy could not be saved or read." },
  /** 422 — The usage cannot be priced as the policy is configured. The message says why. */
  VIBE_RATING_FAILED: { status: 422, meaning: "The usage cannot be priced as the policy is configured. The message says why." },
  /** 401 — The repository's receive-hook token is invalid. */
  VIBE_RECEIVE_HOOK_TOKEN_INVALID: { status: 401, meaning: "The repository's receive-hook token is invalid." },
  /** 409 — The repository already has this ref. */
  VIBE_REF_ALREADY_EXISTS: { status: 409, meaning: "The repository already has this ref." },
  /** 404 — The repository has no such ref. */
  VIBE_REF_NOT_FOUND: { status: 404, meaning: "The repository has no such ref." },
  /** 500 — The ref could not be saved or read. */
  VIBE_REF_PERSISTENCE_FAILED: { status: 500, meaning: "The ref could not be saved or read." },
  /** 409 — The ref moved since it was read. Read it again, then retry. */
  VIBE_REF_STALE: { status: 409, meaning: "The ref moved since it was read. Read it again, then retry." },
  /** 409 — There is nothing to roll back to. The message says why. */
  VIBE_ROLLBACK_NOT_AVAILABLE: { status: 409, meaning: "There is nothing to roll back to. The message says why." },
  /** 409 — Secrets cannot be stored yet. The message says why. */
  VIBE_SECRET_VALUE_CLUSTER_NOT_READY: { status: 409, meaning: "Secrets cannot be stored yet. The message says why." },
  /** 401 — The Vibe session could not be renewed. Sign in again. */
  VIBE_SESSION_RENEWAL_REFUSED: { status: 401, meaning: "The Vibe session could not be renewed. Sign in again." },
  /** 400 — The spend ceiling must be in the organization's billing currency. */
  VIBE_SPEND_CEILING_CURRENCY_MISMATCH: { status: 400, meaning: "The spend ceiling must be in the organization's billing currency." },
  /** 409 — The organization reached its monthly Vibe spend ceiling, so nothing new is deployed. */
  VIBE_SPEND_CEILING_REACHED: { status: 409, meaning: "The organization reached its monthly Vibe spend ceiling, so nothing new is deployed." },
  /** 409 — This change would take the month's Vibe spend past the ceiling. */
  VIBE_SPEND_CEILING_WOULD_BE_EXCEEDED: { status: 409, meaning: "This change would take the month's Vibe spend past the ceiling." },
  /** 404 — No published Vibe template has this slug. */
  VIBE_TEMPLATE_NOT_FOUND: { status: 404, meaning: "No published Vibe template has this slug." },
  /** 500 — The template could not be saved or read. */
  VIBE_TEMPLATE_PERSISTENCE_FAILED: { status: 500, meaning: "The template could not be saved or read." },
  /** 409 — The organization already has a Vibe cluster. */
  VIBE_TENANT_CLUSTER_CONFLICT: { status: 409, meaning: "The organization already has a Vibe cluster." },
  /** 409 — The organization's cluster cannot move to that state from its current one. */
  VIBE_TENANT_CLUSTER_INVALID_TRANSITION: { status: 409, meaning: "The organization's cluster cannot move to that state from its current one." },
  /** 500 — The cluster record could not be saved or read. */
  VIBE_TENANT_CLUSTER_PERSISTENCE_FAILED: { status: 500, meaning: "The cluster record could not be saved or read." },
  /** 500 — A Vibe operation failed for a reason the server did not classify. */
  VIBE_UNKNOWN_ERROR: { status: 500, meaning: "A Vibe operation failed for a reason the server did not classify." },
  /** 500 — The usage event could not be saved or read. */
  VIBE_USAGE_EVENT_PERSISTENCE_FAILED: { status: 500, meaning: "The usage event could not be saved or read." },
  /** 500 — The usage rollup could not be saved or read. */
  VIBE_USAGE_ROLLUP_PERSISTENCE_FAILED: { status: 500, meaning: "The usage rollup could not be saved or read." },
  /** 400 — The model has no such voice. `GET /api/public/v1/voices` lists the ones it accepts. */
  VOICE_NOT_OFFERED_BY_MODEL: { status: 400, meaning: "The model has no such voice. `GET /api/public/v1/voices` lists the ones it accepts." },
  /** 404 — The voice has no sample to play yet. It can still be used on a call. */
  VOICE_PREVIEW_UNAVAILABLE: { status: 404, meaning: "The voice has no sample to play yet. It can still be used on a call." },
  /** 400 — The WhatsApp sender could not be created. */
  WHATSAPP_SENDER_ERROR: { status: 400, meaning: "The WhatsApp sender could not be created." },
  /** 409 — The WhatsApp sender is attached to another deployment. */
  WHATSAPP_SENDER_IN_USE: { status: 409, meaning: "The WhatsApp sender is attached to another deployment." },
  /** 400 — The phone number has no WhatsApp sender yet. Create one first. */
  WHATSAPP_SENDER_NOT_FOUND: { status: 400, meaning: "The phone number has no WhatsApp sender yet. Create one first." },
  /** 404 — No such WhatsApp sender in this organization. */
  WHATSAPP_SENDER_UNKNOWN: { status: 404, meaning: "No such WhatsApp sender in this organization." },
  /** 502 — The sender's webhook could not be changed, or Twilio did not confirm the change. The sender stays with its current deployment. */
  WHATSAPP_SENDER_WEBHOOK_REPOINT_FAILED: { status: 502, meaning: "The sender's webhook could not be changed, or Twilio did not confirm the change. The sender stays with its current deployment." },
  /** 400 — The WhatsApp template could not be submitted for approval. */
  WHATSAPP_TEMPLATE_APPROVAL_ERROR: { status: 400, meaning: "The WhatsApp template could not be submitted for approval." },
  /** 400 — The WhatsApp template could not be created. */
  WHATSAPP_TEMPLATE_ERROR: { status: 400, meaning: "The WhatsApp template could not be created." },
  /** 404 — No such WhatsApp template in this organization. */
  WHATSAPP_TEMPLATE_NOT_FOUND: { status: 404, meaning: "No such WhatsApp template in this organization." },
  /** 400 — The WhatsApp template could not be test-sent. */
  WHATSAPP_TEST_SEND_ERROR: { status: 400, meaning: "The WhatsApp template could not be test-sent." },
  /** 400 — The WhatsApp test send's status could not be read. */
  WHATSAPP_TEST_SEND_STATUS_ERROR: { status: 400, meaning: "The WhatsApp test send's status could not be read." },
  /** 400 — The workflow name is empty. */
  WORKFLOW_NAME_REQUIRED: { status: 400, meaning: "The workflow name is empty." },
  /** 404 — No such workflow in this organization. */
  WORKFLOW_NOT_FOUND: { status: 404, meaning: "No such workflow in this organization." },
  /** 409 — The workflow is not published, so it cannot be unpublished. */
  WORKFLOW_NOT_PUBLISHED: { status: 409, meaning: "The workflow is not published, so it cannot be unpublished." },
  /** 422 — The workflow is paused, or execution is disabled for this organization. */
  WORKFLOW_NOT_RUNNING: { status: 422, meaning: "The workflow is paused, or execution is disabled for this organization." },
  /** 400 — The folder has no files to download. */
  WORKSPACE_ARCHIVE_EMPTY: { status: 400, meaning: "The folder has no files to download." },
  /** 500 — The archive could not be read from storage. */
  WORKSPACE_ARCHIVE_FAILED: { status: 500, meaning: "The archive could not be read from storage." },
  /** 413 — The folder is too large to download as one archive. Download a smaller folder. */
  WORKSPACE_ARCHIVE_TOO_LARGE: { status: 413, meaning: "The folder is too large to download as one archive. Download a smaller folder." },
  /** 500 — The organization's workspace storage does not exist yet. Contact support. */
  WORKSPACE_BUCKET_MISSING: { status: 500, meaning: "The organization's workspace storage does not exist yet. Contact support." },
  /** 500 — The organization's workspace storage is misconfigured. Contact support. */
  WORKSPACE_BUCKET_NOT_OURS: { status: 500, meaning: "The organization's workspace storage is misconfigured. Contact support." },
  /** 500 — The organization's workspace storage could not be created. */
  WORKSPACE_BUCKET_PROVISION_FAILED: { status: 500, meaning: "The organization's workspace storage could not be created." },
  /** 404 — The workspace has no file at this path. */
  WORKSPACE_FILE_NOT_FOUND: { status: 404, meaning: "The workspace has no file at this path." },
  /** 422 — The stored git reference is unreadable. Write it again. */
  WORKSPACE_GIT_REFERENCE_CORRUPT: { status: 422, meaning: "The stored git reference is unreadable. Write it again." },
  /** 500 — The git project behind the reference could not be looked up. */
  WORKSPACE_GIT_REFERENCE_LOOKUP_FAILED: { status: 500, meaning: "The git project behind the reference could not be looked up." },
  /** 404 — The workspace has no git reference at this path. */
  WORKSPACE_GIT_REFERENCE_NOT_FOUND: { status: 404, meaning: "The workspace has no git reference at this path." },
  /** 404 — The git project behind the reference does not exist, or the caller may not see it. */
  WORKSPACE_GIT_REFERENCE_TARGET_NOT_FOUND: { status: 404, meaning: "The git project behind the reference does not exist, or the caller may not see it." },
  /** 400 — The workspace name holds no letter or digit. */
  WORKSPACE_INVALID_NAME: { status: 400, meaning: "The workspace name holds no letter or digit." },
  /** 404 — No such workspace in this organization. */
  WORKSPACE_NOT_FOUND: { status: 404, meaning: "No such workspace in this organization." },
  /** 409 — A folder already has this path, so a file cannot be written there. */
  WORKSPACE_PATH_IS_FOLDER: { status: 409, meaning: "A folder already has this path, so a file cannot be written there." },
  /** 412 or 409 — The file changed during the operation. On `412`, read it again before you retry. On `409`, retry the same request. */
  WORKSPACE_PRECONDITION_FAILED: { status: 412, otherStatuses: [409], meaning: "The file changed during the operation. On `412`, read it again before you retry. On `409`, retry the same request." },
  /** 403 — The platform reserves this path, so it cannot be changed. */
  WORKSPACE_RESERVED_PATH: { status: 403, meaning: "The platform reserves this path, so it cannot be changed." },
  /** 409 — The organization already has a workspace whose name gives the same slug. */
  WORKSPACE_SLUG_CONFLICT: { status: 409, meaning: "The organization already has a workspace whose name gives the same slug." },
  /** 500 — The workspace storage failed. */
  WORKSPACE_STORAGE_FAILED: { status: 500, meaning: "The workspace storage failed." },
  /** 413 — The file has too many versions to list. The same request is refused again. */
  WORKSPACE_VERSION_HISTORY_TOO_LARGE: { status: 413, meaning: "The file has too many versions to list. The same request is refused again." },
  /** 400 — The version records a deletion and holds no content. Pick a file version from the history. */
  WORKSPACE_VERSION_IS_DELETE_MARKER: { status: 400, meaning: "The version records a deletion and holds no content. Pick a file version from the history." },
  /** 404 — The file has no such version that can still be recovered. */
  WORKSPACE_VERSION_NOT_FOUND: { status: 404, meaning: "The file has no such version that can still be recovered." },
  /** 413 — The version is over 5 GiB, so it cannot be restored. */
  WORKSPACE_VERSION_TOO_LARGE_TO_REVERT: { status: 413, meaning: "The version is over 5 GiB, so it cannot be restored." }
} as const;
