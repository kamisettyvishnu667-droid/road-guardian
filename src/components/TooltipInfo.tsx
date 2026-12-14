import React, { useState, useRef, useEffect } from 'react';
import { Info } from 'lucide-react';

interface TooltipInfoProps {
  label: string;
  explanation: string;
}

export const TooltipInfo: React.FC<TooltipInfoProps> = ({ label, explanation }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onOutside);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onOutside);
    };
  }, [open]);

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center gap-1.5"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span>{label}</span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={`What does ${label} mean?`}
        aria-expanded={open}
        className="inline-flex items-center justify-center w-6 h-6 rounded-full text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
      >
        <Info className="w-4 h-4" aria-hidden={true} />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 top-full mt-2 z-40 w-72 sm:w-80 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-sm font-normal leading-relaxed p-3 shadow-xl border border-slate-700"
        >
          {explanation}
        </span>
      )}
    </span>
  );
};
