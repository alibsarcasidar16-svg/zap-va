import { ArrowUpRight, Download, Laptop, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DESKTOP_APP_VERSION, DESKTOP_DOWNLOAD_PATH } from '../config/plans';
import { removeUserDevice } from '../lib/supabase';
import type { LicenseSummary, UserDevice } from '../types/zap';

interface DashboardViewProps {
  userId: string;
  license: LicenseSummary;
  devices: UserDevice[];
  onRefreshDevices: () => void;
  onGoToBilling: () => void;
  onNotify: (title: string, tone?: 'default' | 'success' | 'danger') => void;
}

function formatDate(iso: string | null): string {
  if (!iso) return 'None';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'None';
  return d.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(iso: string | null): string {
  if (!iso) return 'Unknown';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  return d.toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function DashboardView({
  userId,
  license,
  devices,
  onRefreshDevices,
  onGoToBilling,
  onNotify,
}: DashboardViewProps) {
  const [removingId, setRemovingId] = useState<string | null>(null);

  const badgeClass =
    license.status === 'active'
      ? 'border-emerald/40 bg-emerald-soft text-emerald-ink'
      : license.status === 'expired' || license.status === 'error'
        ? 'border-danger/30 bg-danger-soft text-danger'
        : 'border-bolt-border/50 bg-bolt-soft text-bolt-ink';

  const handleRemove = async (deviceId: string) => {
    setRemovingId(deviceId);
    const res = await removeUserDevice(userId, deviceId);
    setRemovingId(null);
    if (res.error) {
      onNotify(res.error, 'danger');
      return;
    }
    onNotify('Device removed', 'success');
    onRefreshDevices();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your Zap! license, Windows installer download, and active PCs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* License Status Card */}
        <section className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-bolt-ink" strokeWidth={1.5} />
                <h2 className="text-base font-semibold text-ink">
                  License Status
                </h2>
              </div>
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
              >
                {license.label}
              </span>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-hairline pt-5">
              <div>
                <dt className="text-xs text-muted">Expiration Date</dt>
                <dd className="mt-1 text-sm font-medium text-ink tabular-nums">
                  {formatDate(license.expiresAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Days Remaining</dt>
                <dd className="mt-1 text-sm font-medium text-ink tabular-nums">
                  {license.daysRemaining !== null
                    ? `${license.daysRemaining} ${
                        license.daysRemaining === 1 ? 'day' : 'days'
                      }`
                    : '—'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 border-t border-hairline pt-4">
            <button
              type="button"
              onClick={onGoToBilling}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline underline-offset-4 hover:text-muted"
            >
              <span>
                {license.status === 'active'
                  ? 'View billing and payment history'
                  : 'Upgrade or renew subscription'}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </section>

        {/* Download Card */}
        <section className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-6">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Download className="h-4 w-4 text-bolt-ink" strokeWidth={1.5} />
                <h2 className="text-base font-semibold text-ink">
                  Desktop App
                </h2>
              </div>
              <span className="rounded border border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-muted tabular-nums">
                {DESKTOP_APP_VERSION}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              Install Zap! for Windows to expand your custom shortcuts globally
              across Gmail, Slack, Notion, HubSpot, and any desktop window.
            </p>
          </div>

          <div className="mt-6 border-t border-hairline pt-4">
            <a
              href={DESKTOP_DOWNLOAD_PATH}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                onNotify('Downloading Zap-VA-Windows.exe', 'success')
              }
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-ink-inv hover:bg-accent-hover"
            >
              <Download className="h-4 w-4" strokeWidth={1.5} />
              <span>Download Zap-VA-Windows.exe</span>
            </a>
          </div>
        </section>
      </div>

      {/* Registered Devices Card */}
      <section className="mt-6 rounded-2xl border border-hairline bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 className="text-base font-semibold text-ink">
              Registered Devices
            </h2>
            <p className="mt-1 text-sm text-muted">
              Each account supports up to 2 PCs. Remove an old device to free a
              slot.
            </p>
          </div>
          <span className="inline-flex items-center rounded-md border border-hairline bg-surface px-2.5 py-1 font-mono text-xs font-medium text-ink tabular-nums">
            {devices.length} / 2 PCs
          </span>
        </div>

        {devices.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-hairline bg-surface px-4 py-8 text-center">
            <Laptop
              className="mx-auto h-5 w-5 text-muted"
              strokeWidth={1.5}
            />
            <p className="mt-2 text-sm font-medium text-ink">
              No devices registered yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Download Zap-VA-Windows.exe and sign in on your PC to link your
              first device.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-hairline">
            {devices.map((device) => (
              <li
                key={device.id}
                className="flex flex-col justify-between gap-3 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline bg-surface text-ink">
                    <Laptop className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {device.deviceName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted tabular-nums">
                      Last active: {formatDateTime(device.lastActiveAt)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={removingId === device.id}
                  onClick={() => handleRemove(device.id)}
                  className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-hairline bg-canvas px-3.5 text-xs font-medium text-ink hover:border-danger/30 hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>
                    {removingId === device.id ? 'Removing...' : 'Remove Device'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
