import React from 'react';
import { Home, Route, Bell, MapPin, BarChart3, Settings, HelpCircle, Shield, SlidersHorizontal, Sun, Moon, LogOut, LucideIcon } from 'lucide-react';
import { AuthUser, NavTab } from '../types/roadGuardian';

interface LayoutProps {
  user: AuthUser;
  onLogout: () => void;
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  openAlertsCount: number;
  advancedMode: boolean;
  onToggleAdvanced: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenHelp: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'roads', label: 'Roads', icon: Route },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'black_spots', label: 'Black Spots', icon: MapPin },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Layout: React.FC<LayoutProps> = ({
  user,
  onLogout,
  currentTab,
  onSelectTab,
  openAlertsCount,
  advancedMode,
  onToggleAdvanced,
  darkMode,
  onToggleDarkMode,
  onOpenHelp,
  children,
}) => (
  <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-slate-50 to-slate-100/80 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-white focus:font-semibold">
      Skip to main content
    </a>

    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-sm no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16 gap-3">
        <button type="button" onClick={() => onSelectTab('home')} className="flex items-center gap-2.5 text-left text-slate-900 dark:text-white rounded-xl py-1 pr-2 hover:opacity-90 shrink-0">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shrink-0">
            <Shield className="w-5 h-5" aria-hidden={true} />
          </span>
          <div className="hidden sm:block whitespace-nowrap">
            <span className="block text-base font-extrabold tracking-tight leading-none">Road Guardian</span>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mt-1 capitalize">{user.role} • {user.name}</span>
          </div>
        </button>

        <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-1 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 p-1 border border-slate-200/70 dark:border-slate-700/70">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = currentTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold ${
                  active
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-100 hover:bg-white/80 dark:hover:bg-slate-700/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                <span>{label}</span>
                {id === 'alerts' && openAlertsCount > 0 && (
                  <span className={`ml-0.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold ${active ? 'bg-white text-blue-800' : 'bg-red-600 text-white'}`}>
                    {openAlertsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-sm"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" aria-hidden={true} /> : <Moon className="w-4 h-4" aria-hidden={true} />}
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={advancedMode}
            onClick={onToggleAdvanced}
            className={`whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 h-9 sm:h-10 text-xs sm:text-sm font-semibold shadow-sm ${
              advancedMode
                ? 'border-blue-700 dark:border-blue-500 bg-blue-50 dark:bg-blue-950/70 text-blue-900 dark:text-blue-200'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden={true} />
            <span className="hidden sm:inline">Advanced</span>
            <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${advancedMode ? 'bg-blue-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'}`}>
              {advancedMode ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            aria-label="Help for this screen"
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-sm"
          >
            <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden={true} />
          </button>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 h-9 sm:h-10 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-sm"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden={true} />
            <span className="hidden md:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>

    <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 xl:pb-10">
      {children}
    </main>

    <nav aria-label="Mobile navigation" className="xl:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-lg no-print">
      <div className="grid grid-cols-6 max-w-2xl mx-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = currentTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center py-2 px-1 min-h-[60px] text-[11px] font-semibold transition-colors ${
                active ? 'text-blue-700 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/50' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" aria-hidden={true} />
                {id === 'alerts' && openAlertsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold">
                    {openAlertsCount}
                  </span>
                )}
              </div>
              <span className="mt-1 truncate max-w-full">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  </div>
);
