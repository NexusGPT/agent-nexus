/**
 * Appended to `nexus conversation call-details`: what the read-back says about a call,
 * and how each part reads while the call is still going.
 */

export const CALL_DETAILS_NOTES = `
Examples:
  $ nexus conversation call-details CA0123456789abcdef0123456789abcdef
  $ nexus conversation call-details CA0123456789abcdef0123456789abcdef --json

Notes:
  WHAT THE CALL RAN ON, NOT WHAT WAS ASKED. served is the provider, model,
  voice, language, prompt version and tools the call actually used — a
  retired model reads as its replacement. overrides is what the call was
  placed with ("nexus conversation call --overrides"). served is null for a
  call that never opened a voice session.

  state IS in_progress, ended OR missed. ended means answered, over and billed;
  missed is an outbound call nobody answered, with the carrier's reason in
  endReason (no-answer, busy, failed or canceled). durationSeconds and priceUsd
  stay null until the call has ended.

  WHO ANSWERED, AND WHAT THE CALL DID ABOUT A VOICEMAIL. answeredBy is the
  carrier's answering-machine verdict (human, machine_end_beep, fax, ...) and
  voicemailOutcome is hung_up, message_left or message_unavailable. Both are
  null unless the call's voicemail choice was hang_up or leave_message —
  set on the deployment, or per call with
  --overrides '{"voicemail":{"action":"hang_up"}}'.

  THE TRANSCRIPT IS THE SAME ONE call.ended CARRIES: one "User:" or "Agent:"
  line per spoken turn, null before the first turn.

  THE ID IS A CALL'S, NOT A CONVERSATION'S: the callSid "nexus conversation
  call" returns, or the one call.ended carries. Another organization's call is
  a 404, exactly like an unknown one.

  Needs conversations:read.`;
