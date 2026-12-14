import React, { useMemo, useState } from 'react';
import { MapPin, Wrench, Map as MapIcon, Move3d } from 'lucide-react';
import { BlackSpot } from '../types/roadGuardian';
import { GoogleStyle3DMap, MapSpotPoint } from '../components/GoogleStyle3DMap';

interface BlackSpotsPageProps {
  blackSpots: BlackSpot[];
  advancedMode: boolean;
  darkMode: boolean;
}

export const BlackSpotsPage: React.FC<BlackSpotsPageProps> = ({ blackSpots, advancedMode, darkMode }) => {
  const [selectedId, setSelectedId] = useState<string>(blackSpots[0]?.id ?? '');
  const [is3D, setIs3D] = useState<boolean>(true);

  const selectedSpot = blackSpots.find((b) => b.id === selectedId) ?? blackSpots[0];

  const mapPoints = useMemo<MapSpotPoint[]>(
    () =>
      blackSpots.map((spot) => ({
        id: spot.id,
        title: spot.name,
        subtitle: spot.plainSummary,
        badgeText: `${spot.accidentsInThreeYears} accidents • ${spot.name}`,
        lat: spot.lat,
        lng: spot.lng,
        radiusMetres: spot.radiusMetres,
        severity: spot.accidentsInThreeYears >= 10 ? 'high' : 'watch',
      })),
    [blackSpots]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Black Spots</h1>
          <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
            Areas where past accidents clustered within about 100 metres. Tap any area on the 3D map or list to fly there.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-white dark:bg-slate-900 self-start shadow-sm">
          <button
            type="button"
            onClick={() => setIs3D(false)}
            aria-pressed={!is3D}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold transition-colors ${
              !is3D ? 'bg-blue-700 text-white shadow-sm' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <MapIcon className="w-4 h-4" aria-hidden={true} />
            <span>2D Map</span>
          </button>
          <button
            type="button"
            onClick={() => setIs3D(true)}
            aria-pressed={is3D}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold transition-colors ${
              is3D ? 'bg-blue-700 text-white shadow-sm' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Move3d className="w-4 h-4" aria-hidden={true} />
            <span>3D View</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7">
          <GoogleStyle3DMap
            points={mapPoints}
            selectedId={selectedSpot?.id ?? ''}
            onSelectPoint={setSelectedId}
            is3D={is3D}
            onToggle3D={() => setIs3D((prev) => !prev)}
            darkMode={darkMode}
            heightClass="h-[380px] sm:h-[480px]"
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="space-y-2.5" role="list" aria-label="Black spot areas">
            {blackSpots.map((spot) => {
              const selected = spot.id === selectedSpot?.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedId(spot.id)}
                  className={`w-full text-left rounded-2xl border p-4 text-slate-900 dark:text-slate-100 ${
                    selected
                      ? 'bg-blue-50/80 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 shadow-md'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <MapPin className={`w-5 h-5 mt-0.5 shrink-0 ${spot.accidentsInThreeYears >= 10 ? 'text-red-700 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'}`} aria-hidden={true} />
                    <div>
                      <h2 className="text-base font-bold">{spot.name}</h2>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{spot.plainSummary}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{spot.severitySummary}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedSpot && (
            <section aria-labelledby="selected-spot-title" className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3 text-slate-900 dark:text-slate-100">
              <h2 id="selected-spot-title" className="text-lg font-bold text-slate-900 dark:text-white">{selectedSpot.name}</h2>
              <p className="text-sm font-semibold text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 rounded-xl px-3.5 py-2.5">
                {selectedSpot.plainSummary} ({selectedSpot.severitySummary})
              </p>

              <div>
                <h3 className="text-sm font-bold">Main reasons reported here</h3>
                <ul className="mt-1.5 space-y-1 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {selectedSpot.topCauses.map((cause, i) => <li key={i}>{cause}</li>)}
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-bold">Suggested road fix</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{selectedSpot.recommendedFix}</p>
              </div>

              {advancedMode && (
                <div className="rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 p-3 text-xs space-y-1">
                  <p className="font-bold text-blue-950 dark:text-blue-200 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" aria-hidden={true} />
                    Advanced hotspot statistics
                  </p>
                  <p>Getis-Ord Gi*: {selectedSpot.advanced.giStarZScore}</p>
                  <p>{selectedSpot.advanced.empiricalBayesIndex}</p>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
