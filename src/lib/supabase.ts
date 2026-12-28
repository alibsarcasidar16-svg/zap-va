import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { APP_EDITION } from '../config/plans';
import type {
  GcashPaymentRecord,
  LicenseSummary,
  PaymentStatusLabel,
  UserDevice,
} from '../types/zap';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

function evaluateLicenseRow(
  row: Record<string, unknown> | null | undefined
): LicenseSummary | null {
  if (!row) return null;

  const rawStatus = String(
    row.plan_status ??
      row.license_status ??
      row.subscription_status ??
      row.status ??
      ''
  )
    .trim()
    .toLowerCase();

  const rawExpires =
    row.license_expires_at ?? row.expires_at ?? row.trial_ends_at ?? null;
  const expiresAt = typeof rawExpires === 'string' ? rawExpires : null;

  let daysRemaining: number | null = null;
  let isExpiredByDate = false;
  if (expiresAt) {
    const expiryMs = new Date(expiresAt).getTime();
    if (!Number.isNaN(expiryMs)) {
      const diffMs = expiryMs - Date.now();
      if (diffMs <= 0) {
        daysRemaining = 0;
        isExpiredByDate = true;
      } else {
        daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      }
    }
  }

  if (rawStatus === 'revoked') {
    return { status: 'expired', label: 'Revoked', expiresAt, daysRemaining: 0 };
  }

  if (rawStatus === 'active' || rawStatus === 'pro' || rawStatus === 'paid') {
    return isExpiredByDate
      ? { status: 'expired', label: 'Expired', expiresAt, daysRemaining: 0 }
      : { status: 'active', label: 'Active', expiresAt, daysRemaining };
  }

  if (
    rawStatus === 'expired' ||
    rawStatus === 'inactive' ||
    rawStatus === 'canceled'
  ) {
    return { status: 'expired', label: 'Expired', expiresAt, daysRemaining: 0 };
  }

  if (rawStatus === 'trial') {
    return isExpiredByDate
      ? { status: 'expired', label: 'Expired', expiresAt, daysRemaining: 0 }
      : { status: 'trial', label: 'Trial', expiresAt, daysRemaining };
  }

  return null;
}

export async function fetchUserLicenseStatus(
  userId: string
): Promise<LicenseSummary> {
  if (!supabase) {
    return {
      status: 'free',
      label: 'Free / Sandbox',
      expiresAt: null,
      daysRemaining: null,
    };
  }

  // 1. Direct query to public.licenses (matches original Zap dashboard/page.tsx)
  try {
    const { data: licenseRow } = await supabase
      .from('licenses')
      .select('plan_status, expires_at')
      .eq('user_id', userId)
      .maybeSingle();

    const evaluated = evaluateLicenseRow(
      licenseRow as Record<string, unknown> | null
    );
    if (evaluated) return evaluated;
  } catch {
    // Continue to profiles fallback.
  }

  // 2. Fallback query to public.profiles
  try {
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    const evaluated = evaluateLicenseRow(
      profileRow as Record<string, unknown> | null
    );
    if (evaluated) return evaluated;
  } catch {
    // Continue to pending payment check.
  }

  // 3. Check if user has a pending payment submission
  try {
    const { data: pendingRows } = await supabase
      .from('gcash_payments')
      .select('id, status')
      .eq('user_id', userId)
      .eq('status', 'pending')
      .limit(1);

    if (Array.isArray(pendingRows) && pendingRows.length > 0) {
      return {
        status: 'pending',
        label: 'Pending',
        expiresAt: null,
        daysRemaining: null,
      };
    }
  } catch {
    // Default to trial/free.
  }

  return {
    status: 'trial',
    label: 'Trial',
    expiresAt: null,
    daysRemaining: null,
  };
}

export async function fetchUserDevices(userId: string): Promise<UserDevice[]> {
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from('user_devices')
      .select('id, device_name, last_seen, updated_at, created_at')
      .eq('user_id', userId)
      .order('last_seen', { ascending: false });

    return (data ?? []).map((row) => {
      const r = row as Record<string, unknown>;
      const lastRaw = r.last_seen ?? r.updated_at ?? r.created_at ?? null;
      return {
        id: String(r.id ?? ''),
        deviceName: String(r.device_name ?? 'Windows PC'),
        lastActiveAt: typeof lastRaw === 'string' ? lastRaw : null,
      };
    });
  } catch {
    return [];
  }
}

export async function removeUserDevice(
  userId: string,
  deviceId: string
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase
    .from('user_devices')
    .delete()
    .eq('id', deviceId)
    .eq('user_id', userId);
  if (error) return { error: error.message };
  return {};
}

export async function fetchUserPayments(
  userId: string
): Promise<GcashPaymentRecord[]> {
  if (!supabase) return [];
  try {
    const { data } = await supabase
      .from('gcash_payments')
      .select('id, reference_number, amount, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    return (data ?? []).map((row) => {
      const r = row as Record<string, unknown>;
      const rawStatus = String(r.status ?? 'pending').trim().toLowerCase();
      let status: PaymentStatusLabel = 'Pending';
      if (
        rawStatus === 'approved' ||
        rawStatus === 'verified' ||
        rawStatus === 'paid'
      ) {
        status = 'Approved';
      } else if (
        rawStatus === 'rejected' ||
        rawStatus === 'declined' ||
        rawStatus === 'failed'
      ) {
        status = 'Rejected';
      }
      const createdRaw = r.created_at ?? null;
      return {
        id: String(r.id ?? ''),
        referenceNumber: String(r.reference_number ?? '-'),
        amount: Number(r.amount ?? 0) || 0,
        status,
        createdAt: typeof createdRaw === 'string' ? createdRaw : null,
      };
    });
  } catch {
    return [];
  }
}

export interface SubmitGcashPaymentInput {
  userId: string;
  referenceNumber: string;
  amount: number;
  planType: string;
  senderName?: string;
}

export async function submitGcashPayment(
  input: SubmitGcashPaymentInput
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) {
    return {
      success: false,
      error: 'Supabase is not configured in this environment.',
    };
  }

  // Matches public.gcash_payments schema after adding optional app_edition column
  const { error } = await supabase.from('gcash_payments').insert({
    user_id: input.userId,
    reference_number: input.referenceNumber.trim(),
    amount: input.amount,
    status: 'pending',
    app_edition: APP_EDITION,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
