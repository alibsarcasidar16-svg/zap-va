import type { User } from '@supabase/supabase-js';
import { BookOpen, Plus, Search, Sparkles, User as UserIcon, X } from 'lucide-react';
import type { RefObject } from 'react';
import type { LicenseSummary } from '../types/zap';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: RefObject<HTMLInputElement>;
  user: User | null;
  license: LicenseSummary;
  onNewSnippet: () => void;
  onOpenUpgrade: () => void;
  onOpenAccount: () => void;
  onOpenGuide: () => void;
}

export function TopBar({
  searchQuery,
  onSearchChange,
  searchInputRef,
  user,
  license,
  onNewSnippet,
  onOpenUpgrade,
  onOpenAccount,
  onOpenGuide,
}: TopBarProps) {
  const shortEmail = user?.email ? user.email.split('@')[0] : '';
  const badgeText =
    license.status === 'active'
      ? 'Pro'
      : license.status === 'pending'
        ? 'Pending'
        : 'Free';

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap">
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.svg"
            alt="Zap logo"
            className="h-8 w-8 shrink-0 rounded-lg"
          />
          <span className="text-base font-semibold tracking-tight text-ink">
            Zap
          </span>
        </div>

        <div className="order-3 w-full lg:order-2 lg:mx-6 lg:max-w-md lg:flex-1">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              strokeWidth={1.5}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search snippets or triggers"
              aria-label="Search snippets"
              className="w-full rounded-lg border border-hairline bg-surface py-1.5 pl-9 pr-16 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-canvas focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:bg-canvas hover:text-ink"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline-block">
                Ctrl K
              </kbd>
            )}
          </div>
        </div>

        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            type="button"
            onClick={onNewSnippet}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>New Snippet</span>
          </button>

          {license.status !== 'active' && (
            <button
              type="button"
              onClick={onOpenUpgrade}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-accent/30 bg-accent-tint px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Upgrade</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAccount}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface"
          >
            <UserIcon className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
            {user ? (
              <>
                <span className="hidden max-w-[110px] truncate sm:inline">
                  {shortEmail}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    license.status === 'active'
                      ? 'bg-accent-tint text-accent'
                      : 'bg-surface text-muted border border-hairline'
                  }`}
                >
                  {badgeText}
                </span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface"
          >
            <BookOpen className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
            <span className="hidden sm:inline">Guide</span>
          </button>
        </div>
      </div>
    </header>
  );
}
