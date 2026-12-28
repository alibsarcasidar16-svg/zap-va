import { Search } from 'lucide-react';
import type { Snippet } from '../types/zap';

interface SnippetListProps {
  snippets: Snippet[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SnippetList({
  snippets,
  selectedId,
  onSelect,
}: SnippetListProps) {
  return (
    <section className="flex w-full shrink-0 flex-col border-b border-hairline bg-canvas lg:w-[320px] lg:border-b-0 lg:border-r xl:w-[350px]">
      <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
          Shortcuts
        </span>
        <span className="text-xs text-muted tabular-nums">
          {snippets.length} {snippets.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="max-h-[300px] flex-1 divide-y divide-hairline overflow-y-auto lg:max-h-none">
        {snippets.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Search className="h-5 w-5 text-muted" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-medium text-ink">
              No shortcuts found
            </p>
            <p className="mt-1 text-xs text-muted">
              Try a different search or create a new snippet.
            </p>
          </div>
        ) : (
          snippets.map((snippet) => {
            const isSelected = snippet.id === selectedId;
            const preview = snippet.body.replace(/\s+/g, ' ').trim();
            return (
              <button
                key={snippet.id}
                type="button"
                onClick={() => onSelect(snippet.id)}
                className={`block w-full px-4 py-3.5 text-left ${
                  isSelected
                    ? 'border-l-2 border-l-accent bg-accent-tint/55'
                    : 'border-l-2 border-l-transparent hover:bg-surface'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-xs font-medium text-accent">
                    {snippet.trigger}
                  </span>
                  <span className="text-[11px] text-muted tabular-nums">
                    {snippet.usageCount} uses
                  </span>
                </div>

                <p className="mt-2 truncate text-sm font-semibold text-ink">
                  {snippet.title}
                </p>

                <p className="mt-1 truncate text-xs text-muted">{preview}</p>

                <span className="mt-2 inline-block text-[11px] font-medium text-muted">
                  {snippet.folder}
                </span>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
