import { printWarning } from "../../../output";
import type { VibeAppEnvVarDto } from "../../../vibe-wire-types";

const MASK = "••••••";

/**
 * What stands in for a variable's value wherever the caller did not ask to see it.
 *
 * A fixed mask and the value's length, never its first or last characters: a
 * short secret shown at both ends is a secret shown. The length is what tells an
 * empty value from a set one, and a truncated paste from a whole one.
 */
export function maskEnvValue(value: string): string {
  return `${MASK} (${value.length} character${value.length === 1 ? "" : "s"})`;
}

/** The same row with its value masked. Every other field, and every key, stays. */
export function maskEnvVar(envVar: VibeAppEnvVarDto): VibeAppEnvVarDto {
  return { ...envVar, value: maskEnvValue(envVar.value) };
}

/**
 * Tell a `--json` caller that `.value` is not the value. A script cannot see a
 * mask for what it is and would hand it on as the setting; stderr keeps the
 * document on stdout parseable.
 */
export function warnValuesMasked(): void {
  printWarning(
    'Values are masked in this output: "value" holds a mask and a length.',
    'Use "nexus apps env list <appId> --reveal" to read them.'
  );
}
