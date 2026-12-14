import React from 'react';
import { ChevronRight, ShieldCheck, AlertTriangle, OctagonAlert } from 'lucide-react';
import { RoadSummary } from '../types/roadGuardian';
import { RISK_TOOLTIP_TEXT } from '../data/mockData';
import { RISK_CONFIG, StatusBadge } from '../components/StatusBadge';
import { TooltipInfo } from '../components/TooltipInfo';

interface HomePageProps {
  roads: RoadSummary[];
  onSelectRoad: (roadId: string) => void;
  onGoToAlerts: () => void;
}

const RISK_ORDER = { high_risk: 0, watch: 1, safe: 2 };

export const HomePage: React.FC<HomePageProps> = ({ roads, onSelectRoad, onGoToAlerts }) => {
  const sortedRoads = [...roads].sort((a, b) => RISK_ORDER[a.riskLevel] - RISK_ORDER[b.riskLevel]);
  const totalOpenAlerts = roads.reduce((sum, r) => sum + r.alertsOpen, 0);

  const summaryTiles = [
    {
      count: roads.filter((r) => r.riskLevel === 'high_risk').length,
      label: 'High risk',
      sub: 'Needs attention now',
      icon: OctagonAlert,
      box: 'bg-gradient-to-br from-red-50 to-rose-100/60 dark:from-red-950/60 dark:to-rose-950/30 border-red-200 dark:border-red-900',
      iconCls: 'text-red-700 dark:text-red-400',
      titleCls: 'text-red-950 dark:text-red-100',
      subCls: 'text-red-900 dark:text-red-300',
    },
    {
      count: roads.filter((r) => r.riskLevel === 'watch').length,
      label: 'Watch',
      sub: 'Keep an eye on traffic',
      icon: AlertTriangle,
      box: 'bg-gradient-to-br from-amber-50 to-orange-100/50 dark:from-amber-950/60 dark:to-orange-950/30 border-amber-200 dark:border-amber-900',
      iconCls: 'text-amber-800 dark:text-amber-400',
      titleCls: 'text-amber-950 dark:text-amber-100',
      subCls: 'text-amber-900 dark:text-amber-300',
    },
    {
      count: roads.filter((r) => r.riskLevel === 'safe').length,
      label: 'Safe',
      sub: 'Traffic flowing calmly',
      icon: ShieldCheck,
      box: 'bg-gradient-to-br from-emerald-50 to-teal-100/50 dark:from-emerald-950/60 dark:to-teal-950/30 border-emerald-200 dark:border-emerald-900',
      iconCls: 'text-emerald-800 dark:text-emerald-400',
      titleCls: 'text-emerald-950 dark:text-emerald-100',
      subCls: 'text-emerald-900 dark:text-emerald-300',
    },
  ];

  return (
    <div className="space-y-6">
      <section aria-labelledby="home-heading" className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 id="home-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Is my road safe right now?
            </h1>
            <p className="mt-1.5 text-base text-slate-700 dark:text-slate-300">
              <TooltipInfo label="Risk level" explanation={RISK_TOOLTIP_TEXT} /> across {roads.length} monitored roads. Tap any road card for details.
            </p>
          </div>
          {totalOpenAlerts > 0 && (
            <button
              type="button"
              onClick={onGoToAlerts}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-700 to-rose-700 hover:from-red-800 hover:to-rose-800 px-5 py-3 text-sm sm:text-base font-bold text-white shrink-0 shadow-md transition-all"
            >
              <OctagonAlert className="w-5 h-5" aria-hidden={true} />
              <span>Review {totalOpenAlerts} open alerts</span>
              <ChevronRight className="w-4 h-4" aria-hidden={true} />
            </button>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {summaryTiles.map(({ count, label, sub, icon: Icon, box, iconCls, titleCls, subCls }) => (
            <div key={label} className={`flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 shadow-sm ${box}`}>
              <Icon className={`w-7 h-7 shrink-0 ${iconCls}`} aria-hidden={true} />
              <div>
                <p className={`text-xl font-extrabold leading-none ${titleCls}`}>{count} {label}</p>
                <p className={`text-sm mt-1 ${subCls}`}>{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Monitored roads">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {sortedRoads.map((road) => {
            const cfg = RISK_CONFIG[road.riskLevel];
            const stats = [
              { value: road.vehiclesNow, label: 'Vehicles on road now', alert: false },
              { value: road.speedingCarsLastHour, label: `Speeding cars (1h)${!road.isCalibrated ? ' *' : ''}`, alert: false },
              { value: road.alertsOpen, label: 'Alerts open', alert: road.alertsOpen > 0 },
            ];
            return (
              <button
                key={road.id}
                type="button"
                onClick={() => onSelectRoad(road.id)}
                className={`group text-left w-full rounded-3xl bg-white dark:bg-slate-900 border-2 ${cfg.cardBorder} shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col`}
              >
                <div className={`h-2 w-full ${cfg.cardAccentBg}`} aria-hidden={true} />
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">{road.name}</h2>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{road.corridor}</p>
                    </div>
                    <StatusBadge level={road.riskLevel} size="md" />
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                    {stats.map((st) => (
                      <div key={st.label} className="rounded-xl bg-slate-50/80 dark:bg-slate-800/50 p-2.5">
                        <p className={`text-2xl sm:text-3xl font-extrabold ${st.alert ? 'text-red-700 dark:text-red-400' : ''}`}>{st.value}</p>
                        <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mt-0.5">{st.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-sm font-semibold text-blue-700 dark:text-blue-400 pt-1">
                    <span>{!road.isCalibrated ? '* Speeds marked approximate' : `Updated ${road.lastUpdated.toLowerCase()}`}</span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Open road details <ChevronRight className="w-4 h-4" aria-hidden={true} />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 text-center">
        Note: Road Guardian shows estimates based on live traffic patterns and past records. It never guarantees safety or predicts specific accidents.
      </p>
    </div>
  );
};
