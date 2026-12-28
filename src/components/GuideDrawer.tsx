import { RotateCcw, X } from 'lucide-react';
import { useState } from 'react';

interface GuideDrawerProps {
  open: boolean;
  onClose: () => void;
  onResetDemoData: () => void;
}

type GuideTab = 'creating' | 'sandbox' | 'backup';

export function GuideDrawer({
  open,
  onClose,
  onResetDemoData,
}: GuideDrawerProps) {
  const [tab, setTab] = useState<GuideTab>('creating');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-ink/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Zap Guide"
        className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-hairline bg-canvas"
      >
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
          <h2 className="text-sm font-semibold text-ink">Guide</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="border-b border-hairline px-4 py-2.5">
          <div className="grid grid-cols-3 rounded-lg border border-hairline bg-surface p-1 text-[11px] font-medium">
            {(
              [
                { id: 'creating', label: 'Shortcuts' },
                { id: 'sandbox', label: 'Sandbox' },
                { id: 'backup', label: 'Backup' },
              ] as Array<{ id: GuideTab; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTab(opt.id)}
                className={`rounded-md py-1.5 ${
                  tab === opt.id
                    ? 'bg-canvas text-ink shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs leading-relaxed text-ink">
          {tab === 'creating' && (
            <>
              <p className="font-semibold">Creating Shortcuts</p>
              <ol className="list-decimal space-y-2 pl-4 text-muted">
                <li>
                  Click <span className="font-medium text-ink">New Snippet</span>{' '}
                  in the top bar.
                </li>
                <li>
                  Set a unique trigger starting with a slash, such as{' '}
                  <span className="font-mono text-accent">/intro</span> or{' '}
                  <span className="font-mono text-accent">/cal</span>.
                </li>
                <li>
                  Assign a folder (<span className="text-ink">Client Ops</span>,{' '}
                  <span className="text-ink">Scheduling</span>,{' '}
                  <span className="text-ink">Support</span>, or your own custom
                  folder).
                </li>
                <li>
                  Use the <span className="font-mono text-ink">{'{date}'}</span>{' '}
                  and <span className="font-mono text-ink">{'{time}'}</span>{' '}
                  buttons to insert live values automatically when expanded.
                </li>
              </ol>
            </>
          )}

          {tab === 'sandbox' && (
            <>
              <p className="font-semibold">Testing in the Sandbox</p>
              <ol className="list-decimal space-y-2 pl-4 text-muted">
                <li>
                  Click inside the{' '}
                  <span className="font-medium text-ink">
                    Live Expansion Sandbox
                  </span>{' '}
                  area.
                </li>
                <li>
                  Type any active trigger (for example{' '}
                  <span className="font-mono text-accent">/zoom</span>) followed
                  by <span className="font-medium text-ink">Space</span> or{' '}
                  <span className="font-medium text-ink">Enter</span>.
                </li>
                <li>
                  Your text expands immediately, resolves live date/time
                  variables, and increments the snippet usage counter.
                </li>
                <li>
                  Use <span className="font-medium text-ink">Copy Text</span> to
                  paste straight into email, Slack, or your helpdesk.
                </li>
              </ol>
            </>
          )}

          {tab === 'backup' && (
            <>
              <p className="font-semibold">Backup &amp; Reset Controls</p>
              <p className="text-muted">
                All snippets and folders are stored locally in your browser so
                Zap works even without an internet connection. Use Export JSON
                and Import JSON in the left sidebar to move or back up your
                library.
              </p>

              <div className="rounded-xl border border-hairline bg-surface p-4">
                <p className="font-semibold text-ink">Reset Demo Data</p>
                <p className="mt-1 text-muted">
                  Restore the 8 original shortcuts and 3 default folders. This
                  replaces your current local snippets.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    onClose();
                  }}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-hairline bg-canvas py-2 text-xs font-medium text-ink hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Reset Demo Data</span>
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
