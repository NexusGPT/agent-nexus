/**
 * LIVE VIDEO AVATAR — a streaming voice session shown with a talking face.
 *
 * The avatar is a FACE ON THE VOICE CALL, not a second conversation. The
 * conversation still runs on the voice relay WebSocket the voice-session mint
 * documents (prompts, tools, transcripts and voice billing are the voice
 * call's); what this file adds is the room the face is rendered in, the list of
 * faces an organization can choose from, and the deployment settings group that
 * turns it on.
 *
 * ## Two credentials, and neither is the organization API key
 *
 * {@link AvatarSession} carries `token` (the voice relay credential, single use)
 * and `avatar.token` (a LiveKit token for the room). Both are short-lived and
 * both are what a server hands to its browser; the API key that minted them
 * stays on the server.
 *
 * ## Every mint is billed
 *
 * The video provider bills by the second from the moment a session exists, on
 * the organization's OWN provider account, until the call ends or reaches the
 * deployment's `maxCallSeconds`. See `client.deployments.endAvatarSession()`.
 */

// ============================================================================
// Deployment settings: `settings.avatarSettings`
// ============================================================================

/**
 * Who listens, thinks, speaks and renders the face. One setup exists today:
 * the Nexus voice relay runs the conversation and Runway lip-syncs its audio.
 */
export type AvatarSetup = "voice_relay_runway";

/**
 * The Runway avatar that renders the face: one the organization created
 * (`custom`, an `id` from `client.avatars.listRunway()`) or one of Runway's own
 * (`runway-preset`).
 */
export type AvatarSelection =
  | { type: "custom"; avatarId: string }
  | { type: "runway-preset"; presetId: string };

/**
 * The `avatarSettings` group of an `EMBED` or `API` deployment's settings.
 *
 * Written through `client.deployments.update()`; top-level settings groups are
 * patched independently, so sending this group leaves every other group alone:
 *
 * ```ts
 * const avatarSettings: AvatarSettings = {
 *   enabled: true,
 *   setup: "voice_relay_runway",
 *   avatar: { type: "custom", avatarId },
 *   maxCallSeconds: 300,
 *   maxConcurrentCalls: 1
 * };
 * await client.deployments.update(deploymentId, { settings: { avatarSettings } });
 * ```
 *
 * 🔴 `enabled: true` IS NOT ENOUGH ON ITS OWN. An avatar call also needs
 * `voiceSettings.enabled` on the same deployment and a non-null `avatar`; the
 * mint answers 403 while any of the three is missing.
 *
 * A `type` alias and not an `interface` because it is a value of the
 * deployment's `settings`, which is JSON: TypeScript gives an alias an implicit
 * index signature and an interface none, so an interface-typed value is not
 * assignable to `JsonValue` and the call above would not compile.
 */
export type AvatarSettings = {
  /** Whether the deployment's voice call is shown with the avatar. */
  enabled: boolean;
  setup: AvatarSetup;
  /** `null` until an avatar is chosen; an avatar call is refused while it is. */
  avatar: AvatarSelection | null;
  /**
   * Hard cap on one avatar call, in seconds: an integer from 10 to 1800. Live
   * video is billed by the second, so the server enforces the cap whatever the
   * client does.
   */
  maxCallSeconds: number;
  /** How many avatar calls this deployment may run at once: an integer from 1 to 50. */
  maxConcurrentCalls: number;
};

// ============================================================================
// Avatar sessions
// ============================================================================

/**
 * The room the avatar is rendered in.
 *
 * The client joins `serverUrl` with `token`, forwards the audio the voice relay
 * sends it to the participant `avatarIdentity` as PCM16 mono at
 * `audioSampleRate`, and plays that participant's audio and video tracks.
 */
export interface AvatarRoom {
  /** The video provider. One exists today. */
  provider: "runway";
  /** LiveKit server URL (`wss://…`) to connect the room to. */
  serverUrl: string;
  /** LiveKit token for the room. It can subscribe and publish data, never media. */
  token: string;
  roomName: string;
  /** Identity of the participant that publishes the avatar's audio and video. */
  avatarIdentity: string;
  /** Sample rate, in Hz, the avatar expects its audio at. Any other rate is silently ignored. */
  audioSampleRate: number;
  /**
   * The call is cut off this many seconds after the session is created, however
   * late the voice WebSocket is opened.
   */
  maxDurationSeconds: number;
}

/**
 * Response from `client.deployments.createAvatarSession()`.
 *
 * The first five fields are exactly what the voice-session mint returns, with
 * the same meanings: the conversation runs on that same WebSocket.
 */
export interface AvatarSession {
  /** Voice relay token: short-lived and single use. */
  token: string;
  /** Session id. Pass it to `client.deployments.endAvatarSession()`. */
  sessionId: string;
  /** Seconds until `token` expires. Open the voice WebSocket before then. */
  expiresInSeconds: number;
  /** WebSocket path to open against the API host, e.g. `/voice-relay-web`. */
  websocketPath: string;
  /**
   * Absolute WebSocket URL to dial for this session, e.g.
   * `wss://api.nexusgpt.io/voice-relay-web`. Prefer it to `websocketPath`: it names
   * the host the call was routed to, which may differ from the API host.
   */
  websocketUrl: string;
  /** The room the face is rendered in. */
  avatar: AvatarRoom;
}

/**
 * Response from `client.deployments.endAvatarSession()`.
 *
 * The same body whether the session was running, had already ended, or never
 * existed in the caller's organization.
 */
export interface EndAvatarSessionResponse {
  sessionId: string;
  ended: true;
}

// ============================================================================
// Avatar list
// ============================================================================

/** One avatar in the organization's own Runway project. */
export interface RunwayAvatar {
  type: "custom";
  /** What `AvatarSelection` takes as `avatarId`. */
  id: string;
  name: string;
  /** Short-lived signed display URL, or `null`. For a picker only; never store it. */
  imageUrl: string | null;
  /** Runway's own status. Only a `READY` avatar can render a call. */
  status: string;
}

/** Response from `client.avatars.listRunway()`. */
export interface ListRunwayAvatarsResponse {
  avatars: RunwayAvatar[];
}

/**
 * `error.details` of the 424 `AVATAR_PROVIDER_NOT_CONFIGURED` that
 * `client.avatars.listRunway()` rejects with while the organization's vault has
 * no usable key for a provider the avatar needs. Store the missing ones with
 * `client.vault.setSecret()`.
 */
export interface AvatarProviderNotConfiguredDetails {
  missing: ("runway" | "livekit")[];
}
