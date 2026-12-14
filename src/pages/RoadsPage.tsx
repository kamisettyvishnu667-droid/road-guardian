import React, { useState } from 'react';
import { Search, ChevronRight, CameraOff } from 'lucide-react';
import { RiskLevel, RoadSummary } from '../types/roadGuardian';
import { StatusBadge } from '../components/StatusBadge';

interface RoadsPageProps {
  roads: RoadSummary[];
  onSelectRoad: (roadId: string) => void;
}

type FilterOption = 'all' | RiskLevel;

const FILTERS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'high_risk', label: 'High risk' },
  { id: 'watch', label: 'Watch' },
  { id: 'safe', label: 'Safe' },
];

export const RoadsPage: React.FC<RoadsPageProps> = ({ roads, onSelectRoad }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');

  const q = search.trim().toLowerCase();
  const filtered = roads.filter(
    (r) => (filter === 'all' || r.riskLevel === filter) && (!q || r.name.toLowerCase().includes(q) || r.corridor.toLowerCase().includes(q))
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">Monitored roads</h1>
        <p className="text-base text-slate-700 dark:text-slate-300 mt-1">Find any road and tap to open its live status, reasons, and suggested actions.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="w-5 h-5 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden={true} />
          <label htmlFor="road-search" className="sr-only">Search roads by name or area</label>
          <input
            id="road-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search road name or area..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-11 pr-4 py-2.5 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter roads by risk level">
          {FILTERS.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              aria-pressed={filter === btn.id}
              className={`rounded-xl px-4 py-2 text-sm font-semibold border transition-colors ${
                filter === btn.id
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center">
          <CameraOff className="w-10 h-10 text-slate-500 dark:text-slate-400 mx-auto mb-3" aria-hidden={true} />
          <h2 className="text-lg font-bold">No roads match your search</h2>
          <p className="text-base text-slate-700 dark:text-slate-300 mt-1">Try clearing the search box or switching the filter back to "All".</p>
          <button
            type="button"
            onClick={() => { setSearch(''); setFilter('all'); }}
            className="mt-4 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Show all roads
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((road) => (
            <button
              key={road.id}
              type="button"
              onClick={() => onSelectRoad(road.id)}
              className="w-full text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-400 p-5 shadow-sm hover:shadow transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge level={road.riskLevel} size="sm" />
                  <h2 className="text-lg font-bold">{road.name}</h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">{road.corridor} • Limit {road.speedLimitKmh} km/h</p>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                {[
                  { value: road.vehiclesNow, label: 'Vehicles now', alert: false },
                  { value: road.speedingCarsLastHour, label: `Speeding (1h)${!road.isCalibrated ? '*' : ''}`, alert: false },
                  { value: road.alertsOpen, label: 'Alerts open', alert: road.alertsOpen > 0 },
                ].map((stat) => (
                  <div key={stat.label} className="text-center">
                    <p className={`text-xl font-extrabold ${stat.alert ? 'text-red-700 dark:text-red-400' : ''}`}>{stat.value}</p>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{stat.label}</p>
                  </div>
                ))}
                <ChevronRight className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden={true} />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
