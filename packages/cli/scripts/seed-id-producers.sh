# seed-id-producers.sh — the id-producer contract of `seed-sweep-fixtures.sh`.
#
# Sourced, never run: it reads that script's globals (`SCRIPT_DIR`,
# `SEEDING_ROWS`, `FIXTURE_LEAVES`, `UNSATISFIED`) and its leaf classifier
# (`already_has_rows`, `$LEAF_STATE`, `$LEAF_REASON`, `is_expected_skip`).
#
# ══════════════════════════════════════════════════════════════════════════════
# WHY A SECOND CONTRACT
# ══════════════════════════════════════════════════════════════════════════════
#
# The seeder's first contract is total over `--print-fixture-leaves`, which is
# `sweep.sh`'s population. `id-thread-sweep.ts` has a different one: the
# id-PRODUCERS whose first row it threads into every leaf that needs an id. Only
# a couple of those producers are `safe-with-fixture` leaves, so the first
# contract could verify every leaf it was asked about, exit 0, and leave most of
# the id-thread sweep with nothing to thread. This contract asks the population
# the id-thread sweep itself derives, with the same derivation it runs.
#
# ══════════════════════════════════════════════════════════════════════════════
# WHAT REDS AND WHAT DOES NOT, AND WHY THAT SPLIT
# ══════════════════════════════════════════════════════════════════════════════
#
#   rows                         ok.
#   empty, and judged above      the producer is also a `safe-with-fixture` leaf,
#                                so the first contract already counted it. Not
#                                counted twice.
#   empty, WITH a seeding row    UNSATISFIED — a regression. This script holds
#                                an `ensure` for it and it still yields no id:
#                                the create went somewhere the read cannot see,
#                                or the row was renamed out from under the plan.
#   empty, DECLARED refusal      reported with its reason, not counted. A
#                                decision, written down where it is enforced.
#   empty, no row, no refusal    GAP — reported by name and counted in the
#                                summary, never in the exit code.
#
# A GAP does not red, because this step runs on a schedule against the shared
# CI org and most producers have no seeding row yet: failing on them would turn
# the scheduled step permanently red, and a step that is always red is a step
# nobody reads — which hides the regression arm above it. A gap stays VISIBLE
# (named, counted, and one row away from being closed); a regression stays RED.
# Adding a row for a producer moves it from the green arm to the red one, so
# coverage can only ratchet up.

# The producers `id-thread-sweep.ts --plan` names, with how many executable
# leaves each feeds. The plan is the derivation the sweep itself runs, so the
# two cannot disagree about the population. It is network-free: it walks the
# CLI's own route tree and never calls the API or reads a credential.
#
# Both streams are kept for the reason the fixture derivation in the caller
# records: `pnpm exec` names an unresolvable tool on STDOUT. The derivation runs
# inside `verify_id_producers`, below.

# Why each producer with no seeding row has none, where that is a decision
# rather than an unfinished row. An undeclared producer with no row is a GAP.
producer_refusal_reason() {
  case "$1" in
    "emulator scenario list")
      echo "a scenario needs a session filled through 'emulator send', which spends model inference on every scheduled run"
      ;;
    *) return 1 ;;
  esac
}

has_seeding_row() {
  local needle="$1" row
  for row in ${SEEDING_ROWS[@]+"${SEEDING_ROWS[@]}"}; do
    [[ "$row" == "$needle" ]] && return 0
  done
  return 1
}

is_fixture_leaf() {
  local needle="$1" line
  while IFS= read -r line; do
    [[ "$line" == "$needle" ]] && return 0
  done <<< "$FIXTURE_LEAVES"
  return 1
}

PRODUCER_GAPS=0
PRODUCER_REFUSED=0

verify_id_producers() {
  echo ""
  echo "verifying every id-producer the id-thread sweep threads from..."

  local PLAN_STDERR PLAN_RAW PLAN_EXIT
  PLAN_STDERR=$(mktemp)
  PLAN_RAW=$(cd -- "$SCRIPT_DIR/.." && pnpm exec tsx scripts/id-thread-sweep.ts --plan 2>"$PLAN_STDERR")
  PLAN_EXIT=$?

  if [[ $PLAN_EXIT -ne 0 ]]; then
    # An empty list read as "nothing to check" would make this contract vacuous.
    {
      echo "  FATAL: could not derive the id-producer set; refusing to report success."
      echo "    command : pnpm exec tsx scripts/id-thread-sweep.ts --plan"
      echo "    exit    : $PLAN_EXIT"
      echo "    --- its stdout ---"
      printf '%s\n' "$PLAN_RAW"
      echo "    --- its stderr ---"
      cat "$PLAN_STDERR"
    } >&2
    rm -f "$PLAN_STDERR"
    exit 10
  fi
  rm -f "$PLAN_STDERR"

  local producers
  producers=$(printf '%s' "$PLAN_RAW" | python3 -I -c "
import collections,json,sys
graph=json.load(sys.stdin)
fed=collections.Counter()
for leaf in graph['executable']:
    for source in leaf['sources']:
        if source.get('kind')=='producer-leaf': fed[source['leaf']]+=1
for producer in sorted(fed): print('%s\t%d' % (producer, fed[producer]))
")
  # A plan that parses to no producer is a broken derivation, never a clean
  # tree — the sweep refuses an empty population for the same reason.
  if [[ $? -ne 0 || -z "$producers" ]]; then
    echo "  FATAL: the id-thread plan named no id-producer; refusing to report success." >&2
    exit 11
  fi

  local producer fed reason
  while IFS=$'\t' read -r producer fed; do
    [[ -z "$producer" ]] && continue
    if already_has_rows "$producer"; then
      printf '  ok      %s\n' "$producer"
      continue
    fi
    if is_fixture_leaf "$producer"; then
      printf '  —       %s — %s; judged by the safe-with-fixture contract above\n' "$producer" "$LEAF_STATE"
      continue
    fi
    if [[ "$LEAF_STATE" == "policy" ]] && is_expected_skip "$producer"; then
      printf '  skipped %s — %s (DECLARED in SWEEP_EXPECTED_SKIPS; no write can satisfy it)\n' \
        "$producer" "$LEAF_REASON"
      continue
    fi
    if has_seeding_row "$producer"; then
      printf '  UNSATISFIED  %s — has a seeding row above and still yields no id (%s%s); %s id-thread leaf/leaves dark\n' \
        "$producer" "$LEAF_STATE" "${LEAF_REASON:+: $LEAF_REASON}" "$fed"
      UNSATISFIED=$((UNSATISFIED + 1))
      continue
    fi
    if reason=$(producer_refusal_reason "$producer"); then
      printf '  refused %s — no seeding row by decision: %s; %s id-thread leaf/leaves dark\n' \
        "$producer" "$reason" "$fed"
      PRODUCER_REFUSED=$((PRODUCER_REFUSED + 1))
      continue
    fi
    printf '  GAP     %s — %s%s, and no seeding row exists for it; %s id-thread leaf/leaves dark\n' \
      "$producer" "$LEAF_STATE" "${LEAF_REASON:+: $LEAF_REASON}" "$fed"
    PRODUCER_GAPS=$((PRODUCER_GAPS + 1))
  done <<< "$producers"

  if [[ $PRODUCER_GAPS -gt 0 ]]; then
    echo ""
    echo "  $PRODUCER_GAPS id-producer(s) yield no id and have no seeding row. Reported, not"
    echo "  failed: add an 'ensure' row to seed-sweep-fixtures.sh, or a reason to"
    echo "  producer_refusal_reason in seed-id-producers.sh."
  fi
}
