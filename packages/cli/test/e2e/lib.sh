#!/usr/bin/env bash
# Shared helpers for CLI E2E flow scripts.
#
# Sourced by 01-hello-agent.sh and future flow scripts. Each flow MUST set
# `set -euo pipefail` itself — sourcing here would silently mask a flow that
# forgets to declare safety. We only export helpers and configuration.
#
# Provides: name prefix, unique run id, jq check, nexus binary resolution,
# the `nx` wrapper, the failure-dump registry, and a prod-guard.

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

# Every artifact created by an E2E flow MUST start with this prefix so the
# shared CI org stays auditable and a future reaper can vacuum stale data.
E2E_PREFIX="${E2E_PREFIX:-nexus_e2e}"

# Unique suffix per run. Three components so two runs starting in the same
# second on a containerised runner (where $$ can repeat across PID namespaces)
# don't collide: epoch, PID, and 4 hex bytes of /dev/urandom.
if [[ -z "${E2E_RUN_ID:-}" ]]; then
  E2E_RUN_ID="$(date +%s)-$$-$(od -An -N4 -tx1 /dev/urandom | tr -d ' \n')"
fi

# Resolve the nexus binary into an array so paths with spaces survive.
# Local dev uses the dist build; CI installs @agent-nexus/cli globally.
if [[ -n "${NEXUS_BIN:-}" ]]; then
  # Caller passed a single command; split on whitespace into the array.
  read -r -a NEXUS_BIN_CMD <<< "${NEXUS_BIN}"
elif command -v nexus >/dev/null 2>&1; then
  NEXUS_BIN_CMD=(nexus)
elif [[ -f "${BASH_SOURCE%/*}/../../dist/index.js" ]]; then
  # -f, not -x: `pnpm build` lands a normal Node module without the
  # executable bit; we invoke it via `node`, so file existence is the
  # right precondition.
  NEXUS_BIN_CMD=(node "${BASH_SOURCE%/*}/../../dist/index.js")
else
  echo "ERROR: nexus binary not found. Install @agent-nexus/cli or run pnpm --filter @agent-nexus/cli build" >&2
  exit 2
fi

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

require_jq() {
  if ! command -v jq >/dev/null 2>&1; then
    echo "ERROR: jq required" >&2
    exit 2
  fi
}

stamp() {
  printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"
}

# Generate an E2E-prefixed name for a given resource kind.
e2e_name() {
  local kind="$1"
  echo "${E2E_PREFIX}_${kind}_${E2E_RUN_ID}"
}

# Dump diagnostic context when an assertion fails. Each flow calls
# `register_dump <label> <file>` to register a file the harness should cat
# on failure — the trap then dumps everything for the cron alert.
DUMP_FILES=()
register_dump() {
  DUMP_FILES+=("$1=$2")
}

# The dump's text, on stdout, built once. Separated from the routing below so the
# registered files are read EXACTLY ONCE: the trap runs immediately before the
# flow's `rm -rf "${WORKDIR}"`, and reading them twice to write them to two
# destinations is a window in which the two copies can disagree.
_diagnostic_dump_body() {
  echo ""
  echo "=== DIAGNOSTIC DUMP ($(basename "$0")) ==="
  for entry in "${DUMP_FILES[@]}"; do
    local label="${entry%%=*}"
    local file="${entry#*=}"
    echo "--- ${label} (${file}) ---"
    if [[ -f "${file}" ]]; then
      cat "${file}"
    else
      echo "(missing)"
    fi
  done
}

