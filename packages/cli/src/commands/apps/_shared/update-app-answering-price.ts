import { reportFailure } from "../../../errors";
import { type TenantHttpOptions, tenantRequest } from "../../../util/tenant-http";
import { UPDATE_APP_STATUSES, type UpdateVibeAppReadResponse } from "../../../vibe-app-update-read";
import { isListedVariant } from "../../../vibe-unlisted-variant";
import { type UpdateVibeAppResponse, type VibeAppDto } from "../../../vibe-wire-types";
import { printUnlistedOutcome } from "../../print-unlisted-outcome";
import { confirmPriceInteractively } from "./confirm-price-interactively";

/** A listed answer, or `null` once an unlisted one has been printed as the server's word. */
function listedOrPrinted(answer: UpdateVibeAppReadResponse): UpdateVibeAppResponse | null {
  if (isListedVariant("status", UPDATE_APP_STATUSES, answer)) return answer;
  printUnlistedOutcome("status", answer);
  return null;
}

/**
 * PATCH an app and carry a bigger size's price question through to an answer.
 *
 * Returns the updated app, or `null` when nothing was applied — the person
 * declined, there was nobody to ask, the server answered a status this binary
 * does not list, or a CONFIRMED send still asked. Each of those has already
 * printed its own account and set the exit code; the caller only returns.
 *
 * The re-send is the SAME body with `confirmPrice: true`: the question was about
 * that exact change, so altering any field there would apply something the
 * person was never shown.
 */
export async function updateAppAnsweringPrice(
  opts: TenantHttpOptions,
  appId: string,
  body: Record<string, unknown>,
  rerun: string
): Promise<VibeAppDto | null> {
  const send = async (confirmPrice: boolean): Promise<UpdateVibeAppReadResponse> =>
    tenantRequest<UpdateVibeAppReadResponse>(opts, {
      method: "PATCH",
      path: `/api/vibe/apps/${encodeURIComponent(appId)}`,
      body: confirmPrice ? { ...body, confirmPrice: true } : body
    });

  const confirmedUpfront = body.confirmPrice === true;
  let answer = listedOrPrinted(await send(confirmedUpfront));
  if (answer === null) return null;

  if (answer.status === "price_confirmation_required" && !confirmedUpfront) {
    if (!(await confirmPriceInteractively(answer, rerun))) return null;
    answer = listedOrPrinted(await send(true));
    if (answer === null) return null;
  }

  if (answer.status === "updated") return answer.app;

  // A confirmed send applies whatever the price, so a question here is a server
  // this binary does not understand. Nothing was applied: never exit clean.
  process.exitCode = reportFailure(
    "remote-error",
    `Price confirmation required after confirming — nothing was changed. ${answer.message}`,
    `Re-run to see the current price:\n  ${rerun}`
  );
  return null;
}
