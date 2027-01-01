import { ChevronDown, Download, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { DESKTOP_APP_VERSION, DESKTOP_DOWNLOAD_PATH } from '../config/plans';

const GUIDE_ITEMS = [
  {
    id: 'step-1',
    label: '01',
    title: 'Click "More info" on the SmartScreen prompt',
    content:
      'The first time you run the Windows installer, SmartScreen may show a "Windows protected your PC" box. Click the underlined "More info" link directly below the message.',
  },
  {
    id: 'step-2',
    label: '02',
    title: 'Click "Run anyway" to open Zap!',
    content:
      'After clicking "More info", a "Run anyway" button appears at the bottom right. Click it to launch Zap!. Windows remembers your choice after the first launch.',
  },
  {
    id: 'faq',
    label: 'FAQ',
    title: 'Why does Windows show SmartScreen on first launch?',
    content:
      'SmartScreen flags newer independent installers until enough people download and run them. Zap! runs locally on your PC and never touches system files outside its own folder.',
  },
];

export function InstallGuideSection() {
  const [openId, setOpenId] = useState<string | null>('step-1');

  return (
    <section
      id="install-guide"
      className="border-b border-hairline bg-canvas py-16 sm:py-24"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-medium text-ink">
            <ShieldAlert className="h-3.5 w-3.5 text-bolt-ink" strokeWidth={1.5} />
            <span>First-Launch Note</span>
          </div>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Windows SmartScreen Install Guide
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            If Windows pauses the installer on your first run, simply follow{' '}
            <span className="rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-sm font-medium text-ink">
              More info -&gt; Run anyway
            </span>
            . Starting with <span className="font-mono text-sm text-ink">{DESKTOP_APP_VERSION}</span>, future updates install automatically inside Zap! VA.
          </p>

          <a
            href={DESKTOP_DOWNLOAD_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-ink-inv hover:bg-accent-hover"
          >
            <Download className="h-4 w-4" strokeWidth={1.5} />
            <span>Download Zap! for Windows ({DESKTOP_APP_VERSION})</span>
          </a>
        </div>

        <div className="mt-8 divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-card">
          {GUIDE_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-surface"
                >
                  <span className="flex items-center gap-4">
                    <span className="inline-flex min-w-[38px] items-center justify-center rounded border border-hairline bg-surface px-2 py-0.5 font-mono text-xs font-medium text-muted tabular-nums">
                      {item.label}
                    </span>
                    <span className="text-sm font-medium text-ink sm:text-base">
                      {item.title}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-hairline bg-surface px-6 py-4 text-sm leading-relaxed text-muted sm:pl-[78px]">
                    {item.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
