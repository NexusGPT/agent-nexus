/**
 * Appended to `nexus conversation call`: what a call costs, the overrides it takes, and what it answers.
 */

export const CALL_NOTES = `
Examples:
  $ nexus conversation call --deployment-id 11111111-1111-4111-8111-111111111111 --to-phone-number +32471234567 --yes
  $ nexus conversation call --deployment-id 11111111-1111-4111-8111-111111111111 --to-phone-number +32471234567 \\
      --overrides '{"language":"nl-BE","voice":{"provider":"gpt-live","model":"gpt-live-1.1","voiceId":"brise"}}' --yes
  $ nexus conversation call --deployment-id 11111111-1111-4111-8111-111111111111 --to-phone-number +32471234567 \\
      --overrides ./french-call.json --notes "Customer asked for a callback" --yes --json

Notes:
  A REAL PHONE RINGS, and the call is billed from the moment it connects.
  Without a terminal and without --yes it refuses and dials nothing.

  OVERRIDES CHANGE THIS CALL ONLY. The deployment is not changed. One object:
    prompt        {mode: "replace" | "append", text}
    firstMessage  the opening line
    language      BCP-47, e.g. fr-BE
    voice         {provider, model?, voiceId} — pick it from "nexus deployment voices"
    tools         {agentToolConfigIds: [...]} — a subset of the agent's own tools
  Every override is checked BEFORE anything is dialled: a voice the model does
  not offer, an unknown model, or a tool the agent does not hold is a 400.

  THE ANSWER IS {callSid, sessionId}. callSid is the id "nexus conversation
  hang-up" and "nexus conversation recording" take.

  Needs voice_sessions:execute.`;
