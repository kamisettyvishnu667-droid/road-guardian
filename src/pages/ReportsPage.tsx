import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { RiskLevel, RoadSummary } from '../types/roadGuardian';
import { WEEKLY_COMPLIANCE_TREND, WEEKLY_SPEEDING_BY_ROAD } from '../data/mockData';

interface ReportsPageProps {
  roads: RoadSummary[];
  darkMode: boolean;
}

const RISK_LABEL: Record<RiskLevel, string> = { high_risk: 'High risk', watch: 'Watch', safe: 'Safe' };
const TOOLTIP_STYLE = { backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '10px', color: '#ffffff' };

export const ReportsPage: React.FC<ReportsPageProps> = ({ roads, darkMode }) => {
  const [downloadNote, setDownloadNote] = useState('');
  const axisColor = darkMode ? '#94a3b8' : '#475569';
  const gridColor = darkMode ? '#334155' : '#e2e8f0';

  const handleDownloadCsv = () => {
    const header = ['Road Name', 'Risk Level', 'Speed Limit (km/h)', 'Vehicles Now', 'Speeding Cars (Last Hour)', 'Open Alerts', 'Speed Calibration'];
    const rows = roads.map((r) => [
      `"${r.name.replace(/"/g, '""')}"`,
      RISK_LABEL[r.riskLevel],
      r.speedLimitKmh,
      r.vehiclesNow,
      r.speedingCarsLastHour,
      r.alertsOpen,
      r.isCalibrated ? 'Calibrated' : 'Approximate (uncalibrated)',
    ]);

    const blob = new Blob([[header.join(','), ...rows.map((row) => row.join(','))].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'road-guardian-summary.csv';
    link.click();
    URL.revokeObjectURL(url);
    setDownloadNote('CSV report downloaded (mock data snapshot).');
  };

  const handlePrintPdf = () => {
    setDownloadNote('Opening print dialog so you can save as PDF.');
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Reports</h1>
          <p className="text-base text-slate-700 dark:text-slate-300 mt-1">Weekly traffic safety overview in plain language, ready to share.</p>
        </div>

        <div className="flex flex-wrap gap-2.5 no-print">
          <button type="button" onClick={handleDownloadCsv} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">
            <Download className="w-4 h-4" aria-hidden={true} />
            <span>Download CSV</span>
          </button>
          <button type="button" onClick={handlePrintPdf} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
            <Printer className="w-4 h-4" aria-hidden={true} />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {downloadNote && (
        <div role="status" className="rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 px-4 py-2.5 text-sm font-medium text-blue-950 dark:text-blue-200 no-print">
          {downloadNote}
        </div>
      )}

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold">Speeding cars this week by road</h2>
          <p className="text-base text-slate-700 dark:text-slate-300 mt-1">Central Avenue had nearly twice as many speeding cars this week as any other monitored road, mostly around school dismissal hours.</p>
        </div>
        <div className="h-72 w-full" aria-label="Bar chart of speeding cars this week by road">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={WEEKLY_SPEEDING_BY_ROAD} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="road" stroke={axisColor} tick={{ fontSize: 12 }} />
              <YAxis stroke={axisColor} tick={{ fontSize: 12 }} />
              <RechartsTooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="speedingCars" name="Speeding cars (7 days)" fill="#dc2626" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-xl font-bold">Helmet and seatbelt use this week</h2>
          <p className="text-base text-slate-700 dark:text-slate-300 mt-1">Seatbelt use stayed steady around 91%, while helmet wear dipped slightly on Friday afternoon.</p>
        </div>
        <div className="h-72 w-full" aria-label="Line chart of helmet and seatbelt compliance this week">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={WEEKLY_COMPLIANCE_TREND} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="day" stroke={axisColor} tick={{ fontSize: 12 }} />
              <YAxis domain={[60, 100]} stroke={axisColor} tick={{ fontSize: 12 }} unit="%" />
              <RechartsTooltip contentStyle={TOOLTIP_STYLE} />
              <Legend />
              <Line type="monotone" dataKey="seatbeltsPercent" name="Drivers with seatbelts (%)" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="helmetsPercent" name="Riders with helmets (%)" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-3">
        <h2 className="text-xl font-bold">Current snapshot across all roads</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm sm:text-base">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                {['Road', 'Risk level', 'Vehicles now', 'Speeding cars (1h)', 'Open alerts'].map((h) => (
                  <th key={h} className="py-2.5 pr-4 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {roads.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-4 font-semibold">{r.name}</td>
                  <td className="py-3 pr-4">{RISK_LABEL[r.riskLevel]}</td>
                  <td className="py-3 pr-4">{r.vehiclesNow}</td>
                  <td className="py-3 pr-4">{r.speedingCarsLastHour}{!r.isCalibrated ? ' (approx.)' : ''}</td>
                  <td className="py-3">{r.alertsOpen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
