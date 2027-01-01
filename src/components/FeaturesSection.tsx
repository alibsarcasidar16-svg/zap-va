import { Cpu, FolderKanban, Layers, Zap } from 'lucide-react';

const CATEGORIES = [
  'Client Ops',
  'Scheduling',
  'Support',
  'Follow-Ups',
  'Invoices',
  'Onboarding',
];

const FEATURES = [
  {
    title: 'Silent Auto-Expand',
    description:
      'Expands the moment you finish typing a trigger, with no Space, Tab, or Enter needed. Your clipboard stays untouched and your workflow stays fast.',
    icon: Zap,
    highlight: true,
    example: {
      trigger: 'a1',
      output: 'Thank you for reaching out today...',
    },
  },
  {
    title: 'Organized VA Folders',
    description:
      'Group replies by Client Ops, Scheduling, Support, or custom folders so your whole team can find and reuse approved templates in seconds.',
    icon: FolderKanban,
    highlight: false,
    categories: CATEGORIES,
  },
  {
    title: 'Multi-Client Isolation',
    description:
      'Give every client or support inbox its own clean set of triggers and tone so messages never bleed across accounts.',
    icon: Layers,
    highlight: false,
  },
  {
    title: '100% Local Speed',
    description:
      'Runs natively on Windows with instant keystroke matching and zero cloud lag. Works inside Gmail, Slack, Notion, HubSpot, and any desktop window.',
    icon: Cpu,
    highlight: false,
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b border-hairline bg-canvas py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            Built for daily VA work
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Quiet, fast, and ready for every client account.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Designed for executive assistants, customer support teams, and
            remote operators handling high-volume daily replies.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-hairline bg-hairline md:grid-cols-2">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="bg-card p-8">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border ${
                    feature.highlight
                      ? 'border-bolt-border/40 bg-bolt-soft text-bolt-ink'
                      : 'border-hairline bg-surface text-ink'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </div>

                <h3 className="mt-6 text-lg font-semibold tracking-tight text-ink">
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {feature.description}
                </p>

                {feature.example && (
                  <div className="mt-6 rounded-lg border border-hairline bg-surface p-3 font-mono text-xs text-ink">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded border border-bolt-border/50 bg-bolt-soft px-2 py-0.5 font-semibold text-bolt-ink">
                        {feature.example.trigger}
                      </span>
                      <span className="text-muted" aria-hidden="true">
                        -&gt;
                      </span>
                      <span className="truncate text-ink">
                        {feature.example.output}
                      </span>
                    </div>
                  </div>
                )}

                {feature.categories && (
                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {feature.categories.map((cat) => (
                      <span
                        key={cat}
                        className="rounded-md border border-hairline bg-surface px-2.5 py-1 text-[11px] font-medium text-ink"
                      >
                        {cat}
                      </span>
                    ))}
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
