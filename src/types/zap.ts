export interface Snippet {
  id: string;
  trigger: string;
  title: string;
  folder: string;
  body: string;
  usageCount: number;
  updatedAt: string;
}

export interface ZapPersistedState {
  version: number;
  folders: string[];
  snippets: Snippet[];
}

export type PlanId = '1m' | '3m' | '6m' | '1y';

export interface PlanOption {
  id: PlanId;
  label: string;
  shortLabel: string;
  months: number;
  pricePhp: number;
  regularPricePhp?: number;
  savingsPhp?: number;
}

export type AccountPlanStatus =
  | 'active'
  | 'trial'
  | 'pending'
  | 'expired'
  | 'free'
  | 'error';

export interface LicenseSummary {
  status: AccountPlanStatus;
  label: string;
  expiresAt: string | null;
  daysRemaining: number | null;
}

export interface UserDevice {
  id: string;
  deviceName: string;
  lastActiveAt: string | null;
}

export type PaymentStatusLabel = 'Pending' | 'Approved' | 'Rejected';

export interface GcashPaymentRecord {
  id: string;
  referenceNumber: string;
  amount: number;
  status: PaymentStatusLabel;
  createdAt: string | null;
}

export type AppView = 'landing' | 'dashboard' | 'billing';

export interface ToastMessage {
  id: string;
  tone: 'default' | 'success' | 'danger';
  title: string;
  description?: string;
}
