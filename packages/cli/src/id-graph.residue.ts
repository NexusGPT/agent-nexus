import { SELF_CLOSING_RESIDUE } from "./id-graph.residue.self-closing";
import type { ResidueEntry } from "./id-graph.residue.types";

/**
 * THE PARAMS NO DERIVATION RULE CAN RESOLVE, AND WHY EACH ONE CANNOT.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * WHY THIS TABLE IS SHORT, AND WHY IT MUST STAY SHORT
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `id-graph.producer.ts` resolves a param to its producing leaf with two rules that read
 * the ROUTE TREE, never a list written by hand. A hand-written id map beside an
 * evolving API is the same defect `command-universe.ts` deleted one layer up: it
 * goes stale in silence, and a harness driven by a stale map reads exactly like
 * one driven by a complete map.
 *
 * So this file holds only the residue — the params where BOTH derived rules
 * decline — and every row states which kind of residue it is. The reason is the
 * whole value of a row: "unresolved" as a single bucket would put a param that
 * needs a fixture next to one that needs nothing but a `bindCommand` call, and
 * those have opposite remedies.
 *
 * 🚨 AN UNRESOLVED PARAM THAT IS NOT IN THIS TABLE IS A GATE FAILURE, never a
 * skip. `id-graph.test.ts` asserts that, and it is the mechanism that stops the
 * population decaying: a new leaf whose param nothing can produce turns the
 * build red until somebody either makes it resolvable or says here why it is
 * not. Deleting a row is never how a red build is fixed.
 *
 * ⚠️ THE SELF-CLOSING ROWS LIVE IN `id-graph.residue.self-closing.ts` — the
 * params a code change in a PRODUCER resolves with no edit here. The rows below
 * are the ones no producer can serve at all.
 */
export const RESIDUE: readonly ResidueEntry[] = [
  {
    leaf: "execution node-result",
    param: "nodeId",
    reason: "payload-field",
    because:
      "A node id exists only inside an execution's own response body. There is no collection " +
      "route that lists the nodes of an execution, so the value has to be read out of " +
      "`execution get` rather than listed. Threading it needs a payload-field source, which " +
      "this graph deliberately does not have: reading an id out of a response shape means " +
      "encoding that shape here, and the shape is the thing the sweep exists to check."
  },
  {
    leaf: "workflow node webhook-secret",
    param: "nodeId",
    reason: "payload-field",
    because:
      "A workflow's node ids exist only inside the workflow's own detail body - `workflow get` " +
      "returns them under `.nodes[].id`. There is no collection route that lists a workflow's " +
      "nodes, so the value cannot be listed, only read out of that response, which is the " +
      "payload-field source this graph deliberately does not have. The leaf also answers with " +
      "a CREDENTIAL, so it is one the sweep should not be executing against a live " +
      "organisation and printing: staying unresolved here is what keeps it out of that run."
  },
  {
    leaf: "conversation recording",
    param: "callSid",
    reason: "external-key",
    because:
      "A call id is Twilio's `CA…` sid, or a voice session's uuid, and it reaches a caller only " +
      "inside the `call.ended` / `call.recording_available` event payload. `GET /calls/live` " +
      "lists only calls still in progress, which have no recording yet, and no route lists " +
      "ended ones, so no leaf can produce a usable id. The leaf also answers with a presigned " +
      "bearer URL to the audio, so staying unresolved keeps it out of a live sweep's output."
  },
  {
    leaf: "conversation call-details",
    param: "callSid",
    reason: "external-key",
    because:
      "The same call id `conversation recording` takes. It reaches a caller in the response of " +
      "`conversation call`, which dials a real phone number and so is never run by a sweep, or " +
      "inside the `call.*` event payloads. `GET /calls/live` lists in-progress calls, but it is " +
      "a sibling route rather than the collection `/calls/:callSid` hangs from, and no route " +
      "lists ended calls, so neither derivation rule can produce the id."
  },
  {
    leaf: "workflow node validate-variables",
    param: "nodeId",
    reason: "payload-field",
    because:
      "The same node id `workflow node webhook-secret` takes, and the same reason: a workflow's " +
      "node ids exist only inside `workflow get`'s `.nodes[].id`, and no collection route lists " +
      "them. Threading it needs the payload-field source this graph deliberately does not have."
  },
  {
    leaf: "agent-tool get",
    param: "toolId",
    reason: "producer-needs-its-own-id",
    because:
      "`agent-tool list` serves this collection and IS bound, but its own route is " +
      "`/agents/:agentId/tools` - it needs an agent id before it can list anything, and the " +
      "runner calls every producer with no arguments. Threading it needs a second hop: list " +
      "the agents, thread one id into the tool list, then read a tool id out of that."
  },
  {
    leaf: "customer get-by-external-id",
    param: "externalUserId",
    reason: "external-key",
    because:
      "The key belongs to the CALLER's system, not to Nexus. No Nexus route can list one, and " +
      "a customer that happens to carry an external id today is a row somebody seeded. " +
      "Reaching this leaf honestly needs a fixture with a known external id, in " +
      "`seed-sweep-fixtures.sh`, not a producer here."
  },
  {
    leaf: "permissions access",
    param: "resourceType",
    reason: "enum-not-an-id",
    because:
      "A closed set of resource kinds, not an id. It is spelled as a path segment, which makes " +
      "it look like every other `:param` in this file, and it is the one shape a producer leaf " +
      "can never serve. The values belong on the flag as `.choices()`."
  },
  {
    leaf: "permissions access",
    param: "resourceId",
    reason: "payload-field",
    because:
      "Meaningful only in combination with the `resourceType` above it — the collection to list " +
      "depends on which enum value was chosen. A single producer route cannot express that, " +
      "and picking one arbitrarily would exercise one resource kind while reporting coverage " +
      "of the leaf."
  },
  {
    leaf: "permissions list-accessible",
    param: "resourceType",
    reason: "enum-not-an-id",
    because:
      "The same closed set of resource kinds as `permissions access`, spelled as a path " +
      "segment. No list route can produce one, and the positional already refuses anything " +
      "outside the contract's values at parse time. Sweeping it would mean choosing which " +
      "kind to ask about, which is a fixture decision rather than a producer."
  },
  ...SELF_CLOSING_RESIDUE
];

/** The declared reason for one leaf's param, or `undefined` when nothing declares it. */
export function residueFor(leaf: string, param: string): ResidueEntry | undefined {
  return RESIDUE.find((entry) => entry.leaf === leaf && entry.param === param);
}
