import React, { useState } from 'react';
import { Check, X, EyeOff, BellOff, ArrowUpRight } from 'lucide-react';
import { AlertStatus, RoadAlert, UserRole } from '../types/roadGuardian';
import { StatusBadge } from '../components/StatusBadge';

interface AlertsPageProps {
  alerts: RoadAlert[];
  userRole: UserRole;
  onUpdateAlertStatus: (alertId: string, status: AlertStatus) => void;
  onSelectRoad: (roadId: string) => void;
}

export const AlertsPage: React.FC<AlertsPageProps> = ({ alerts, userRole, onUpdateAlertStatus, onSelectRoad }) => {
  const [filter, setFilter] = useState<AlertStatus | 'all'>('open');
  const [announcement, setAnnouncement] = useState('');
  const canAct = userRole !== 'viewer';

  const filtered = alerts.filter((a) => filter === 'all' || a.status === filter);
  const countBy = (s: AlertStatus) => alerts.filter((a) => a.status === s).length;

  const tabs: { id: AlertStatus | 'all'; label: string }[] = [
    { id: 'open', label: `Open (${countBy('open')})` },
    { id: 'acknowledged', label: `Acknowledged (${countBy('acknowledged')})` },
    { id: 'dismissed', label: `Dismissed (${countBy('dismissed')})` },
    { id: 'all', label: `All (${alerts.length})` },
  ];

  const handleAction = (alert: RoadAlert, nextStatus: AlertStatus) => {
    onUpdateAlertStatus(alert.id, nextStatus);
    setAnnouncement(
      nextStatus === 'acknowledged'
        ? `Alert "${alert.title}" marked as acknowledged.`
        : `Alert "${alert.title}" dismissed.`
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">Alerts</h1>
        <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
          Events that need a quick check. {canAct ? 'Acknowledge to let your team know you are handling it.' : 'Viewer role is read-only.'}
        </p>
      </div>

      <div aria-live="polite" className="min-h-[24px]">
        {announcement && (
          <div className="rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-4 py-2.5 text-sm font-medium flex items-center justify-between border border-slate-700">
            <span>{announcement}</span>
            <button type="button" onClick={() => setAnnouncement('')} className="text-slate-300 hover:text-white ml-4 text-xs underline">
              Hide
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter alerts by status">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            aria-pressed={filter === tab.id}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors ${
              filter === tab.id
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <BellOff className="w-10 h-10 text-slate-500 dark:text-slate-400 mx-auto mb-3" aria-hidden={true} />
          <h2 className="text-lg font-bold">{filter === 'open' ? 'All caught up' : 'No alerts in this list'}</h2>
          <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
            {filter === 'open'
              ? 'There are no open alerts right now. New alerts will appear here automatically.'
              : 'Try switching to another filter above to view other alerts.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((alert) => (
            <article key={alert.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge level={alert.riskLevel} size="sm" />
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{alert.timeAgo} • {alert.timestamp}</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold">{alert.title}</h2>
                  <button
                    type="button"
                    onClick={() => onSelectRoad(alert.roadId)}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline underline-offset-4"
                  >
                    <span>{alert.roadName}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden={true} />
                  </button>
                </div>

                {alert.status !== 'open' && (
                  <span className="self-start rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-bold uppercase text-slate-700 dark:text-slate-200">
                    {alert.status}
                  </span>
                )}
              </div>

              <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed">{alert.plainDescription}</p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  <EyeOff className="w-4 h-4 shrink-0" aria-hidden={true} />
                  <span>{alert.cameraLabel} • {alert.hasPrivacyBlurredClip ? 'Snapshot saved with faces & plates blurred' : 'Summary record only'}</span>
                </div>

                {canAct ? (
                  alert.status === 'open' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" onClick={() => handleAction(alert, 'acknowledged')} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
                        <Check className="w-4 h-4" aria-hidden={true} />
                        <span>Acknowledge</span>
                      </button>
                      <button type="button" onClick={() => handleAction(alert, 'dismissed')} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700">
                        <X className="w-4 h-4" aria-hidden={true} />
                        <span>Dismiss</span>
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => onUpdateAlertStatus(alert.id, 'open')} className="text-sm font-semibold text-slate-700 dark:text-slate-300 hover:underline underline-offset-4">
                      Reopen alert
                    </button>
                  )
                ) : (
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Read-only access</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
