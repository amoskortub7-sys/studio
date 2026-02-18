
/**
 * This file defines the core monetization rules and fee structures for the platform.
 */

/**
 * The fee applied when creators cash out their earnings.
 * This is displayed to the user and assumed to be handled by the admin during the manual payout process.
 */
export const CASH_OUT_FEE = 0.10; // 10%

/**
 * The platform fee applied to all transactions that benefit a creator (e.g., gifts, tips, post unlocks, subscriptions).
 * The creator receives the transaction amount * (1 - CREATOR_TRANSACTION_FEE).
 */
export const CREATOR_TRANSACTION_FEE = 0.20; // 20%
