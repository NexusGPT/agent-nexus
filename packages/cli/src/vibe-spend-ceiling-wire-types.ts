/**
 * `GET`, `PUT` and `DELETE /api/vibe/spend-ceiling` — the organization's own monthly
 * Vibe spend ceiling. `vibe-spend-ceiling-wire-types.conformance.ts` holds every shape
 * here to the contract.
 */

import type { VibeMoneyDto } from "./vibe-app-update-wire-types";

/** The month a ceiling is read against. */
export interface VibeMonthSpendDto {
  /** `YYYY-MM`, the UTC month the organization is billed for. */
  billingPeriod: string;
  /** What the month has cost so far. */
  actual: VibeMoneyDto;
  /** `actual` plus the serving apps' cost at their current size for the rest of the month. */
  forecast: VibeMoneyDto;
}

/** `GET` and `PUT /api/vibe/spend-ceiling`. */
export interface VibeSpendCeilingResponse {
  /** The ceiling, or null when the organization has set none. */
  monthly: VibeMoneyDto | null;
  /** True while the month's spend has reached the ceiling and the apps are stopped. */
  reached: boolean;
  month: VibeMonthSpendDto;
}

/** `DELETE /api/vibe/spend-ceiling`. */
export interface ClearVibeSpendCeilingResponse {
  /** True when a ceiling was removed; false when there was none. */
  cleared: boolean;
}
