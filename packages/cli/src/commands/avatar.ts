import type { Command } from "commander";

import { registerAvatarListCommand } from "./avatar/list.command";

/**
 * `nexus avatar …` — the video avatars an organization can show a voice call
 * with.
 *
 * ## One leaf, and why it is `list` and not `runway`
 *
 * The route is `GET /avatars/runway`: the path names the provider because the
 * rows are the provider's own, read live from the Runway project behind the
 * organization's key. The verb here is still `list`, the word every other noun
 * in this CLI uses for "show me what there is", and the provider is stated in
 * the description and the help rather than in the command path. One provider
 * exists; if a second arrives it becomes a `--provider` flag whose default is
 * today's behaviour, which adds to this command instead of renaming it. A
 * rename would be a breaking change to a published command path.
 *
 * ## What is NOT here
 *
 * Starting and ending a call belongs to a deployment (`nexus deployment
 * avatar-session` / `avatar-session-end`), choosing an avatar is a deployment
 * setting (`nexus deployment update`), and the keys the avatar runs on are
 * stored with `nexus vault set`.
 */
export function registerAvatarCommands(program: Command): void {
  const avatar = program
    .command("avatar")
    .description("List the video avatars a deployment's voice call can be shown with")
    .addHelpText(
      "after",
      `
Examples:
  $ nexus avatar list
  $ nexus avatar list --json

Notes:
  A LIVE VIDEO AVATAR IS A FACE ON A VOICE CALL. The conversation is the
  deployment's ordinary voice session; the avatar lip-syncs its audio. Setting
  one up takes four steps, in this order:
    1. store your Runway and LiveKit keys:   nexus vault set runway --body -
                                             nexus vault set livekit --body -
    2. pick an avatar:                       nexus avatar list
    3. turn it on for an EMBED or API deployment, with voice on as well:
                                             nexus deployment update --help
    4. start a call from your own app:       nexus deployment avatar-session --help
  The avatars are your organization's own, in its own Runway account, and live
  video is billed to that account.`
    );

  registerAvatarListCommand(avatar, program);
}
