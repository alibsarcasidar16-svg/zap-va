import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatPhp, PLAN_OPTIONS } from '../config/plans';
import { submitGcashPayment } from '../lib/supabase';
import type {
  GcashPaymentRecord,
  PaymentStatusLabel,
  PlanId,
} from '../types/zap';

interface BillingViewProps {
  userId: string;
  initialPlanId?: PlanId;
  payments: GcashPaymentRecord[];
  onPaymentSubmitted: () => void;
  onNotify: (title: string, tone?: 'default' | 'success' | 'danger') => void;
}

const STATUS_BADGE: Record<PaymentStatusLabel, string> = {
  Pending: 'border-bolt/50 bg-bolt-soft text-ink',
  Approved: 'border-ink bg-ink text-[#FACC15]',
  Rejected: 'border-red-200 bg-red-50 text-red-700',
};

function formatDateTime(iso: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function BillingView({
  userId,
  initialPlanId = '1m',
  payments,
  onPaymentSubmitted,
  onNotify,
}: BillingViewProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>(initialPlanId);
  const [amountInput, setAmountInput] = useState(
    String(
      (PLAN_OPTIONS.find((p) => p.id === initialPlanId) ?? PLAN_OPTIONS[0])
        .pricePhp
    )
  );
  const [referenceNumber, setReferenceNumber] = useState('');
  const [senderName, setSenderName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelectedPlanId(initialPlanId);
    const plan =
      PLAN_OPTIONS.find((p) => p.id === initialPlanId) ?? PLAN_OPTIONS[0];
    setAmountInput(String(plan.pricePhp));
  }, [initialPlanId]);

  const selectedPlan =
    PLAN_OPTIONS.find((p) => p.id === selectedPlanId) ?? PLAN_OPTIONS[0];

  const handleSelectPlan = (planId: PlanId) => {
    setSelectedPlanId(planId);
    const plan = PLAN_OPTIONS.find((p) => p.id === planId) ?? PLAN_OPTIONS[0];
    setAmountInput(String(plan.pricePhp));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountInput);
    if (!referenceNumber.trim()) {
      setError('Enter your payment reference number.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter a valid amount greater than 0.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await submitGcashPayment({
        userId,
        referenceNumber: referenceNumber.trim(),
        amount: numericAmount,
        planType: selectedPlan.label,
        senderName: senderName.trim() || undefined,
      });

      if (!res.success) {
        setError(res.error ?? 'Could not submit payment.');
        return;
      }

      setReferenceNumber('');
      setSenderName('');
      onNotify('Payment submitted for verification', 'success');
      onPaymentSubmitted();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Billing &amp; Renewal
        </h1>
        <p className="mt-1 text-sm text-muted">
          Choose a duration, submit your payment reference, and track
          verification status.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Plan Selector */}
        <section className="rounded-2xl border border-hairline bg-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
            <h2 className="text-base font-semibold text-ink">
              Select Plan Duration
            </h2>
            <span className="font-mono text-xs font-semibold text-ink tabular-nums">
              {selectedPlan.label} · {formatPhp(selectedPlan.pricePhp)}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PLAN_OPTIONS.map((plan) => {
              const isSelected = plan.id === selectedPlanId;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`flex min-h-[76px] flex-col justify-between rounded-xl border p-3.5 text-left ${
                    isSelected
                      ? 'border-ink bg-surface'
                      : 'border-hairline bg-canvas hover:border-ink/40'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {plan.label}
                    </span>
                    {plan.savingsPhp ? (
                      <span className="rounded bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-[#FACC15] tabular-nums">
                        Save {formatPhp(plan.savingsPhp)}
                      </span>
                    ) : isSelected ? (
                      <Check
                        className="h-4 w-4 text-ink"
                        strokeWidth={1.75}
                      />
                    ) : null}
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-base font-semibold text-ink tabular-nums">
                      {formatPhp(plan.pricePhp)}
                    </span>
                    {plan.regularPricePhp && (
                      <span className="text-xs text-muted line-through tabular-nums">
                        {formatPhp(plan.regularPricePhp)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col items-center gap-4 rounded-xl border border-hairline bg-surface p-4 sm:flex-row sm:items-center">
            <div className="h-32 w-32 shrink-0 overflow-hidden rounded-lg border border-hairline bg-white p-1.5">
              <img
                src="/gcash-qr.png"
                alt="GCash QR Code for Zap payment"
                className="h-full w-full rounded object-contain"
              />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                Amount to Send via GCash
              </p>
              <p className="mt-1 text-2xl font-semibold text-ink tabular-nums">
                {formatPhp(Number(amountInput) || selectedPlan.pricePhp)}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Scan the QR code with GCash, send the exact amount shown, and
                submit your reference number on the right. Covers up to 2
                Windows PCs per account.
              </p>
            </div>
          </div>
        </section>

        {/* Submit Payment Reference Form */}
        <section className="rounded-2xl border border-hairline bg-card p-6 lg:col-span-5">
          <div className="border-b border-hairline pb-4">
            <h2 className="text-base font-semibold text-ink">
              Submit Payment Reference
            </h2>
            <p className="mt-1 text-xs text-muted">
              Submissions start as Pending and update automatically once
              verified.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="billing-ref"
                className="block text-xs font-medium text-ink"
              >
                Reference Number
              </label>
              <input
                id="billing-ref"
                type="text"
                required
                value={referenceNumber}
                onChange={(e) => {
                  setReferenceNumber(e.target.value);
                  setError('');
                }}
                placeholder="e.g. 9012345678901"
                className="mt-1 w-full rounded-lg border border-hairline bg-surface px-3 py-2 font-mono text-sm text-ink placeholder:text-muted focus:border-ink focus:bg-canvas focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="billing-amount"
                className="block text-xs font-medium text-ink"
              >
                Amount (PHP)
              </label>
              <input
                id="billing-amount"
                type="number"
                min="1"
                step="0.01"
                required
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  setError('');
                }}
                className="mt-1 w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink tabular-nums focus:border-ink focus:bg-canvas focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="billing-sender"
                className="block text-xs font-medium text-ink"
              >
                Sender Name (Optional)
              </label>
              <input
                id="billing-sender"
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Name on payment receipt"
                className="mt-1 w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-ink focus:bg-canvas focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-accent py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Payment'}
            </button>
          </form>
        </section>
      </div>

      {/* Payment History Table */}
      <section className="mt-6 rounded-2xl border border-hairline bg-card p-6">
        <div className="border-b border-hairline pb-4">
          <h2 className="text-base font-semibold text-ink">Payment History</h2>
          <p className="mt-1 text-xs text-muted">
            Track the status of your recent payment submissions.
          </p>
        </div>

        {payments.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-hairline bg-surface px-4 py-8 text-center">
            <p className="text-sm font-medium text-ink">
              No payment submissions yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Once you submit a reference number above, it will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-hairline text-xs font-medium uppercase text-muted">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Reference Number</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="whitespace-nowrap py-3.5 pr-4 text-muted tabular-nums">
                      {formatDateTime(payment.createdAt)}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-ink">
                      {payment.referenceNumber}
                    </td>
                    <td className="whitespace-nowrap py-3.5 pr-4 font-medium text-ink tabular-nums">
                      {formatPhp(payment.amount)}
                    </td>
                    <td className="whitespace-nowrap py-3.5 text-right">
                      <span
                        className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_BADGE[payment.status]
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
