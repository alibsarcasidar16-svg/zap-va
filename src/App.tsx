import type { User } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import { AccountModal, type AccountModalMode } from './components/AccountModal';
import { BillingView } from './components/BillingView';
import { DashboardView } from './components/DashboardView';
import { FeaturesSection } from './components/FeaturesSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { InstallGuideSection } from './components/InstallGuideSection';
import { LiveDemoSection } from './components/LiveDemoSection';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { ToastContainer } from './components/ToastContainer';
import { useZapStore } from './hooks/useZapStore';
import {
  fetchUserDevices,
  fetchUserLicenseStatus,
  fetchUserPayments,
  supabase,
} from './lib/supabase';
import type {
  AppView,
  GcashPaymentRecord,
  LicenseSummary,
  PlanId,
  UserDevice,
} from './types/zap';

const DEFAULT_LICENSE: LicenseSummary = {
  status: 'free',
  label: 'Free / Sandbox',
  expiresAt: null,
  daysRemaining: null,
};

function parseInitialRoute(): 'signup' | 'billing' | 'dashboard' | 'reset-password' | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const viewParam = (params.get('view') ?? '').trim().toLowerCase();
    const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    const candidate = viewParam || path.replace(/^\//, '');
    if (
      candidate === 'signup' ||
      candidate === 'billing' ||
      candidate === 'dashboard' ||
      candidate === 'reset-password'
    ) {
      return candidate;
    }
  } catch {
    // Ignore URL parsing errors.
  }
  return null;
}

export default function App() {
  const store = useZapStore();

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('zap_va_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<AccountModalMode>('signin');
  const [pendingBillingPlan, setPendingBillingPlan] = useState<PlanId>('1m');
  const [postAuthView, setPostAuthView] = useState<'dashboard' | 'billing'>('dashboard');

  const [user, setUser] = useState<User | null>(null);
  const [license, setLicense] = useState<LicenseSummary>(DEFAULT_LICENSE);
  const [devices, setDevices] = useState<UserDevice[]>([]);
  const [payments, setPayments] = useState<GcashPaymentRecord[]>([]);

  const refreshAccountData = useCallback(async (userId: string) => {
    const [lic, devs, pays] = await Promise.all([
      fetchUserLicenseStatus(userId),
      fetchUserDevices(userId),
      fetchUserPayments(userId),
    ]);
    setLicense(lic);
    setDevices(devs);
    setPayments(pays);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('zap_va_theme', theme);
    } catch {
      // Ignore storage quota / privacy mode errors.
    }
  }, [theme]);

  useEffect(() => {
    const route = parseInitialRoute();
    if (route === 'signup') {
      setAccountMode('signup');
      setPostAuthView('dashboard');
      setAccountOpen(true);
    } else if (route === 'billing') {
      setPostAuthView('billing');
    } else if (route === 'dashboard') {
      setPostAuthView('dashboard');
    } else if (route === 'reset-password') {
      setAccountMode('reset');
      setAccountOpen(true);
    }

    if (!supabase) return;
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        void refreshAccountData(sessionUser.id);
        if (route === 'billing' || route === 'dashboard') {
          setActiveView(route);
        }
      } else if (route === 'billing' || route === 'dashboard') {
        setAccountMode('signin');
        setAccountOpen(true);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      if (event === 'PASSWORD_RECOVERY') {
        setAccountMode('reset');
        setAccountOpen(true);
      }
      if (sessionUser) {
        void refreshAccountData(sessionUser.id);
      } else {
        setLicense(DEFAULT_LICENSE);
        setDevices([]);
        setPayments([]);
        setActiveView('landing');
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [refreshAccountData]);

  const handleOpenSignIn = () => {
    if (user) {
      setActiveView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setPostAuthView('dashboard');
    setAccountMode('signin');
    setAccountOpen(true);
  };

  const handleOpenSignUp = () => {
    if (user) {
      setActiveView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setPostAuthView('dashboard');
    setAccountMode('signup');
    setAccountOpen(true);
  };

  const handleOpenBilling = (planId: PlanId = '1m') => {
    setPendingBillingPlan(planId);
    if (user) {
      setActiveView('billing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setPostAuthView('billing');
      setAccountMode('signin');
      setAccountOpen(true);
    }
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setLicense(DEFAULT_LICENSE);
    setDevices([]);
    setPayments([]);
    setActiveView('landing');
    store.pushToast({ tone: 'default', title: 'Signed out' });
  };

  const handleDownloadClick = () => {
    store.pushToast({
      tone: 'success',
      title: 'Downloading Zap-VA-Windows.exe',
      description: 'See the SmartScreen Install Guide below if prompted.',
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar
        user={user}
        license={license}
        activeView={activeView}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        onChangeView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSignIn={handleOpenSignIn}
        onOpenSignUp={handleOpenSignUp}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 bg-surface">
        {user && activeView === 'dashboard' ? (
          <DashboardView
            userId={user.id}
            license={license}
            devices={devices}
            onRefreshDevices={() => void refreshAccountData(user.id)}
            onGoToBilling={() => handleOpenBilling('1m')}
            onNotify={(title, tone) =>
              store.pushToast({ title, tone: tone ?? 'default' })
            }
          />
        ) : user && activeView === 'billing' ? (
          <BillingView
            userId={user.id}
            initialPlanId={pendingBillingPlan}
            payments={payments}
            onPaymentSubmitted={() => void refreshAccountData(user.id)}
            onNotify={(title, tone) =>
              store.pushToast({ title, tone: tone ?? 'default' })
            }
          />
        ) : (
          <div className="bg-canvas">
            <Hero
              onStartTrial={handleOpenSignUp}
              onDownloadClick={handleDownloadClick}
            />

            <LiveDemoSection
              folders={store.folders}
              snippets={store.snippets}
              onCreateSnippet={store.createSnippet}
              onUpdateSnippet={store.updateSnippet}
              onDeleteSnippet={store.deleteSnippet}
              onIncrementUsage={store.incrementUsage}
              onCopied={() =>
                store.pushToast({
                  tone: 'success',
                  title: 'Copied to clipboard',
                })
              }
            />

            <FeaturesSection />

            <PricingSection
              onStartTrial={handleOpenSignUp}
              onOpenUpgrade={handleOpenBilling}
            />

            <InstallGuideSection />
          </div>
        )}
      </main>

      <Footer />

      {accountOpen && (
        <AccountModal
          user={user}
          license={license}
          initialMode={accountMode}
          onClose={() => setAccountOpen(false)}
          onOpenUpgrade={() => {
            setAccountOpen(false);
            handleOpenBilling(pendingBillingPlan);
          }}
          onSignedOut={handleSignOut}
          onAuthSuccess={() => {
            setActiveView(postAuthView);
            setPostAuthView('dashboard');
          }}
          onNotify={(title, tone) => {
            store.pushToast({ title, tone: tone ?? 'default' });
          }}
        />
      )}

      <ToastContainer toasts={store.toasts} onDismiss={store.dismissToast} />
    </div>
  );
}
