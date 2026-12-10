import { invalidInput } from "../../errors";
import type { V1RouteCommand } from "./route-command";

/**
 * The routes a chat VISITOR calls. Each authenticates with a chat-session token
 * and refuses the organization API key, so sending them the key can only fail.
 *
 * `test/unit/v1-chat-session-routes.test.ts` holds this list equal to the backend:
 * the descriptors whose `access` admits the chat-session token — which the backend
 * applies through `@V1Route` — plus the one handler that reads the token's header
 * itself, the refresh exchange.
 */
export const CHAT_SESSION_ROUTES: ReadonlySet<string> = new Set([
  "ChatHistoryList",
  "ChatResumeStream",
  "ChatSendMessageStream",
  "ChatStopTurn",
  "ChatTurnStatus",
  "ChatUploadAttachments",
  "DeploymentChatSessionRefresh"
]);

export function takesChatSessionToken(entry: V1RouteCommand): boolean {
  return CHAT_SESSION_ROUTES.has(entry.route);
}

/**
 * The token for a route that needs one, `undefined` for every other route.
 *
 * From the environment and never a flag: a flag's value is in the shell history
 * and in the process list, and this is a live credential.
 *
 * @throws when the route needs a token and the variable is unset or blank — before
 *   any request leaves.
 */
export function chatSessionTokenFor(entry: V1RouteCommand): string | undefined {
  if (!takesChatSessionToken(entry)) return undefined;
  const token = process.env.NEXUS_CHAT_SESSION_TOKEN?.trim();
  if (token) return token;
  throw invalidInput(
    "This route takes a chat-session token, not your API key, and NEXUS_CHAT_SESSION_TOKEN is not set.",
    "Mint one with `nexus chat session <deployment-id> --json` and export its token as NEXUS_CHAT_SESSION_TOKEN."
  );
}
