import { invalidInput } from "../../../errors";

/**
 * How many commits `git-project clone --depth` asks for, still as text because
 * it only goes into git's argv. Refused here so that a typing error is answered
 * before anything is asked of the server.
 */
export function parseCloneDepth(raw: string | undefined): string | undefined {
  if (raw === undefined || /^[1-9]\d{0,8}$/.test(raw)) return raw;
  throw invalidInput(`Invalid --depth "${raw}". Expected a whole number of 1 or more.`);
}
