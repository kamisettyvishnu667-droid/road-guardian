import React from 'react';
import { EyeOff, Camera } from 'lucide-react';
import { RiskLevel } from '../types/roadGuardian';

interface CameraScenePreviewProps {
  cameraName: string;
  roadName: string;
  riskLevel: RiskLevel;
  speedLimitKmh: number;
  isCalibrated: boolean;
  cameraOnline: boolean;
}

export const CameraScenePreview: React.FC<CameraScenePreviewProps> = ({
  cameraName,
  roadName,
  riskLevel,
  speedLimitKmh,
  isCalibrated,
  cameraOnline,
}) => {
  if (!cameraOnline) {
    return (
      <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-6 text-center">
        <Camera className="w-10 h-10 text-slate-500 dark:text-slate-400 mx-auto mb-2" aria-hidden={true} />
        <p className="font-semibold text-slate-900 dark:text-slate-100">This camera is currently offline</p>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
          We are trying to reconnect automatically. Recent road status is shown from earlier frames.
        </p>
      </div>
    );
  }

  const primarySpeed = riskLevel === 'safe' ? `${speedLimitKmh - 6} km/h` : isCalibrated ? `${speedLimitKmh + 18} km/h` : `~${speedLimitKmh + 12} km/h (approximate)`;
  const primaryFill = riskLevel === 'safe' ? '#065f46' : '#991b1b';
  const primaryStroke = riskLevel === 'safe' ? '#34d399' : '#f87171';

  return (
    <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-900 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-800 border-b border-slate-700 text-sm">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400" aria-hidden={true} />
          <span className="font-semibold">{cameraName}</span>
          <span className="text-slate-300 hidden sm:inline">• Mock preview</span>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-medium bg-slate-700 text-slate-100 px-2.5 py-1 rounded-full">
          <EyeOff className="w-3.5 h-3.5" aria-hidden={true} />
          <span>Faces &amp; plates blurred</span>
        </div>
      </div>

      <div className="relative aspect-[16/9] max-h-64 w-full bg-slate-800">
        <svg viewBox="0 0 640 320" className="w-full h-full object-cover" role="img" aria-label={`Privacy-protected simulated camera view for ${roadName}`}>
          <rect width="640" height="120" fill="#1e293b" />
          <rect y="120" width="640" height="200" fill="#334155" />
          <polygon points="150,120 490,120 620,320 20,320" fill="#475569" />
          <line x1="320" y1="125" x2="320" y2="315" stroke="#e2e8f0" strokeWidth="4" strokeDasharray="18 14" />
          <line x1="150" y1="120" x2="20" y2="320" stroke="#cbd5e1" strokeWidth="3" />
          <line x1="490" y1="120" x2="620" y2="320" stroke="#cbd5e1" strokeWidth="3" />

          <g transform="translate(205, 185)">
            <rect width="104" height="68" rx="6" fill="none" stroke={primaryStroke} strokeWidth="3" />
            <rect x="12" y="18" width="80" height="38" rx="8" fill="#cbd5e1" />
            <rect x="34" y="44" width="36" height="9" rx="2" fill="#64748b" opacity="0.85" />
            <rect y="-24" width={isCalibrated || riskLevel === 'safe' ? 104 : 170} height="22" rx="4" fill={primaryFill} />
            <text x="6" y="-9" fill="#ffffff" fontSize="12" fontWeight="bold">Car #14 • {primarySpeed}</text>
          </g>

          <g transform="translate(365, 150)">
            <rect width="76" height="52" rx="6" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <rect x="10" y="12" width="56" height="30" rx="6" fill="#94a3b8" />
            <rect x="24" y="34" width="28" height="7" rx="2" fill="#475569" opacity="0.85" />
            <rect y="-20" width="90" height="18" rx="4" fill="#065f46" />
            <text x="5" y="-7" fill="#ffffff" fontSize="11" fontWeight="bold">Car #09 • {speedLimitKmh - 8} km/h</text>
          </g>

          <g transform="translate(135, 225)">
            <rect width="52" height="58" rx="6" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
            <circle cx="26" cy="18" r="8" fill="#64748b" />
            <rect x="18" y="28" width="16" height="22" rx="4" fill="#cbd5e1" />
            <rect y="-20" width="94" height="18" rx="4" fill="#92400e" />
            <text x="5" y="-7" fill="#ffffff" fontSize="11" fontWeight="bold">Rider #21 • Helmet</text>
          </g>
        </svg>
      </div>

      <div className="px-4 py-2 bg-slate-950 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <span>{isCalibrated ? 'Camera calibrated with road markings.' : 'Camera not calibrated yet — speeds are labelled as approximate.'}</span>
        <span>No raw video or personal faces stored</span>
      </div>
    </div>
  );
};