# 🚨 THE DUMP IS THE ONLY PLACE A THIRD-PARTY OUTAGE IS CAPTURED, AND UNTIL NOW IT
# REACHED THE LOG AND NOTHING ELSE.
#
# `scripts/cli-e2e-classify-failure.sh` decides WHY a red happened, and every input
# it had was run METADATA — tree shas, the /api/version bracket, the deploy run
# history — plus one single-token enum from Flow C. None of those has a value
# meaning "an upstream dependency answered 5xx", so a changed tree with no deploy
# lands on `REPO` and tells the reader to bisect. Measured on run 36699621919
# (2026-09-30): ZeroEntropy was returning 503, the verdict was REPO, and the
# instruction was to bisect nine days of commits against 9f9f6d8137.
#
# The evidence was already on disk at that moment. `collection query`'s `--json`
# output — a registered dump — held the CLI's own error envelope:
#
#   {"error":{"message":"API error (503): Zero Entropy API error: ...","code":"HTTP_503"}}
#
# So this writes the dump to a file as well as to stderr, and the classifier reads
# that file. The JUDGEMENT deliberately does not live here: it lives in the
# classifier, which `scripts/__tests__/cli-e2e-classify-upstream.spec.ts` can
# drive end to end without a runner, a network or an outage. This half is a copy,
# so there is nothing here to get subtly wrong.
#
# Nothing new is exposed. Every byte written here is already printed to the CI log
# in full by the line above it, and the destination is a runner-local temp file.
#
# ⚠️ THE APPEND IS GUARDED, AND THE GUARD IS LOAD-BEARING. Every flow runs under
# `set -euo pipefail` and this function is called from a cleanup trap, one line
# before `exit "$(cleanup_verdict "${rc}")"`. An unwritable destination would
# otherwise abort the trap and REPLACE the flow's own exit code — turning a
# diagnostic aid into something that can rewrite the verdict it exists to explain.
dump_diagnostics() {
  if [[ ${#DUMP_FILES[@]} -eq 0 ]]; then
    return
  fi
  local body
  body="$(_diagnostic_dump_body)"
  printf '%s\n' "${body}" >&2
  if [[ -n "${CLI_E2E_DIAGNOSTIC_DUMP_FILE:-}" ]]; then
    # Appended, never truncated: Flow A, Flow B and Flow C share one path, and a
    # run where two of them failed has two causes worth reading.
    printf '%s\n' "${body}" >> "${CLI_E2E_DIAGNOSTIC_DUMP_FILE}" 2>/dev/null || true
  fi
}

# Refuse to proceed against an unknown target. There are three layers:
#  1. NEXUS_E2E_ALLOW_DEFAULT=1 — local opt-out, run against the active CLI
#     profile with a loud warning. Caller owns the data.
#  2. NEXUS_PROFILE must resolve to an explicit base URL — either via
#     NEXUS_BASE_URL env var (CI sets it at the job level) or via the
#     profile's persisted baseUrl from `auth login --base-url …`.
#  3. The resolved URL must not match ANY prod host. NEXUS_E2E_ALLOW_PROD=1
#     overrides for genuinely-intended prod runs.
#
# 🚨 PRODUCTION SERVES MORE THAN ONE HOSTNAME, IN MORE THAN ONE REGION, so this is
# a LIST and a single string here is a hole. Every environment in
# `deployment/config.yml` that runs with `node_env: production` — the EU backend
# AND the US one — declares a `domain` plus any `extra_domains`, and `porter
# apply` unions that list into the ingress, so a host that has ever been attached
# keeps answering. A guard naming only some of them lets a run resolving to any
# of the others straight through, and this suite CREATES `nexus_e2e_*` agents,
# deployments and collections in whatever tenant it reaches.
#
# So the list is never typed here. It is `production-api-hosts.txt` beside this
# file, generated from that config by `scripts/print-production-api-hosts.mjs` —
# the same list the reaper (`scripts/cli-e2e-reap-orphans.mjs`) reads — and
# `scripts/__tests__/cli-e2e-production-guards.spec.ts` reds the moment the two differ, so
# the copy cannot lag a new region or host.
#
# 🚨 IT IS A FILE IN THIS DIRECTORY, NOT A CALL TO THAT SCRIPT, because this suite
# also runs in the public mirror (NexusGPT/agent-nexus), which holds `packages/`
# and neither `scripts/` nor `deployment/config.yml`. Reaching out of the package
# here fails every flow there before it tests anything, while this repository's own
# run stays green; that spec runs a copy of this directory alone to catch it. A
# missing or empty list REFUSES the run.
#
# ⚠️ WIDENING THIS TO THE REGISTRABLE DOMAIN IS NOT THE FIX AND IS WORSE THAN
# THE HOLE. The match below is a SUBSTRING test, and `api-staging.gpt.nexus`
# contains `gpt.nexus` — so a `gpt.nexus` entry would refuse the staging target
# this suite exists to run against. The reader returns full hostnames only.
PROD_HOSTS_FILE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/production-api-hosts.txt"

# Fill PROD_API_HOSTS from the list, or refuse the run. Exit 2 on any failure:
# an empty or unreadable list is a guard that cannot name production.
resolve_prod_api_hosts() {
  if [[ ! -r "${PROD_HOSTS_FILE}" ]]; then
    echo "ERROR: could not read the production host list (${PROD_HOSTS_FILE}); refusing to run." >&2
    exit 2
  fi
  PROD_API_HOSTS=()
  local host
  while IFS= read -r host || [[ -n "${host}" ]]; do
    if [[ -n "${host}" ]]; then
      PROD_API_HOSTS+=("${host}")
    fi
  done < "${PROD_HOSTS_FILE}"
  if (( ${#PROD_API_HOSTS[@]} == 0 )); then
    echo "ERROR: the production host list is empty (${PROD_HOSTS_FILE}); refusing to run." >&2
    exit 2
  fi
}

assert_safe_target() {
  if [[ "${NEXUS_E2E_ALLOW_DEFAULT:-}" == "1" ]]; then
    echo "WARNING: running against the active CLI profile (NEXUS_E2E_ALLOW_DEFAULT=1)." >&2
    echo "WARNING: artifacts will be created under whatever org that profile authenticates as." >&2
    return
  fi
  if [[ -z "${NEXUS_PROFILE:-}" ]]; then
    cat >&2 <<'EOF'
ERROR: refusing to run without an explicit target.
  Set NEXUS_PROFILE=<profile> to scope every call to a known profile (CI uses 'ci'),
  or NEXUS_E2E_ALLOW_DEFAULT=1 to accept the active profile (your choice, your data).
EOF
    exit 2
  fi

  # Resolve the effective target URL. NEXUS_BASE_URL wins (env override),
  # otherwise read the profile's persisted baseUrl from `auth list`.
  local target_url=""
  if [[ -n "${NEXUS_BASE_URL:-}" ]]; then
    target_url="${NEXUS_BASE_URL}"
  else
    target_url=$("${NEXUS_BIN_CMD[@]}" auth list --json 2>/dev/null \
      | jq -r --arg p "${NEXUS_PROFILE}" '.[] | select(.name == $p) | .baseUrl // ""' \
      || echo "")
  fi

  if [[ -z "${target_url}" ]]; then
    cat >&2 <<EOF
ERROR: profile '${NEXUS_PROFILE}' has no base URL persisted.
  Set NEXUS_BASE_URL or re-login with one:
    nexus auth login --profile ${NEXUS_PROFILE} --base-url <url> --api-key …
EOF
    exit 2
  fi

  resolve_prod_api_hosts
  local matched_prod_host=""
  local prod_host
  for prod_host in "${PROD_API_HOSTS[@]}"; do
    if [[ "${target_url}" == *"${prod_host}"* ]]; then
      matched_prod_host="${prod_host}"
      break
    fi
  done

  if [[ -n "${matched_prod_host}" && "${NEXUS_E2E_ALLOW_PROD:-}" != "1" ]]; then
    cat >&2 <<EOF
ERROR: profile '${NEXUS_PROFILE}' resolves to a prod-looking URL (${target_url}).
  It matches the production host '${matched_prod_host}'.
  Refusing to create nexus_e2e_* artifacts in production.
  Override with NEXUS_E2E_ALLOW_PROD=1 only if this is genuinely intended.
EOF
    exit 2
  fi

  stamp "target: ${target_url} (profile=${NEXUS_PROFILE})"
}

# Wrapper so each flow can write `nx agent create ...` instead of repeating
# the binary path. If NEXUS_PROFILE is set (CI sets this to `ci`), every call
# is routed through that profile so the local default is never touched
# accidentally during a run.
nx() {
  if [[ -n "${NEXUS_PROFILE:-}" ]]; then
    "${NEXUS_BIN_CMD[@]}" --profile "${NEXUS_PROFILE}" "$@"
  else
    "${NEXUS_BIN_CMD[@]}" "$@"
  fi
}

# ---------------------------------------------------------------------------
# Cleanup accounting
# ---------------------------------------------------------------------------
#
# 🚨 A CLEANUP DELETE IS WRITTEN HERE, NEVER AT A CALL SITE. #3664 made every
# destructive CLI command REFUSE without `--yes` when stdin is not a terminal.
# Ten call sites each had to remember the flag; every one of them stopped
# deleting on 2026-08-15 and nothing went red, because a cleanup failure only
# ever printed to stderr. Five days later the staging org held 4363 orphan
# `nexus_e2e_*` rows. A call site cannot forget a flag it does not write, so
# `--yes --json` is appended HERE and the ledger below is fed automatically.
#
# `packages/cli/test/unit/e2e-cleanup-is-accounted.test.ts` refuses a delete
# that bypasses this helper. That gate is the rule; this comment is not.

E2E_LEAK_COUNT=0
E2E_LEAK_LIST=""

# Exit code for "the flow passed and the org is dirty". Distinct from 1 (an
# assertion failed) and from 2 (a precondition failed) so a reader — and a
# `::error::` consumer — can tell a CONTRACT failure from a LEAK without
# parsing prose.
E2E_LEAK_EXIT=3

# Run one cleanup delete and account for it.
#   cleanup_delete <label> <id> <nx args...>
# The `--yes --json` suffix and the >/dev/null are this helper's, not the
# caller's.
cleanup_delete() {
  local label="$1"; shift
  local id="$1"; shift
  stamp "cleanup: deleting ${label} ${id}"
  if ! nx "$@" --yes --json >/dev/null; then
    echo "cleanup: ${label} delete failed for ${id}" >&2
    E2E_LEAK_COUNT=$((E2E_LEAK_COUNT + 1))
    E2E_LEAK_LIST="${E2E_LEAK_LIST}
  ${label} ${id}"
  fi
}

# Decide the flow's exit code from its own status and the cleanup ledger.
# Echoes the code; the caller exits with it.
#
# A LEAK ONLY TURNS A PASSING FLOW RED, and that asymmetry is the whole design.
#
#  * rc == 0 and a delete failed — the flow created every resource, asserted
#    against it, and could not remove it. There is no benign reading, the org
#    is measurably dirtier than before the run, and this is the ONLY signal
#    that fires in hours rather than days. It goes red.
#  * rc != 0 and a delete failed — the flow aborted partway, so a resource it
#    never finished creating legitimately fails to delete. Reporting the leak
#    over the assertion failure would bury the informative half under the
#    derived one. The leak is printed; the flow's own code is kept.
#
# ⚠️ THIS DOES NOT MAKE THE SUITE LEAK-PROOF AND MUST NOT BE READ AS THOUGH IT
# DOES. A trap cannot run when the runner is evicted, when `timeout-minutes`
# cuts the job, or on SIGKILL. Those leaks are bounded by the reaper step in
# cli-e2e.yml, not by this function.
cleanup_verdict() {
  local rc="$1"
  if [[ "${E2E_LEAK_COUNT}" -eq 0 ]]; then
    echo "${rc}"
    return
  fi
  {
    echo ""
    echo "=== E2E LEAK: ${E2E_LEAK_COUNT} resource(s) survived cleanup ==="
    echo "${E2E_LEAK_LIST}"
  } >&2
  if [[ "${rc}" -eq 0 ]]; then
    echo "::error title=E2E leak::The flow PASSED but ${E2E_LEAK_COUNT} ${E2E_PREFIX}_* resource(s) could not be deleted from the staging org. The CLI contract is fine; the org is dirty." >&2
    echo "${E2E_LEAK_EXIT}"
  else
    echo "cleanup: the flow already failed (exit ${rc}); the leak above is reported but the flow failure is the headline." >&2
    echo "${rc}"
  fi
}

# Arm a cleanup function on EXIT and on the cancellation signals bash does
# not fire EXIT for by default. Each signal handler maps to its conventional
# 128+N exit code and then exit-s, which triggers the EXIT trap exactly once.
# Without this, GitHub Actions' `cancel-in-progress` SIGTERM mid-flow leaks
# every staging artifact the flow has created.
arm_traps() {
  local cleanup_fn="$1"
  trap "${cleanup_fn}" EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM
  trap 'exit 129' HUP
}

# Send one message, surviving a transient edge failure WITHOUT ever double-sending.
#
# `emulator send` is a POST: it writes the HUMAN message and starts an agent
# turn. A 502 from the edge proxy cannot tell us whether the server applied it
# before the connection died, so a blind retry can post the message twice and
# bill two model calls. That is why the SDK deliberately does not retry a POST,
# and why this cannot simply loop.
#
# So it asks instead. On a failed send it reads the session back: this session
# was created seconds earlier and nothing else writes to it, so "a HUMAN message
# exists" means the send landed and only its RESPONSE was lost. Only a session
# still holding zero HUMAN messages is re-sent to.
#
# A PROBE THAT CANNOT ANSWER IS NOT A SESSION WITH ZERO MESSAGES, and conflating
# the two reintroduces the double-send this helper exists to prevent — in exactly
# the window it exists for, since whatever 502s the send can 502 the probe. So the
# probe is polled until it ANSWERS, and an unread session refuses to re-send and
# fails instead. A duplicated user message costs more than a red CI job.
#
# Why this is needed at all: measured over every `CLI: E2E flows` failure since
# 2026-08-05, the 502-class ones land 0.7–2.6 minutes AFTER a staging
# `porter-deploy` reports success — never during the rollout — and always on this
# call, which is the longest in the flow (10–13 s against 1–3 s for every other).
# The assertions the flow makes are unchanged; only a lost RESPONSE is absorbed.
send_message() {
  local deployment_id="$1" session_id="$2" text="$3" out_file="$4" probe_file="$5"
  local max_attempts="${6:-3}"
  local humans=""

  for ((attempt = 1; attempt <= max_attempts; attempt++)); do
    if nx emulator send "${deployment_id}" "${session_id}" \
      --text "${text}" --json > "${out_file}"; then
      return 0
    fi

    stamp "send attempt ${attempt} failed; asking the session whether it landed"

    # Empty means UNKNOWN, never zero. Only a numeric answer authorises anything.
    humans=""
    for ((probe = 1; probe <= 5; probe++)); do
      if nx emulator session get "${deployment_id}" "${session_id}" --json > "${probe_file}" 2>/dev/null; then
        humans=$(jq '[.messages[]? | select(.type == "HUMAN")] | length' "${probe_file}" 2>/dev/null || true)
        if [[ "${humans}" =~ ^[0-9]+$ ]]; then
          break
        fi
        humans=""
      fi
      stamp "the session did not answer (probe ${probe}); retrying the READ, not the send"
      sleep 2
    done

    if [[ -z "${humans}" ]]; then
      echo "FAIL: emulator send failed and the session could not be read." >&2
      echo "  Refusing to re-send: the message may already have landed, and a" >&2
      echo "  duplicate would post twice and bill a second model call." >&2
      return 1
    fi

    if [[ "${humans}" -ge 1 ]]; then
      stamp "the message DID land (${humans} HUMAN message(s)) — only the response was lost"
      return 0
    fi

    if [[ "${attempt}" -lt "${max_attempts}" ]]; then
      stamp "the session confirms nothing landed; re-sending in $((attempt * 2))s"
      sleep "$((attempt * 2))"
    fi
  done

  echo "FAIL: emulator send did not land after ${max_attempts} attempt(s)" >&2
  return 1
}

# Poll `emulator session get` until the agent's turn has SETTLED, or we run out
# of attempts. `emulator send` returns synchronously after writing the HUMAN
# message; the AI reply is generated async and lands later, so any flow
# that fetches the session immediately after sending will race the reply.
# 60s ceiling matches the longest LLM round-trip we've observed in
# staging — comfortably above the median, well below the 15min job timeout.
#
# 🔴 SETTLED MEANS AN AI MESSAGE THAT IS NOT A TOOL CALL, NEVER MERELY AN AI
# MESSAGE AND NEVER MERELY ONE WITH CONTENT. On a tool-using turn the emulator
# writes the tool CALL as its own `AI` row and only then the `TOOL` row and the
# final answer:
#
#   HUMAN → AI(hasToolCalls=true) → TOOL → AI("The sky is teal.")
#
# So "an AI row exists" is true from the first of those, before the tool has
# run. A caller that returns there reads a session mid-turn, and the two things
# a flow wants to know are both wrong at that instant: there is no `TOOL` row
# yet, which is indistinguishable from the model having DECLINED to use its
# tool, and there is no answer yet, so any assertion on reply content is judged
# against a turn that was still in flight.
#
# ⚠️ "NON-EMPTY CONTENT" IS NOT THE TEST, AND THAT IS THE SECOND-ORDER TRAP. A
# tool-call row may carry PREAMBLE text ("Let me look that up…") alongside its
# `toolCalls`, so content alone re-admits the very mid-turn snapshot this
# guards against — the same defect one layer down. The emulator publishes
# `hasToolCalls` precisely to tell the two apart, and that is what we read:
# an AI row that makes no tool call IS the end of the turn, preamble or not.
#
# Content is still required, so a turn that emits only a contentless stub times
# out — the honest outcome, since it never produced a reply. The no-tool case
# is unaffected: its single AI row makes no call and carries the answer.
#
# `hasToolCalls` is a BOOLEAN, so it must never be tested with jq's `//`:
# `false // X` evaluates to X, which would read every settled row as a tool
# call. `has()` picks the field, and the `toolCalls` array is the fallback for
# a payload that omits it.
wait_for_ai_reply() {
  local deployment_id="$1"
  local session_id="$2"
  local out_file="$3"
  local max_attempts="${4:-30}"   # 30 * 2s = 60s
  local count=""
  for ((attempt = 0; attempt < max_attempts; attempt++)); do
    if ! nx emulator session get "${deployment_id}" "${session_id}" --json > "${out_file}"; then
      sleep 2
      continue
    fi
    # `|| true` so a jq parse failure (e.g. transiently malformed JSON
    # from a server-side hiccup) does not abort the polling loop under
    # the caller's set -e. The numeric guard below keeps malformed reads
    # in the "not yet" branch and lets the timeout decide.
    #
    # `tostring` for the same reason the canary assertion uses it: content is
    # normally a string but can be serialised as rich blocks, and jq would
    # otherwise throw on a non-string here and be swallowed into "not yet".
    count=$(jq '
      [ .messages[]?
        | select(.type == "AI")
        | select(
            (if has("hasToolCalls") then .hasToolCalls
             else ((.toolCalls // []) | length) > 0 end) == false
          )
        | (.content // "")
        | if type == "string" then . else tostring end
        | select(. != "")
      ] | length
    ' "${out_file}" 2>/dev/null || true)
    if [[ "${count}" =~ ^[0-9]+$ ]] && [[ "${count}" -ge 1 ]]; then
      return 0
    fi
    sleep 2
  done
  return 1
}
