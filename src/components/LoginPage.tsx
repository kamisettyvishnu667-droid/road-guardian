import React, { useState } from 'react';
import { Shield, LogIn, Sun, Moon, Lock, UserCheck, ChevronRight } from 'lucide-react';
import { AuthUser } from '../types/roadGuardian';
import { DEMO_ACCOUNTS } from '../data/mockData';

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, darkMode, onToggleDarkMode }) => {
  const [email, setEmail] = useState('operator@roadguardian.local');
  const [password, setPassword] = useState('demo');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const match = DEMO_ACCOUNTS.find((acc) => acc.email.toLowerCase() === cleanEmail && acc.password === password);
    if (!match) {
      setError('Email or password did not match. Pick a demo account below or enter password "demo".');
      return;
    }
    setError('');
    onLogin({ id: match.id, name: match.name, email: match.email, role: match.role });
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-gradient-to-br from-slate-50 via-blue-50/40 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-6">
      <div className="fixed top-4 right-4">
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-3.5 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" aria-hidden={true} /> : <Moon className="w-4 h-4 text-slate-700" aria-hidden={true} />}
          <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </div>

      <div className="w-full max-w-md mx-auto space-y-5">
        <div className="text-center">
          <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg">
            <Shield className="w-8 h-8" aria-hidden={true} />
          </span>
          <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">Road Guardian</h1>
          <p className="mt-1.5 text-base text-slate-700 dark:text-slate-300">
            Sign in to check live road safety and alerts.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur border border-slate-200/90 dark:border-slate-800 p-6 shadow-xl shadow-slate-900/5 dark:shadow-black/30 space-y-4">
          {error && (
            <div role="alert" className="rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 px-4 py-3 text-sm font-medium text-red-900 dark:text-red-200">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-sm font-bold mb-1.5">Email address</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-base text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-bold mb-1.5">Password</label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-base text-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 px-5 py-3 text-base font-bold text-white shadow-md transition-all"
          >
            <LogIn className="w-5 h-5" aria-hidden={true} />
            <span>Sign in</span>
          </button>

          <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 pt-1">
            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden={true} />
            <span>Phase 1 demo sign-in using mock accounts. Password is <code>demo</code>.</span>
          </p>
        </form>

        <section aria-label="Quick demo sign-in roles" className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 p-5 shadow-lg shadow-slate-900/5 space-y-3">
          <p className="text-sm font-bold flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden={true} />
            <span>Quick demo sign-in by role</span>
          </p>
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => onLogin({ id: acc.id, name: acc.name, email: acc.email, role: acc.role })}
                className="group w-full text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 hover:border-blue-600 dark:hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-slate-800 px-4 py-3 transition-all flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{acc.name}</span>
                    <span className="rounded-full bg-blue-100 dark:bg-blue-900/80 text-blue-900 dark:text-blue-100 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                      {acc.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{acc.roleNote}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden={true} />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
