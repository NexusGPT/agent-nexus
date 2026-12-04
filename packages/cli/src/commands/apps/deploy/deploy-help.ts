/** Appended to `nexus apps deploy`. */
export const DEPLOY_HELP = `
Notes:
Triggers one push→build→deploy attempt: the deployment lands in BUILDING
and its sibling build job in PENDING; the build + deploy runners carry it
forward asynchronously. If the app has approvals enabled, the deploy waits
in AWAITING_APPROVAL until a reviewer decides.

Usage soft limit: if the org is over its Vibe usage cap for the current
billing period, the deploy is not refused — it ASKS. When stdin is a
terminal and the question can be shown on one, you get a y/N prompt, under
--json too (the prompt goes to stderr when stdout is piped, so the JSON
document stays clean). Otherwise — stdin piped (CI), or stdout and stderr
both redirected — nothing is deployed and the command exits non-zero,
printing the exact --confirm-overage re-run. Pass
--confirm-overage upfront to answer the question in advance. It does NOT
bypass an admin suspension, which still fails with 403.

--watch blocks until the deployment reaches a terminal state and then
until the tenant's edge confirms the app is actually being SERVED. It
exits 0 for that outcome and NOTHING else, so a script can branch on the
exit code alone. In particular it does not exit 0 on HEALTHY: that is a
verdict from a check against the container's own port, which never
crosses the edge, so an app can be HEALTHY and unreachable.

--force-rebuild builds the sha again rather than deploying the image the
registry already holds for it. The registry is immutable and the tag comes
from the commit, so ordinarily the FIRST build of a sha is the image that
sha will ever have — which makes a redeploy free, and made a sha built
badly once impossible to correct without an empty commit. Use it after a
builder or base-image fix; it costs a full build, so it is not the default.

--skip-verification ships past the server-side gate on an app that has
verification turned on. Without it, such a deploy is REFUSED at dispatch,
before any build starts, if the repo's declared artifacts
(docs/feature-manifest.md, docs/DESIGN.md, docs/SPEC.md,
journeys/.last-pass, docs/COVERAGE.md) are missing at the deployed commit,
or if COVERAGE.md records a FAIL/BLOCKED journey. The refusal is terminal
FAILED, names the artifacts, and costs no build minute: no builder is
contacted. A WARN-mode finding is recorded and the build proceeds.

It is a DELIBERATE, RECORDED bypass, not a quiet one: it writes a
DEPLOYMENT_VERIFICATION_OVERRIDDEN audit row naming you and the commit. On
an app that does not require verification it changes nothing and records
nothing. A refused deploy built nothing, so an override is a fresh deploy of
the same commit and builds it normally.

Examples:
  $ nexus apps deploy 11111111-2222-4333-8444-555555555555 --sha 1a2b3c4
  $ nexus apps deploy 11111111-2222-4333-8444-555555555555 --sha 1a2b3c4d…full40
  $ nexus apps deploy 11111111-2222-4333-8444-555555555555 --sha 1a2b3c4 --confirm-overage
  $ nexus apps deploy 11111111-2222-4333-8444-555555555555 --sha 1a2b3c4 --watch
  $ nexus apps deploy 11111111-2222-4333-8444-555555555555 --sha 1a2b3c4 --force-rebuild
  $ nexus apps deploy 11111111-2222-4333-8444-555555555555 --sha 1a2b3c4 --skip-verification
`;
