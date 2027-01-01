import type { PlanOption } from '../types/zap';

export const APP_EDITION = 'general';
export const DESKTOP_APP_VERSION = 'v2.1.0';
export const DESKTOP_DOWNLOAD_PATH =
  'https://github.com/alibsarcasidar16-svg/zap-va/releases/download/v2.1.0/Zap-VA-Windows.exe';

export const PLAN_OPTIONS: PlanOption[] = [
  {
    id: '1m',
    label: '1 Month',
    shortLabel: '1 mo',
    months: 1,
    pricePhp: 149,
  },
  {
    id: '3m',
    label: '3 Months',
    shortLabel: '3 mos',
    months: 3,
    pricePhp: 447,
  },
  {
    id: '6m',
    label: '6 Months',
    shortLabel: '6 mos',
    months: 6,
    pricePhp: 894,
  },
  {
    id: '1y',
    label: '1 Year (Annual)',
    shortLabel: '1 yr',
    months: 12,
    pricePhp: 1600,
    regularPricePhp: 1788,
    savingsPhp: 188,
  },
];

export function formatPhp(amount: number): string {
  return `₱${amount.toLocaleString('en-PH', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
