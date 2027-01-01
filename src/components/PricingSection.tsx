import { Check, Laptop } from 'lucide-react';
import { formatPhp, PLAN_OPTIONS } from '../config/plans';
import type { PlanId } from '../types/zap';

interface PricingSectionProps {
  onStartTrial: () => void;
  onOpenUpgrade: (planId: PlanId) => void;
}

const MONTHLY_FEATURES = [
  '3-day free trial with full desktop access',
  'Silent auto-expand on final keystroke',
  'Live {date} and {time} variable support',
  'Up to 2 Windows PCs per account',
  'Custom folders for every client',
  '100% local speed with zero cloud lag',
];

export function PricingSection({
  onStartTrial,
  onOpenUpgrade,
}: PricingSectionProps) {
  const monthly = PLAN_OPTIONS.find((p) => p.id === '1m') ?? PLAN_OPTIONS[0];
  const threeMonth = PLAN_OPTIONS.find((p) => p.id === '3m');
  const sixMonth = PLAN_OPTIONS.find((p) => p.id === '6m');
  const annual = PLAN_OPTIONS.find((p) => p.id === '1y') ?? PLAN_OPTIONS[3];

  const annualFeatures = [
    `Full 12 months of Zap! (save ${formatPhp(annual.savingsPhp ?? 188)})`,
    'Silent auto-expand on final keystroke',
    'Live {date} and {time} variable support',
    'Up to 2 Windows PCs per account',
    'Custom folders for every client',
    '100% local speed with zero cloud lag',
  ];

  return (
    <section
      id="pricing"
      className="border-b border-hairline bg-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            Simple Pricing
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Honest monthly or annual pricing.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Try Zap! free for 3 days. Keep your shortcuts running on both your
            main workstation and your backup PC.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          {/* Monthly */}
          <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-8">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold text-ink">Zap! VA Monthly</h3>
                <span className="rounded-md border border-hairline bg-surface px-2.5 py-1 text-xs font-medium text-ink">
                  3-Day Free Trial
                </span>
              </div>

              <div className="mt-6 border-b border-hairline pb-6">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-4xl font-semibold tracking-tight text-ink tabular-nums">
                    {formatPhp(monthly.pricePhp)}
                  </span>
                  <span className="text-sm text-muted">/ month</span>
                </div>
                <p className="mt-2 text-xs text-muted tabular-nums">
                  3 Months ({formatPhp(threeMonth?.pricePhp ?? 447)}) and 6
                  Months ({formatPhp(sixMonth?.pricePhp ?? 894)}) also available
                  via GCash.
                </p>
              </div>

              <ul className="mt-6 space-y-3">
                {MONTHLY_FEATURES.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-ink"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-ink"
                      strokeWidth={1.75}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={onStartTrial}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-hairline bg-surface px-6 text-sm font-semibold text-ink hover:border-ink hover:bg-canvas"
              >
                Start 3-Day Free Trial
              </button>
              <button
                type="button"
                onClick={() => onOpenUpgrade('1m')}
                className="w-full text-xs font-medium text-muted hover:text-ink"
              >
                Already signed in? Pay via GCash
              </button>
              <div className="flex items-center justify-center gap-2 border-t border-hairline pt-4 text-xs text-muted tabular-nums">
                <Laptop className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Up to 2 PCs per account</span>
              </div>
            </div>
          </div>

          {/* Annual */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-bolt-border bg-card p-8 shadow-sm">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold text-ink">Zap! VA Annual</h3>
                <span className="rounded-md border border-bolt-border/50 bg-bolt-soft px-2.5 py-1 text-xs font-semibold text-bolt-ink tabular-nums">
                  Save {formatPhp(annual.savingsPhp ?? 188)}
                </span>
              </div>

              <div className="mt-6 border-b border-hairline pb-6">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-4xl font-semibold tracking-tight text-ink tabular-nums">
                    {formatPhp(annual.pricePhp)}
                  </span>
                  <span className="text-sm text-muted line-through tabular-nums">
                    {formatPhp(annual.regularPricePhp ?? 1788)}
                  </span>
                  <span className="text-sm text-muted">/ year</span>
                </div>
                <p className="mt-2 text-xs text-muted tabular-nums">
                  1 full year of access for {formatPhp(annual.pricePhp)} PHP.
                </p>
              </div>

              <ul className="mt-6 space-y-3">
                {annualFeatures.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-ink"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-ink"
                      strokeWidth={1.75}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={() => onOpenUpgrade('1y')}
                className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-accent px-6 text-sm font-semibold text-ink-inv hover:bg-accent-hover"
              >
                Choose Annual Plan
              </button>
              <button
                type="button"
                onClick={onStartTrial}
                className="w-full text-xs font-medium text-muted hover:text-ink"
              >
                Or start with the 3-day free trial
              </button>
              <div className="flex items-center justify-center gap-2 border-t border-hairline pt-4 text-xs text-muted tabular-nums">
                <Laptop className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Up to 2 PCs per account</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
