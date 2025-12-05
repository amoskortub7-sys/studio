

import type { ImagePlaceholder } from './placeholder-images';

type PaymentMethod = 'USD' | 'LD';

export interface CurrencyPackage {
  id: string;
  name: string;
  amount: number;
  prices: { currency: PaymentMethod; value: number; display: string }[];
  isVIP?: boolean;
  bonus?: string;
}

export let goldPackages: CurrencyPackage[] = [
  {
    id: 'gold-1',
    name: 'Regular',
    amount: 200,
    prices: [
      { currency: 'USD', value: 2.5, display: '$2.50 USD' },
      { currency: 'LD', value: 500, display: '500 LD' },
    ],
    bonus: 'First Purchase Bonus! +10% Gold'
  },
  {
    id: 'gold-2',
    name: 'Hot',
    amount: 500,
    prices: [
      { currency: 'USD', value: 6, display: '$6.00 USD' },
      { currency: 'LD', value: 1200, display: '1,200 LD' },
    ],
  },
  {
    id: 'gold-3',
    name: 'VIP',
    amount: 2000,
    prices: [{ currency: 'USD', value: 24, display: '$24.00 USD' }],
    isVIP: true,
  },
];

export let diamondPackages: CurrencyPackage[] = [
  {
    id: 'diamond-1',
    name: 'Regular',
    amount: 25,
    prices: [{ currency: 'USD', value: 15, display: '$15.00 USD' }],
  },
  {
    id: 'diamond-2',
    name: 'Hot',
    amount: 50,
    prices: [{ currency: 'USD', value: 30, display: '$30.00 USD' }],
  },
  {
    id: 'diamond-3',
    name: 'V.VIP',
    amount: 100,
    prices: [{ currency: 'USD', value: 60, display: '$60.00 USD' }],
    isVIP: true,
  },
];

export let conversionRates = {
  diamond: {
    USD: 0.50,
    LD: 100,
  },
  gold: {
    USD: 0.01,
    LD: 1.9,
  },
};

export const PLATFORM_FEE = 0.10; // 10%
