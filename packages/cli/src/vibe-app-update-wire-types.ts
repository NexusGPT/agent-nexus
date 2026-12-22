/**
 * `PATCH /api/vibe/apps/:id` — the app update's answer and the size quote it
 * carries when a change raises the app's monthly estimate.
 * `vibe-app-update-wire-types.conformance.ts` holds every shape here to the contract.
 */

import type { VibeAppDto } from "./vibe-app-wire-types";

/** An amount in ten-thousandths of `currency`, as the API prices it. */
export interface VibeMoneyDto {
  currency: string;
  amountTenThousandths: number;
}

/** What one size costs for a month: `monthly` with every copy up to `maxInstances` running. */
export interface VibeAppSizeQuoteDto {
  resourceQuotas: VibeAppDto["resourceQuotas"];
  monthly: VibeMoneyDto;
  /** The month with only `minInstances` copies running. Absent from an older backend. */
  monthlyAtMinInstances?: VibeMoneyDto;
  lines: Array<{ usageType: string; quantity: number; amount: VibeMoneyDto }>;
}

/** A size change judged against the organization's monthly spend ceiling. */
export interface VibeGrowthSpendCeilingDto {
  /** The ceiling the change is judged against. */
  monthly: VibeMoneyDto;
  /** This month's forecast with the app at the proposed size for the rest of it. */
  forecastWithChange: VibeMoneyDto;
  /** `monthly` minus `forecastWithChange`; negative when the change would cross the ceiling. */
  headroom: VibeMoneyDto;
  /** False when the change would cross the ceiling, or it is already reached — then it is refused. */
  withinCeiling: boolean;
}

/** `GET /api/vibe/apps/:appId/quote`, and the `quote` a price question carries. */
export interface VibeAppSizeQuoteResponse {
  minutesPerMonth: number;
  current: VibeAppSizeQuoteDto;
  proposed: VibeAppSizeQuoteDto;
  /** `proposed.monthly` minus `current.monthly`; negative when the change costs less. */
  monthlyChange: VibeMoneyDto;
  raisesMonthlyEstimate: boolean;
  /** The change judged against the organization's spend ceiling, or null when it has none. */
  spendCeiling: VibeGrowthSpendCeilingDto | null;
}

/**
 * Discriminated on `status`, every arm a 2xx. `price_confirmation_required` means
 * NOTHING in the request was applied: the same body re-sent with
 * `confirmPrice: true` applies it.
 */
export type UpdateVibeAppResponse =
  | { status: "updated"; app: VibeAppDto }
  | { status: "price_confirmation_required"; quote: VibeAppSizeQuoteResponse; message: string };
