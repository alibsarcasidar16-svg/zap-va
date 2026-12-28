import type { User } from '@supabase/supabase-js';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { LicenseSummary } from '../types/zap';

interface AccountModalProps {
  user: User | null;
  license: LicenseSummary;
  onClose: () => void;
  onOpenUpgrade: () => void;
  onSignedOut: () => void;
  onNotify: (title: string, tone?: 'default' | 'success' | 'danger') => void;
}

function formatExpiry(iso: string | null): string {
  if (!iso) return 'No expiration date';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'No expiration date';
  return d.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function AccountModal({
  user,
  license,
  onClose,
  onOpenUpgrade,
  onSignedOut,
  onNotify,
}: AccountModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
          return;
        }
        onNotify('Signed in successfully', 'success');
        onClose();
      } else {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        if (data.session) {
          onNotify('Account created and signed in', 'success');
          onClose();
        } else {
          onNotify(
            'Account created. Check your email to confirm sign-in.',
            'success'
          );
          setMode('signin');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    onSignedOut();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-hairline bg-card p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3
              id="account-modal-title"
              className="text-base font-semibold text-ink"
            >
              {user ? 'Account' : mode === 'signin' ? 'Sign In' : 'Create Account'}
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              {user
                ? 'Subscription status from the shared Zap system.'
                : 'Sign in to check your Pro license or submit GCash payment.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-5 rounded-xl border border-hairline bg-surface p-4 text-xs leading-relaxed text-muted">
            Supabase environment variables are not configured. Zap is running in
            local sandbox mode with full browser persistence.
          </div>
        ) : user ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-hairline bg-surface p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                Signed in as
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-ink">
                {user.email}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-hairline pt-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink">
                  <ShieldCheck
                    className="h-4 w-4 text-accent-ink"
                    strokeWidth={1.5}
                  />
                  {license.label}
                </span>
                {license.status === 'active' && (
                  <span className="text-[11px] text-muted tabular-nums">
                    Until {formatExpiry(license.expiresAt)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {license.status !== 'active' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenUpgrade();
                  }}
                  className="w-full rounded-lg bg-accent py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Upgrade to Pro
                </button>
              )}

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-hairline bg-canvas py-2 text-xs font-medium text-ink hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAuth} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 rounded-lg border border-hairline bg-surface p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
                className={`rounded-md py-1.5 text-xs font-medium ${
                  mode === 'signin'
                    ? 'bg-canvas text-ink shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`rounded-md py-1.5 text-xs font-medium ${
                  mode === 'signup'
                    ? 'bg-canvas text-ink shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                Sign Up
              </button>
            </div>

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-ink"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1 w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-canvas focus:outline-none"
                autoFocus
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-ink"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1 w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-canvas focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-accent py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {loading
                ? 'Please wait...'
                : mode === 'signin'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
