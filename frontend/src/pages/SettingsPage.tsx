import React, { useState } from 'react';
import { Camera, CameraOff, EyeOff, Lock, RotateCcw, Wrench, Sun, Moon, User } from 'lucide-react';
import { AuthUser, CameraSlot } from '../types/roadGuardian';

interface SettingsPageProps {
  user: AuthUser;
  onLogout: () => void;
  cameras: CameraSlot[];
  advancedMode: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onReplayWalkthrough: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  onLogout,
  cameras,
  advancedMode,
  darkMode,
  onToggleDarkMode,
  onReplayWalkthrough,
}) => {
  const [showEmptyDemo, setShowEmptyDemo] = useState(false);
  const [notifyHighRisk, setNotifyHighRisk] = useState(true);
  const [notifyWatch, setNotifyWatch] = useState(false);
  const [speedBufferKmh, setSpeedBufferKmh] = useState(5);

  const visibleCameras = showEmptyDemo ? [] : cameras;
  const isAdmin = user.role === 'admin';

  const alertToggles = [
    {
      title: 'Notify immediately on High risk',
      description: 'Show a live alert when speeding or sudden braking crosses the safety threshold.',
      checked: notifyHighRisk,
      onChange: setNotifyHighRisk,
    },
    {
      title: 'Notify on Watch roads',
      description: 'Send softer alerts when traffic enters Watch status.',
      checked: notifyWatch,
      onChange: setNotifyWatch,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">Settings</h1>
        <p className="text-base text-slate-700 dark:text-slate-300 mt-1">Simple controls for your account, theme, cameras, and privacy.</p>
      </div>

      {/* Account & Theme */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="text-xl font-bold">Account &amp; display</h2>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <div className="flex items-center gap-3">
            <User className="w-6 h-6 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden={true} />
            <div>
              <p className="font-bold">{user.name}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">{user.email} • Role: <span className="capitalize font-semibold">{user.role}</span></p>
            </div>
          </div>
          <button type="button" onClick={onLogout} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">
            Switch account / Sign out
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          <div className="flex items-center gap-3">
            {darkMode ? <Moon className="w-5 h-5 text-blue-400" aria-hidden={true} /> : <Sun className="w-5 h-5 text-amber-600" aria-hidden={true} />}
            <div>
              <p className="font-bold">Theme appearance</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Currently using {darkMode ? 'Dark mode' : 'Light mode'}.</p>
            </div>
          </div>
          <button type="button" onClick={onToggleDarkMode} className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
            Switch to {darkMode ? 'Light' : 'Dark'}
          </button>
        </div>
      </section>

      {/* Connected cameras */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Connected cameras</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">Demo preview using mock cameras. Camera keys always stay on the backend server.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowEmptyDemo((p) => !p)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            {showEmptyDemo ? 'Show mock cameras' : 'Preview empty state'}
          </button>
        </div>

        {visibleCameras.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-8 text-center">
            <CameraOff className="w-10 h-10 text-slate-500 dark:text-slate-400 mx-auto mb-2.5" aria-hidden={true} />
            <p className="text-base font-bold">No cameras connected yet. Add your first camera to start.</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Once connected in a later setup step, live road status will appear automatically on Home.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {visibleCameras.map((cam) => (
              <li key={cam.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-start gap-3">
                  <Camera className="w-5 h-5 text-blue-700 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden={true} />
                  <div>
                    <p className="font-bold">{cam.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{cam.roadName} • Last frame {cam.lastFrameAgo}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200 px-3 py-1 text-xs font-bold">Online</span>
                  {!cam.isCalibrated && (
                    <span className="rounded-full bg-amber-100 dark:bg-amber-950 text-amber-950 dark:text-amber-200 px-3 py-1 text-xs font-bold">Needs calibration (speeds approximate)</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="text-xl font-bold">Alert reminders</h2>
        {alertToggles.map((item) => (
          <label key={item.title} className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4 cursor-pointer">
            <div>
              <span className="block font-bold">{item.title}</span>
              <span className="block text-sm text-slate-600 dark:text-slate-400">{item.description}</span>
            </div>
            <input type="checkbox" checked={item.checked} onChange={(e) => item.onChange(e.target.checked)} className="w-5 h-5 accent-blue-700 rounded" />
          </label>
        ))}
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="text-xl font-bold">Privacy &amp; training</h2>
        <div className="flex items-start gap-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 p-4">
          <EyeOff className="w-5 h-5 text-emerald-800 dark:text-emerald-300 mt-0.5 shrink-0" aria-hidden={true} />
          <div className="text-sm text-emerald-950 dark:text-emerald-100">
            <p className="font-bold">Faces and number plates are blurred by default</p>
            <p className="mt-0.5">Road Guardian only saves short event clips and anonymised counts to protect road users’ privacy.</p>
          </div>
        </div>
        <button type="button" onClick={onReplayWalkthrough} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-700">
          <RotateCcw className="w-4 h-4" aria-hidden={true} />
          <span>Replay 3-step welcome walkthrough</span>
        </button>
      </section>

      {advancedMode && (
        <section className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 p-5 sm:p-6 space-y-4">
          <h2 className="text-xl font-bold text-blue-950 dark:text-blue-200 flex items-center gap-2">
            <Wrench className="w-5 h-5" aria-hidden={true} />
            Advanced settings
          </h2>
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900 p-4 space-y-2">
            <label htmlFor="speed-buffer" className="block text-sm font-bold">
              Speeding alert buffer above posted limit: +{speedBufferKmh} km/h
            </label>
            <input
              id="speed-buffer"
              type="range"
              min={0}
              max={15}
              disabled={!isAdmin}
              value={speedBufferKmh}
              onChange={(e) => setSpeedBufferKmh(Number(e.target.value))}
              className="w-full max-w-sm accent-blue-700 disabled:opacity-50"
            />
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isAdmin
                ? 'Preview setting only in Phase 1. Server-side thresholds will be connected in Phase 11.'
                : 'Only Admin accounts can change threshold settings.'}
            </p>
          </div>
          <div className="flex items-start gap-3 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900 p-4 text-sm">
            <Lock className="w-5 h-5 text-blue-800 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden={true} />
            <div>
              <p className="font-bold">Camera provider credentials</p>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5">All camera API keys stay in server environment variables and are never sent to this browser app.</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
