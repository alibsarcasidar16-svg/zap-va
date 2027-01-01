import { ArrowDown, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DESKTOP_APP_VERSION,
  DESKTOP_DOWNLOAD_PATH,
  formatPhp,
  PLAN_OPTIONS,
} from '../config/plans';

interface HeroProps {
  onStartTrial: () => void;
  onDownloadClick: () => void;
}

const PREVIEW_EXAMPLES = [
  {
    trigger: 'a1',
    folder: 'Client Ops',
    body: 'Hi there, thank you for reaching out today. I will support your team with daily coordination and project follow-ups. Please let me know the best way to share updates.',
  },
  {
    trigger: 'a2',
    folder: 'Scheduling',
    body: 'Happy to jump on a quick 15-minute call this week. Pick any open slot on my calendar link and I will send the invite right away.',
  },
  {
    trigger: 'a3',
    folder: 'Support',
    body: 'Just checking in to confirm everything came through clearly on your end. Reply anytime if you need any tweaks or extra details.',
  },
];

export function Hero({ onStartTrial, onDownloadClick }: HeroProps) {
  const monthlyPrice = PLAN_OPTIONS[0]?.pricePhp ?? 149;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PREVIEW_EXAMPLES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const active = PREVIEW_EXAMPLES[activeIndex] ?? PREVIEW_EXAMPLES[0];

  return (
    <section className="border-b border-hairline bg-canvas py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-6">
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
            over. Zap! VA runs quietly on Windows and turns short triggers like{' '}
            <span className="rounded border border-bolt-border/50 bg-bolt-soft px-1.5 py-0.5 font-mono text-sm font-semibold text-bolt-ink">
              a1
            </span>{' '}
            into full client-ready scripts on the final keystroke.
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onStartTrial}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-accent px-6 text-sm font-semibold text-ink-inv hover:bg-accent-hover"
            >
              Start 3-Day Free Trial
            </button>

            <a
              href={DESKTOP_DOWNLOAD_PATH}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onDownloadClick}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-hairline bg-card px-5 text-sm font-medium text-ink hover:border-hairline-strong hover:bg-surface"
            >
              <Download className="h-4 w-4 text-bolt-ink" strokeWidth={1.5} />
              <span>Download for Windows ({DESKTOP_APP_VERSION})</span>
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted tabular-nums">
            <span>
              Then {formatPhp(monthlyPrice)} / month. Gmail, Slack, HubSpot, Notion &amp; more.
            </span>
            <a
              href="#live-demo"
              className="inline-flex items-center gap-1 font-semibold text-ink underline underline-offset-4 hover:text-bolt-ink"
            >
              <span>Try the live sandbox below</span>
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </div>
        </div>

        <div
          className="lg:col-span-6"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="overflow-hidden rounded-2xl border border-hairline-strong bg-card shadow-sm">
            <div className="flex items-center justify-between gap-2 border-b border-hairline bg-surface px-4 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src="/logo.svg"
                  alt=""
                  className="h-5 w-5 shrink-0 rounded object-contain"
                />
                <span className="truncate text-xs font-semibold text-ink">
                  Zap! VA for Windows
                </span>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald/40 bg-emerald-soft px-2.5 py-0.5 text-[11px] font-semibold text-emerald-ink">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald"
                  aria-hidden="true"
                />
                Auto-Expand ON
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted">
                  Try a trigger:
                </span>
                <div className="flex items-center gap-1.5">
                  {PREVIEW_EXAMPLES.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={item.trigger}
                        type="button"
                        onClick={() => {
                          setActiveIndex(idx);
                          setPaused(true);
                        }}
                        className={`min-h-[32px] rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                          isActive
                            ? 'border-bolt-border bg-bolt-soft text-bolt-ink'
                            : 'border-hairline bg-input-bg text-ink hover:border-hairline-strong hover:bg-surface-hover'
                        }`}
                      >
                        {item.trigger}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-hairline bg-input-bg p-4">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-bolt-ink">
                    Expanded &ldquo;{active.trigger}&rdquo; instantly
                  </span>
                  <span className="rounded border border-hairline bg-surface px-2 py-0.5 text-[11px] font-medium text-muted">
                    {active.folder}
                  </span>
                </div>
                <p className="min-h-[84px] text-sm leading-relaxed text-ink">
                  {active.body}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
