import { ArrowDownRight, Download } from 'lucide-react';
import {
  DESKTOP_DOWNLOAD_PATH,
  formatPhp,
  PLAN_OPTIONS,
} from '../config/plans';

interface HeroProps {
  onStartTrial: () => void;
  onDownloadClick: () => void;
}

export function Hero({ onStartTrial, onDownloadClick }: HeroProps) {
  const monthlyPrice = PLAN_OPTIONS[0]?.pricePhp ?? 149;

  return (
    <section className="border-b border-hairline bg-canvas py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 py-1 text-xs font-medium text-ink">
            <span
              className="h-1.5 w-1.5 rounded-full bg-bolt"
              aria-hidden="true"
            />
            <span>Built for Virtual Assistants &amp; Support Teams</span>
          </div>

          <h1 className="mt-5 max-w-xl text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Two keys. Instant client reply.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            Stop typing the same emails, booking links, and follow-ups over and
            over. Zap! runs quietly in the background on Windows and turns short
            triggers like{' '}
            <span className="rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-sm font-medium text-ink">
              a1
            </span>{' '}
            into full client-ready scripts on the final keystroke.
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <a
              href="#live-demo"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-accent px-6 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              <span>Try Live Demo</span>
              <ArrowDownRight className="h-4 w-4" strokeWidth={1.5} />
            </a>

            <button
              type="button"
              onClick={onStartTrial}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-hairline bg-canvas px-6 text-sm font-medium text-ink hover:bg-surface"
            >
              Start 3-Day Free Trial
            </button>

            <a
              href={DESKTOP_DOWNLOAD_PATH}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onDownloadClick}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-3 text-sm font-medium text-muted hover:text-ink"
            >
              <Download className="h-4 w-4" strokeWidth={1.5} />
              <span>Download for Windows</span>
            </a>
          </div>

          <p className="mt-4 text-xs text-muted tabular-nums">
            3-day free trial included. Then {formatPhp(monthlyPrice)} / month.
            Works in Gmail, Slack, HubSpot, Notion, and any browser.
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-hairline bg-surface shadow-sm">
            <div className="flex items-center justify-between border-b border-hairline bg-canvas px-4 py-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
                <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
                <span className="h-2.5 w-2.5 rounded-full bg-hairline" />
              </div>
              <span className="font-mono text-[11px] text-muted">
                Instant Auto-Expand
              </span>
              <span className="w-8" aria-hidden="true" />
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between rounded-xl border border-hairline bg-canvas px-4 py-3">
                <span className="text-xs font-medium text-muted">You type</span>
                <span className="rounded-md border border-bolt/50 bg-bolt-soft px-2.5 py-1 font-mono text-sm font-semibold text-ink">
                  a1
                </span>
              </div>

              <div className="rounded-xl border border-hairline bg-card p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                    Expanded instantly
                  </span>
                  <span className="rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted">
                    Client Ops
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink">
                  Hi there,
                  <br />
                  <br />
                  Thank you for reaching out today. My name is Alex, and I will
                  be supporting your team with day-to-day coordination and
                  project follow-ups. Please let me know the best way to share
                  updates.
                  <br />
                  <br />
                  Best regards,
                  <br />
                  Alex
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
