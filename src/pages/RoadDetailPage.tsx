import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Bell, Clock, ShieldAlert, Wrench, Eye, Move3d } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from 'recharts';
import { RoadSummary, UserRole } from '../types/roadGuardian';
import { RISK_TOOLTIP_TEXT } from '../data/mockData';
import { StatusBadge } from '../components/StatusBadge';
import { TooltipInfo } from '../components/TooltipInfo';
import { CameraScenePreview } from '../components/CameraScenePreview';
import { GoogleStyle3DMap, MapSpotPoint } from '../components/GoogleStyle3DMap';

interface RoadDetailPageProps {
  road: RoadSummary;
  userRole: UserRole;
  advancedMode: boolean;
  darkMode: boolean;
  onBack: () => void;
  onGoToAlerts: () => void;
}

const IMPACT_LABEL = {
  high: { text: 'Main reason', style: 'bg-red-100 dark:bg-red-950 text-red-900 dark:text-red-200 border-red-300 dark:border-red-800' },
  medium: { text: 'Contributing factor', style: 'bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 border-amber-300 dark:border-amber-800' },
  low: { text: 'Background factor', style: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700' },
};

export const RoadDetailPage: React.FC<RoadDetailPageProps> = ({ road, userRole, advancedMode, darkMode, onBack, onGoToAlerts }) => {
  const [completedActions, setCompletedActions] = useState<string[]>([]);
  const [sceneMode, setSceneMode] = useState<'2d' | '3d'>('2d');
  const [mapIs3D, setMapIs3D] = useState(true);
  const canAct = userRole !== 'viewer';

  const toggleAction = (id: string) =>
    canAct && setCompletedActions((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));

  const nowMetrics = [
    { value: road.vehiclesNow, label: 'Vehicles on road now', alert: false },
    { value: road.speedingCarsLastHour, label: `Speeding cars (1h)${!road.isCalibrated ? ' — approximate' : ''}`, alert: false },
    { value: `${road.helmetWearRatePercent}%`, label: 'Riders wearing helmets', alert: false },
    { value: road.alertsOpen, label: 'Alerts open', alert: road.alertsOpen > 0 },
  ];

  const approxSuffix = !road.isCalibrated ? ' (approx.)' : '';
  const advancedFields = [
    { label: 'Camera ID', value: road.advanced.cameraId },
    { label: 'Calibration', value: road.advanced.calibrationMethod },
    { label: 'Tracking model', value: road.advanced.trackingModel },
    { label: 'Median speed', value: `${road.advanced.medianSpeedKmh} km/h${approxSuffix}` },
    { label: '85th percentile speed', value: `${road.advanced.p85SpeedKmh} km/h${approxSuffix}` },
    { label: 'Detection confidence', value: `${Math.round(road.advanced.detectionConfidence * 100)}%` },
  ];

  const roadMapPoints = useMemo<MapSpotPoint[]>(
    () => [
      {
        id: road.id,
        title: road.name,
        subtitle: `${road.vehiclesNow} vehicles now • ${road.speedingCarsLastHour} speeding cars (1h)`,
        badgeText: `${road.speedingCarsLastHour} speeding cars (1h)`,
        lat: road.lat,
        lng: road.lng,
        radiusMetres: 90,
        severity: road.riskLevel === 'high_risk' ? 'high' : road.riskLevel === 'watch' ? 'watch' : 'safe',
      },
    ],
    [road]
  );

  return (
    <div className="space-y-6">
      <div>
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm">
          <ArrowLeft className="w-4 h-4" aria-hidden={true} />
          <span>Back to roads</span>
        </button>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{road.name}</h1>
            <p className="text-base text-slate-700 dark:text-slate-300 mt-1">{road.corridor} • Posted speed limit {road.speedLimitKmh} km/h</p>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-1.5">
            <StatusBadge level={road.riskLevel} size="lg" />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              <TooltipInfo label="Risk level" explanation={RISK_TOOLTIP_TEXT} />
            </span>
          </div>
        </div>
      </div>

      {/* 1. What is happening now */}
      <section aria-labelledby="section-now" className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="section-now" className="text-xl font-bold">1. What is happening now</h2>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setSceneMode('2d')}
                aria-pressed={sceneMode === '2d'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${sceneMode === '2d' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm' : 'text-slate-700 dark:text-slate-300'}`}
              >
                <Eye className="w-3.5 h-3.5" aria-hidden={true} />
                2D Camera
              </button>
              <button
                type="button"
                onClick={() => setSceneMode('3d')}
                aria-pressed={sceneMode === '3d'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${sceneMode === '3d' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm' : 'text-slate-700 dark:text-slate-300'}`}
              >
                <Move3d className="w-3.5 h-3.5" aria-hidden={true} />
                3D Map View
              </button>
            </div>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
              Updated {road.lastUpdated.toLowerCase()}
            </span>
          </div>
        </div>

        <p className="text-base text-slate-800 dark:text-slate-200 leading-relaxed">{road.nowSummary}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {nowMetrics.map((m) => (
            <div key={m.label} className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4">
              <p className={`text-2xl font-extrabold ${m.alert ? 'text-red-700 dark:text-red-400' : ''}`}>{m.value}</p>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">{m.label}</p>
            </div>
          ))}
        </div>

        {sceneMode === '2d' ? (
          <CameraScenePreview
            cameraName={road.cameraName}
            roadName={road.name}
            riskLevel={road.riskLevel}
            speedLimitKmh={road.speedLimitKmh}
            isCalibrated={road.isCalibrated}
            cameraOnline={road.cameraOnline}
          />
        ) : (
          <GoogleStyle3DMap
            points={roadMapPoints}
            selectedId={road.id}
            is3D={mapIs3D}
            onToggle3D={() => setMapIs3D((p) => !p)}
            darkMode={darkMode}
            heightClass="h-[320px] sm:h-[380px]"
          />
        )}

        {advancedMode && (
          <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/50 p-4 text-sm">
            <p className="font-bold text-blue-950 dark:text-blue-200 flex items-center gap-2 mb-2">
              <Wrench className="w-4 h-4" aria-hidden={true} />
              Advanced camera &amp; speed details
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {advancedFields.map((f) => (
                <div key={f.label}>
                  <dt className="text-slate-600 dark:text-slate-400">{f.label}</dt>
                  <dd className="font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </section>

      {/* 2. Why the risk level is what it is */}
      <section aria-labelledby="section-why" className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 id="section-why" className="text-xl font-bold">2. Why the risk level is what it is</h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300">These plain-language factors explain the current estimate for this road:</p>
        <ul className="space-y-3">
          {road.reasons.slice(0, 5).map((reason) => {
            const tag = IMPACT_LABEL[reason.impact];
            return (
              <li key={reason.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-4 py-3.5">
                <span className="text-base font-medium">{reason.text}</span>
                <span className={`self-start sm:self-center shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${tag.style}`}>{tag.text}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 3. What to do */}
      <section aria-labelledby="section-actions" className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="section-actions" className="text-xl font-bold">3. What to do</h2>
          {road.alertsOpen > 0 && (
            <button type="button" onClick={onGoToAlerts} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
              <Bell className="w-4 h-4" aria-hidden={true} />
              <span>View open alerts ({road.alertsOpen})</span>
            </button>
          )}
        </div>

        {!canAct && (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Signed in as Viewer (read-only). Operators or Admins can mark suggested actions done.
          </p>
        )}

        <div className="space-y-3">
          {road.suggestedActions.map((action) => {
            const done = completedActions.includes(action.id);
            return (
              <div key={action.id} className={`rounded-2xl border p-4 transition-colors ${done ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {action.priority === 'urgent' && !done && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-950 text-red-900 dark:text-red-200 px-2.5 py-0.5 text-xs font-bold">
                          <ShieldAlert className="w-3.5 h-3.5" aria-hidden={true} />
                          Priority action
                        </span>
                      )}
                      <h3 className={`text-base font-bold ${done ? 'line-through text-slate-600 dark:text-slate-400' : ''}`}>{action.title}</h3>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{action.detail}</p>
                  </div>

                  {canAct && (
                    <button
                      type="button"
                      onClick={() => toggleAction(action.id)}
                      className={`shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors ${
                        done ? 'bg-emerald-700 text-white border-emerald-700 hover:bg-emerald-800' : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden={true} />
                      <span>{done ? 'Marked done' : 'Mark done'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. History */}
      <section aria-labelledby="section-history" className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 id="section-history" className="text-xl font-bold">4. History</h2>
          <p className="text-base text-slate-700 dark:text-slate-300 mt-1">{road.historySummarySentence}</p>
        </div>

        <div className="h-64 w-full" aria-label="Hourly speeding cars chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={road.hourlyHistory} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#334155' : '#e2e8f0'} />
              <XAxis dataKey="hour" stroke={darkMode ? '#94a3b8' : '#475569'} tick={{ fontSize: 13 }} />
              <YAxis stroke={darkMode ? '#94a3b8' : '#475569'} tick={{ fontSize: 13 }} />
              <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '10px', color: '#ffffff' }} />
              <Area type="monotone" dataKey="speedingCars" name="Speeding cars" stroke="#ef4444" fill={darkMode ? '#7f1d1d' : '#fecaca'} strokeWidth={2.5} />
              <Area type="monotone" dataKey="vehicles" name="Total vehicles" stroke="#3b82f6" fill={darkMode ? '#1e3a8a' : '#dbeafe'} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div>
          <h3 className="text-base font-bold mb-3">Recent events on this road</h3>
          <ul className="space-y-2.5">
            {road.recentEvents.map((ev) => (
              <li key={ev.id} className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-4 py-3 text-sm sm:text-base">
                <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400 mt-1 shrink-0" aria-hidden={true} />
                <div className="flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="font-medium">{ev.summary}</span>
                  <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 shrink-0">{ev.timeAgo}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
