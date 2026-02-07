
// This file is now primarily for type definitions.
// The actual config values will be fetched from Firestore.

import type { CurrencyPackage, ConversionRates } from '@/lib/data';

export let goldPackages: CurrencyPackage[] = [];
export let diamondPackages: CurrencyPackage[] = [];
export let conversionRates: ConversionRates = {
  diamond: { USD: 0.5, LD: 100 },
  gold: { USD: 0.01, LD: 1.9 },
};

/**
 * The fee applied when creators cash out their earnings.
 */
export const CASH_OUT_FEE = 0.10; // 10%

/**
 * The fee applied to transactions benefiting creators (gifts, tips, subscriptions).
 * The creator receives (1 - fee) of the transaction value.
 */
export const CREATOR_TRANSACTION_FEE = 0.20; // 20%
