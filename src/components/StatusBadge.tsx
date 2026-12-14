import React from 'react';
import { ShieldCheck, AlertTriangle, OctagonAlert, LucideIcon } from 'lucide-react';
import { RiskLevel } from '../types/roadGuardian';

export const RISK_CONFIG: Record<
  RiskLevel,
  {
    label: string;
    shortDescription: string;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
    cardBorder: string;
    cardAccentBg: string;
    icon: LucideIcon;
  }
> = {
  safe: {
    label: 'Safe',
    shortDescription: 'Traffic is flowing calmly within safe limits.',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/80',
    badgeText: 'text-emerald-900 dark:text-emerald-200',
    badgeBorder: 'border-emerald-400 dark:border-emerald-700',
    cardBorder: 'border-emerald-300 dark:border-emerald-800 hover:border-emerald-500 dark:hover:border-emerald-500',
    cardAccentBg: 'bg-emerald-600',
    icon: ShieldCheck,
  },
  watch: {
    label: 'Watch',
    shortDescription: 'Some unsafe driving seen. Keep an eye on this road.',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/80',
    badgeText: 'text-amber-950 dark:text-amber-200',
    badgeBorder: 'border-amber-400 dark:border-amber-700',
    cardBorder: 'border-amber-300 dark:border-amber-800 hover:border-amber-500 dark:hover:border-amber-500',
    cardAccentBg: 'bg-amber-500',
    icon: AlertTriangle,
  },
  high_risk: {
    label: 'High risk',
    shortDescription: 'Several warning signs right now. Operator attention advised.',
    badgeBg: 'bg-red-100 dark:bg-red-950/80',
    badgeText: 'text-red-900 dark:text-red-200',
    badgeBorder: 'border-red-400 dark:border-red-700',
    cardBorder: 'border-red-300 dark:border-red-800 hover:border-red-500 dark:hover:border-red-500',
    cardAccentBg: 'bg-red-600',
    icon: OctagonAlert,
  },
};

const SIZE_MAP = {
  sm: { badge: 'px-2.5 py-1 text-sm gap-1.5', icon: 'w-4 h-4' },
  md: { badge: 'px-3.5 py-1.5 text-base gap-2', icon: 'w-5 h-5' },
  lg: { badge: 'px-4 py-2 text-lg gap-2.5', icon: 'w-6 h-6' },
};

interface StatusBadgeProps {
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ level, size = 'md' }) => {
  const { label, badgeBg, badgeText, badgeBorder, icon: Icon } = RISK_CONFIG[level];
  const s = SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center font-bold rounded-full border ${badgeBg} ${badgeText} ${badgeBorder} ${s.badge}`}>
      <Icon className={`${s.icon} shrink-0`} aria-hidden={true} />
      <span>{label}</span>
    </span>
  );
};
