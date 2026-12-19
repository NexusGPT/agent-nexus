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
  $ nexus conversation call --deployment-id 11111111-1111-4111-8111-111111111111 --to-phone-number +32471234567 \\
      --overrides '{"voicemail":{"action":"leave_message","messages":{"fr":"Bonjour, rappelez-nous au 02 123 45 67."}}}' --yes

Notes:
  A REAL PHONE RINGS, and the call is billed from the moment it connects.
  Without a terminal and without --yes it refuses and dials nothing.

  OVERRIDES CHANGE THIS CALL ONLY. The deployment is not changed. One object:
    prompt        {mode: "replace" | "append", text}
    firstMessage  the opening line
    language      BCP-47, e.g. fr-BE
    voice         {provider, model?, voiceId} — pick it from "nexus deployment voices"
    tools         {agentToolConfigIds: [...]} — a subset of the agent's own tools
    voicemail     {action: "agent" | "hang_up" | "leave_message", messages?: {lang: text}}
                  — what the call does when a voicemail answers it
  Every override is checked BEFORE anything is dialled: a voice the model does
  not offer, an unknown model, a tool the agent does not hold, or a
  leave_message with no message in the call's language is a 400.

  A VOICEMAIL IS DETECTED ONLY WHEN ASKED. With voicemail hang_up or
  leave_message, the carrier listens for a machine; once its greeting ends the
  call hangs up, or says the message in the call's voice and then hangs up. A
  person answering changes nothing. Unset, the agent talks to whatever answers.
  "nexus conversation call-details" then reports answeredBy and
  voicemailOutcome.

  THE ANSWER IS {callSid, sessionId}. callSid is the id "nexus conversation
  hang-up" and "nexus conversation recording" take.

  Needs voice_sessions:execute.`;
