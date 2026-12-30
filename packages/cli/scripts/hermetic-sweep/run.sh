#!/usr/bin/env bash
# THE CLI SWEEP, HERMETIC: every swept command against a mock of the API's own contract.
#
#   bash scripts/hermetic-sweep/run.sh          (from packages/cli, after `pnpm build`)
#
# A check that runs on a pull request calls no live service. Here the API is Prism
# (`@stoplight/prism-cli`), serving `cli-contract.openapi.json` from the `@nexusgpt/types` build this
# package pins — the document NexusGPT/nexus generates from its own public v1 and vibe contracts and
# ships in that package. Prism answers each request with a response its schema allows, and refuses
# with 422 any request the contract does not allow, so the sweep proves two things: every swept
# command sends a request the contract accepts, and reads the response the contract promises.
#
# The contract is the PINNED one, so a CLI change is judged against the API version it declares it
# speaks. Moving to a newer API is a bump of `@nexusgpt/types` in package.json, and this sweep judges
# that bump too.
#
# The live sweep, against the deployed staging API on a schedule, is
# `.github/workflows/cli-sweep-live.yml`.
#
# Exit code: the leaf sweep's own (`sweep.sh --strict`), else the id-threaded sweep's, or
#   10  the contract document could not be found in the installed `@nexusgpt/types`
#   11  the mock did not come up within its deadline
#   12  the fake login failed
set -uo pipefail

SCRIPT_DIR=$(cd -- "$(dirname -- "$0")" && pwd)
CLI_DIR=$(cd -- "$SCRIPT_DIR/../.." && pwd)
WORK=$(mktemp -d)
MOCK_PID=""
cleanup() {
  [[ -n "$MOCK_PID" ]] && kill "$MOCK_PID" 2>/dev/null
  rm -rf "$WORK"
}
trap cleanup EXIT

cd "$CLI_DIR" || exit 10
# Resolved the way Node resolves it from this package, so the file is the one the pinned version
# exports, never a copy found by walking directories.
if ! CONTRACT=$(node -p 'require.resolve("@nexusgpt/types/cli-contract.openapi.json")' 2>"$WORK/resolve.log"); then
  echo "FATAL: the installed @nexusgpt/types exports no cli-contract.openapi.json; nothing was swept." >&2
  cat "$WORK/resolve.log" >&2
  exit 10
fi
echo "Contract: $CONTRACT"

PORT=$(node -e 'const s=require("net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})')
# No `--errors`: with it Prism also answers 500 when the example it generated breaks its own
# schema (a `pattern` it cannot sample), which is a fact about the mock and not about the CLI.
# A request the contract does not allow is refused with 422 either way.
pnpm exec prism mock --host 127.0.0.1 --port "$PORT" "$CONTRACT" > "$WORK/mock.log" 2>&1 &
MOCK_PID=$!

# Prism parses the whole document before it listens: ~20 s for ~490 paths on a laptop.
deadline=$((SECONDS + 120))
until grep -q 'Prism is listening' "$WORK/mock.log"; do
  if ! kill -0 "$MOCK_PID" 2>/dev/null || ((SECONDS > deadline)); then
    echo "FATAL: the mock API did not come up. Its log:" >&2
    tail -40 "$WORK/mock.log" >&2
    exit 11
  fi
  sleep 1
done

# A profile of its own, in a home of its own: nothing here reads or writes the runner's real
# config, and the key is a placeholder the mock accepts and no deployed API would.
export HOME="$WORK/home"
export NEXUS_BASE_URL="http://127.0.0.1:$PORT"
export NEXUS_SWEEP_HERMETIC=1
NEXUS_BIN=${NEXUS_BIN:-node dist/index.js}
export NEXUS_BIN
read -ra CLI <<< "$NEXUS_BIN"
# Not a credential: the mock checks no key, and this string unlocks nothing anywhere. It carries
# the prefix only because `auth login` refuses any key without one.
KEY_PREFIX=nxs
PLACEHOLDER="${KEY_PREFIX}_hermetic_sweep_not_a_key"
if ! "${CLI[@]}" auth login --api-key "$PLACEHOLDER" --profile ci > "$WORK/login.log" 2>&1; then
  echo "FATAL: login against the mock failed:" >&2
  cat "$WORK/login.log" >&2
  exit 12
fi

bash scripts/sweep.sh --profile ci --strict
code=$?

# The reads that need an id, each fed an id its list command returned. They pass only because
# every list response the contract declares carries the id type its read route accepts (a uuid
# where the route checks for one), so a contract drift between the two reds here by leaf.
# Its own exit codes (`scripts/id-thread-sweep.ts`) stand: 7 or 8 means the mock offered too
# little to thread, which is a fact about this harness and never a pass.
echo
pnpm exec tsx scripts/id-thread-sweep.ts --profile ci
idthread=$?
((code == 0)) && code=$idthread

# Requests the contract refused, by route: each already failed its leaf, this names the field.
if grep -q 'Violation: request\.' "$WORK/mock.log"; then
  echo
  echo "Requests the contract does not allow (from the mock):"
  grep -o 'Violation: request\..*' "$WORK/mock.log" | sort | uniq -c | sort -rn | head -40
fi
exit $code
