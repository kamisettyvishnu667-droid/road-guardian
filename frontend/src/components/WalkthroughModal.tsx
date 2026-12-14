import React, { useState, useEffect } from 'react';
import { ShieldCheck, Eye, BellRing, X, ArrowRight } from 'lucide-react';

interface WalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: ShieldCheck,
    iconBg: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200',
    title: '1. Check road safety in 5 seconds',
    body: 'Every monitored road shows a clear colour, word, and icon: Safe (green), Watch (amber), or High risk (red). Risk levels are estimates based on traffic behaviour, never a certainty of an accident.',
  },
  {
    icon: Eye,
    iconBg: 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200',
    title: '2. Tap any road to see why',
    body: 'Each road page tells you what is happening right now, gives plain reasons why the risk level changed, suggests what an officer can do, and shows today’s trend.',
  },
  {
    icon: BellRing,
    iconBg: 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200',
    title: '3. Act on alerts with privacy built in',
    body: 'Acknowledge or dismiss alerts in one tap. Faces and number plates are blurred automatically so your team stays focused on road safety.',
  },
];

export const WalkthroughModal: React.FC<WalkthroughModalProps> = ({ isOpen, onClose }) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setStepIndex(0);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const step = STEPS[stepIndex];
  const Icon = step.icon;
  const isLast = stepIndex === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4" role="dialog" aria-modal="true" aria-labelledby="walkthrough-title">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-400">
            Welcome to Road Guardian • Step {stepIndex + 1} of {STEPS.length}
          </span>
          <button type="button" onClick={onClose} aria-label="Skip walkthrough" className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" aria-hidden={true} />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-start">
          <div className={`rounded-2xl p-3.5 ${step.iconBg}`}><Icon className="w-7 h-7" aria-hidden={true} /></div>
          <h2 id="walkthrough-title" className="mt-4 text-xl font-bold">{step.title}</h2>
          <p className="mt-2.5 text-base leading-relaxed text-slate-700 dark:text-slate-300">{step.body}</p>
        </div>

        <div className="mt-6 flex items-center gap-2" aria-hidden={true}>
          {STEPS.map((_, i) => (
            <span key={i} className={`h-2 rounded-full transition-all ${i === stepIndex ? 'w-7 bg-blue-700 dark:bg-blue-500' : 'w-2 bg-slate-300 dark:bg-slate-700'}`} />
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={onClose} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-2 py-2">
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button type="button" onClick={() => setStepIndex((p) => p - 1)} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800">
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? onClose() : setStepIndex((p) => p + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <span>{isLast ? 'Start monitoring' : 'Next'}</span>
              {!isLast && <ArrowRight className="w-4 h-4" aria-hidden={true} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
