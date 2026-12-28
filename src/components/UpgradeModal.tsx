import type { User } from '@supabase/supabase-js';
import { Check, CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatPhp, PLAN_OPTIONS } from '../config/plans';
import { isSupabaseConfigured, submitGcashPayment } from '../lib/supabase';
import type { PlanId } from '../types/zap';

interface UpgradeModalProps {
  user: User | null;
  initialPlanId?: PlanId;
  onClose: () => void;
  onRequireSignIn: () => void;
  onPaymentSubmitted: () => void;
  onNotify: (title: string, tone?: 'default' | 'success' | 'danger') => void;
}

export function UpgradeModal({
  user,
  initialPlanId = '1m',
  onClose,
  onRequireSignIn,
  onPaymentSubmitted,
  onNotify,
}: UpgradeModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>(initialPlanId);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [senderName, setSenderName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelectedPlanId(initialPlanId);
  }, [initialPlanId]);

  const selectedPlan =
    PLAN_OPTIONS.find((p) => p.id === selectedPlanId) ?? PLAN_OPTIONS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireSignIn();
      return;
    }
    if (!referenceNumber.trim()) {
      setError('Enter your payment reference number.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await submitGcashPayment({
        userId: user.id,
        referenceNumber: referenceNumber.trim(),
        amount: selectedPlan.pricePhp,
        planType: selectedPlan.label,
        senderName: senderName.trim() || undefined,
      });

      if (!res.success) {
        setError(res.error ?? 'Could not submit payment. Please try again.');
        return;
      }

      setSubmitted(true);
      onPaymentSubmitted();
      onNotify('Payment submitted for verification', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-hairline bg-canvas p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h3
              id="upgrade-modal-title"
              className="text-base font-semibold text-ink"
            >
              Upgrade to Zap Pro
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Choose your plan and submit your payment reference for
              verification.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upgrade modal"
            className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface text-ink">
              <CheckCircle2 className="h-6 w-6 text-bolt" strokeWidth={1.5} />
            </div>
            <h4 className="mt-4 text-base font-semibold text-ink">
              Payment Submitted: Pending Verification
            </h4>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-muted">
              Reference{' '}
              <span className="font-mono font-medium text-ink">
                {referenceNumber.trim()}
              </span>{' '}
              for{' '}
              <span className="font-semibold text-ink tabular-nums">
                {formatPhp(selectedPlan.pricePhp)}
              </span>{' '}
              ({selectedPlan.label}) has been queued for approval.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <div>
              <p className="text-xs font-medium text-ink">Select Plan</p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PLAN_OPTIONS.map((plan) => {
                  const isSelected = plan.id === selectedPlanId;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 text-left ${
                        isSelected
                          ? 'border-ink bg-surface'
                          : 'border-hairline bg-canvas hover:border-ink/40'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-ink">
                          {plan.label}
                        </span>
                        {plan.savingsPhp ? (
                          <span className="rounded bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-[#FACC15] tabular-nums">
                            Save {formatPhp(plan.savingsPhp)}
                          </span>
                        ) : isSelected ? (
                          <Check
                            className="h-3.5 w-3.5 text-ink"
                            strokeWidth={1.75}
                          />
                        ) : null}
                      </div>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-lg font-semibold text-ink tabular-nums">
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
            </div>

            <div className="flex items-center justify-between rounded-xl border border-hairline bg-surface px-4 py-3.5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                  Selected Plan
                </p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  {selectedPlan.label}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                  Amount Due
                </p>
                <p className="mt-0.5 text-lg font-semibold text-ink tabular-nums">
                  {formatPhp(selectedPlan.pricePhp)}
                </p>
              </div>
            </div>

            {!isSupabaseConfigured ? (
              <p className="rounded-lg border border-hairline bg-surface px-3.5 py-2.5 text-xs text-muted">
                Payment submission requires Supabase credentials in your
                environment.
              </p>
            ) : !user ? (
              <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-4 sm:flex-row">
                <p className="text-xs text-muted">
                  Sign in first to link your plan to your account.
                </p>
                <button
                  type="button"
                  onClick={onRequireSignIn}
                  className="shrink-0 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Sign In to Continue
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="gcash-ref"
                      className="block text-xs font-medium text-ink"
                    >
                      Reference Number
                    </label>
                    <input
                      id="gcash-ref"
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
                      htmlFor="gcash-sender"
                      className="block text-xs font-medium text-ink"
                    >
                      Sender Name (Optional)
                    </label>
                    <input
                      id="gcash-sender"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Name on receipt"
                      className="mt-1 w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-ink focus:bg-canvas focus:outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:bg-surface"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Payment'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
