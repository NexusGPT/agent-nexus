/**
 * The hand-written help of the two live video avatar verbs.
 *
 * Module-level consts rather than template literals inside the registrars: this
 * package's pattern, so each registrar reads as wiring.
 */

/** Appended to `nexus deployment avatar-session`. */
export const AVATAR_SESSION_NOTES = `
Examples:
  $ nexus deployment avatar-session 11111111-1111-4111-8111-111111111111
  $ nexus deployment avatar-session 11111111-1111-4111-8111-111111111111 --json
  $ nexus deployment avatar-session-end 11111111-1111-4111-8111-111111111111 22222222-2222-4222-8222-222222222222

Notes:
  🔴 THIS STARTS A BILLED VIDEO SESSION IMMEDIATELY, AND IT MUST BE ENDED. The
  video provider bills by the second from the moment this answers, on your
  organization's OWN provider account, until the call ends or reaches the
  deployment's avatarSettings.maxCallSeconds. Nothing here waits for a client
  to join. If you are not going to use the session, end it at once with
  "nexus deployment avatar-session-end <deployment-id> <session-id>".

  THE RESULT IS FOR YOUR CLIENT, AND THIS COMMAND DOES NOT RUN THE CALL. It
  prints two short-lived credentials. Your own app has to join the returned
  room: connect to avatar.serverUrl with avatar.token (LiveKit), wait for the
  participant avatar.avatarIdentity to publish its video, open the voice
  WebSocket at websocketPath with token, forward the audio that socket sends
  to the avatar as PCM16 mono at avatar.audioSampleRate, and play the avatar's
  audio and video tracks. The steps are in the API reference under
  Deployments, "Live video avatar sessions".

  token EXPIRES AFTER expiresInSeconds AND IS SINGLE USE. Mint when the client
  is ready to connect, not ahead of time.

  THERE IS NO BODY AND NO FLAG TO CHOOSE THE AVATAR. Which avatar, how long and
  how many at once are the deployment's avatarSettings; see
  "nexus deployment update --help".

  REFUSALS: 403 FORBIDDEN when the deployment is inactive, is not EMBED or API,
  has voice off, has the avatar off, or has no avatar chosen. 404 NOT_FOUND for
  a deployment that is not in your organization. 409 when every one of
  avatarSettings.maxConcurrentCalls is in use or the video provider is at
  capacity; retry in a few minutes. 503 when the organization has no usable
  Runway or LiveKit key ("nexus avatar list" names which; store one with
  "nexus vault set"). 502 when the video provider did not start the session.

  Needs the voice_sessions:execute scope.`;

/** Appended to `nexus deployment avatar-session-end`. */
export const AVATAR_SESSION_END_NOTES = `
Examples:
  $ nexus deployment avatar-session-end 11111111-1111-4111-8111-111111111111 22222222-2222-4222-8222-222222222222
  $ nexus deployment avatar-session-end 11111111-1111-4111-8111-111111111111 22222222-2222-4222-8222-222222222222 --json

Notes:
  IT CANCELS THE VIDEO PROVIDER'S SESSION, WHICH STOPS ITS BILLING, and frees
  the deployment's concurrency slot. <session-id> is the sessionId that
  "nexus deployment avatar-session" printed.

  SUCCESS IS NOT PROOF THE ID NAMED ANYTHING. The answer is the same for a
  session that was running, one that had already ended, and an id that never
  existed in your organization. That is deliberate: a different answer for an
  unknown id would confirm which ids exist. So this is safe to repeat, and a
  mistyped id is not reported.

  A FAILURE WITH HTTP_502 MEANS THE SESSION IS NOT ENDED. The video provider
  could not be told to cancel, so the session may still be billing and still
  holds its slot. Run the command again.

  CLOSING THE VOICE WEBSOCKET ENDS THE AVATAR TOO. Use this for a session whose
  socket was never opened, or to drop the face before the call.

  Needs the voice_sessions:execute scope.`;
