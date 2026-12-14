import React, { useEffect } from 'react';
import { X, HelpCircle } from 'lucide-react';
import { NavTab } from '../types/roadGuardian';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: NavTab;
  isRoadDetail: boolean;
  onReplayWalkthrough: () => void;
}

const HELP_BY_SCREEN: Record<NavTab | 'road_detail', { title: string; summary: string; points: string[] }> = {
  home: {
    title: 'Home screen help',
    summary: 'This screen answers one question: "Is my road safe right now?"',
    points: [
      'Green (Safe), Amber (Watch), and Red (High risk) show the estimated state of each road at a glance.',
      'Each card shows up to three numbers: vehicles on the road now, speeding cars in the last hour, and open alerts.',
      'Tap any road card to see why the risk level is what it is and what you can do next.',
      'Risk levels are estimates to guide attention — never a guarantee of safety or a certainty of an accident.',
    ],
  },
  road_detail: {
    title: 'Road page help',
    summary: 'Everything on this road is grouped into four simple parts in order.',
    points: [
      '1. What is happening now: current vehicles, speeding cars, and a 2D/3D camera view.',
      '2. Why the risk level is what it is: plain-language reasons such as speeding cars or sudden braking.',
      '3. What to do: practical next steps for a traffic officer or operator.',
      '4. History: how speeding cars and risk levels changed earlier today.',
    ],
  },
  roads: {
    title: 'Roads screen help',
    summary: 'Search and filter every monitored road in one place.',
    points: [
      'Use the filter buttons (All, High risk, Watch, Safe) to focus on roads that need attention first.',
      'Tap any road card to open its full detail page.',
    ],
  },
  alerts: {
    title: 'Alerts screen help',
    summary: 'Alerts highlight sudden changes that may need a person to check.',
    points: [
      'Tap "Acknowledge" to show your team you have seen the alert and are handling it.',
      'Tap "Dismiss" if the alert was a brief harmless event or false alarm.',
      'Faces and number plates in alert previews are blurred automatically to protect privacy.',
    ],
  },
  black_spots: {
    title: 'Black Spots help',
    summary: 'Black spots are places where multiple past accidents clustered within about 100 metres.',
    points: [
      'Switch between "2D Map" and "3D View" to inspect the accident area from above or rotate the 3D street scene.',
      'Tap any spot in the list to focus it and read a plain summary of what happened there.',
      'Turn on the "Advanced" toggle at the top if you want to see statistical hotspot numbers.',
    ],
  },
  reports: {
    title: 'Reports help',
    summary: 'Clear weekly summaries you can share with your team or town council.',
    points: [
      'Every chart has a one-sentence explanation underneath it.',
      'Use "Download CSV" for spreadsheets or "Download PDF" for a clean printable summary.',
    ],
  },
  settings: {
    title: 'Settings help',
    summary: 'Manage cameras, alert reminders, and privacy defaults.',
    points: [
      'Faces and number plates are blurred by default across all cameras.',
      'Turn on "Advanced" at the top of the screen if you need camera calibration or technical thresholds.',
      'Camera keys and stream passwords stay safely on the server and are never shown in the browser.',
    ],
  },
};

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, currentTab, isRoadDetail, onReplayWalkthrough }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const content = HELP_BY_SCREEN[isRoadDetail ? 'road_detail' : currentTab];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4" role="dialog" aria-modal="true" aria-labelledby="help-modal-title" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-6 h-6 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden={true} />
            <h2 id="help-modal-title" className="text-xl font-bold">{content.title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close help" className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" aria-hidden={true} />
          </button>
        </div>

        <p className="mt-3 text-base font-medium text-slate-800 dark:text-slate-200">{content.summary}</p>
        <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 list-disc pl-5">
          {content.points.map((pt, i) => <li key={i}>{pt}</li>)}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => { onClose(); onReplayWalkthrough(); }}
            className="text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline underline-offset-4"
          >
            Show 3-step welcome walkthrough
          </button>
          <button type="button" onClick={onClose} className="rounded-xl bg-slate-900 dark:bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:hover:bg-blue-800">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
