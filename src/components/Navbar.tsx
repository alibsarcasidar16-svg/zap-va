import type { User } from '@supabase/supabase-js';
import { LogOut, Menu, Moon, Sun, User as UserIcon, X } from 'lucide-react';
import { useState } from 'react';
import type { AppView, LicenseSummary } from '../types/zap';

interface NavbarProps {
  user: User | null;
  license: LicenseSummary;
  activeView: AppView;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onChangeView: (view: AppView) => void;
  onOpenSignIn: () => void;
  onOpenSignUp: () => void;
  onSignOut: () => void;
}

const LANDING_LINKS = [
  { label: 'Live Demo', href: '#live-demo' },
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Install Guide', href: '#install-guide' },
];

export function Navbar({
  user,
  license,
  activeView,
  theme,
  onToggleTheme,
  onChangeView,
  onOpenSignIn,
  onOpenSignUp,
  onSignOut,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const shortEmail = user?.email ? user.email.split('@')[0] : '';
  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onChangeView(user ? 'dashboard' : 'landing')}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <img
            src="/logo.svg"
            alt="Zap! VA logo"
            className="h-7 w-7 rounded-md object-contain"
          />
          <span className="text-lg font-semibold tracking-tight text-ink">
            Zap!
          </span>
          <span className="rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted">
            VA
          </span>
        </button>

        {user && activeView !== 'landing' ? (
          <nav
            aria-label="Portal navigation"
            className="hidden items-center gap-1 rounded-lg border border-hairline bg-canvas p-1 lg:flex"
          >
            <button
              type="button"
              onClick={() => onChangeView('dashboard')}
              className={`rounded-md px-4 py-1.5 text-sm font-medium ${
                activeView === 'dashboard'
                  ? 'bg-card text-ink shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onChangeView('billing')}
              className={`rounded-md px-4 py-1.5 text-sm font-medium ${
                activeView === 'billing'
                  ? 'bg-card text-ink shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Billing
            </button>
          </nav>
        ) : (
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {LANDING_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}

        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to Warm Paper Light' : 'Switch to Warm Charcoal Dark'}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-hairline bg-canvas text-ink hover:border-hairline-strong hover:bg-surface"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-bolt-ink" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4 text-muted" strokeWidth={1.5} />
            )}
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() =>
                  onChangeView(
                    activeView === 'dashboard' ? 'billing' : 'dashboard'
                  )
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-hairline bg-canvas px-3.5 text-sm font-medium text-ink hover:bg-surface"
              >
                <UserIcon className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                <span className="max-w-[110px] truncate">{shortEmail}</span>
                <span className="inline-flex items-center gap-1 rounded border border-hairline bg-card px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      license.status === 'active' ? 'bg-emerald' : 'bg-bolt'
                    }`}
                    aria-hidden="true"
                  />
                  {license.label}
                </span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-hairline bg-card px-3 text-sm font-medium text-muted hover:border-danger/30 hover:bg-danger-soft hover:text-danger"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenSignIn}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-hairline bg-canvas px-3.5 text-sm font-medium text-ink hover:bg-surface"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={onOpenSignUp}
                className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-accent px-4 text-sm font-semibold text-ink-inv hover:bg-accent-hover"
              >
                Start 3-Day Free Trial
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline bg-canvas text-ink hover:bg-surface"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-bolt-ink" strokeWidth={1.5} />
            ) : (
              <Moon className="h-4 w-4 text-muted" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline bg-canvas text-ink hover:bg-surface"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-hairline bg-card px-4 py-4 lg:hidden">
          {user ? (
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onChangeView('dashboard');
                }}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium text-ink hover:bg-surface"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onChangeView('billing');
                }}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium text-ink hover:bg-surface"
              >
                Billing &amp; Payments
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignOut();
                }}
                className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg border border-hairline text-sm font-medium text-danger hover:border-danger/30 hover:bg-danger-soft"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {LANDING_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-ink hover:bg-surface"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
              <div className="mt-4 flex flex-col gap-2 border-t border-hairline pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSignIn();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-hairline bg-canvas px-4 text-sm font-medium text-ink hover:bg-surface"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSignUp();
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-semibold text-ink-inv hover:bg-accent-hover"
                >
                  Start 3-Day Free Trial
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
}
