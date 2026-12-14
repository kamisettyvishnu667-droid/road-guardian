import React, { useEffect, useRef } from 'react';
import { Map as MapLibreMap, Marker, StyleSpecification, setWorkerUrl } from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { Compass, Minus, Plus, RotateCw } from 'lucide-react';

setWorkerUrl(maplibreWorkerUrl);

export interface MapSpotPoint {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  lat: number;
  lng: number;
  radiusMetres: number;
  severity: 'high' | 'watch' | 'safe';
}

interface GoogleStyle3DMapProps {
  points: MapSpotPoint[];
  selectedId: string;
  onSelectPoint?: (id: string) => void;
  is3D: boolean;
  onToggle3D: () => void;
  darkMode: boolean;
  heightClass?: string;
}

const SEVERITY_HEX: Record<MapSpotPoint['severity'], string> = {
  high: '#ef4444',
  watch: '#f59e0b',
  safe: '#10b981',
};

function createCirclePolygon(lng: number, lat: number, radiusMetres: number, steps = 44): number[][] {
  const coords: number[][] = [];
  const dLat = radiusMetres / 111320;
  const dLng = radiusMetres / (111320 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    coords.push([lng + Math.cos(a) * dLng, lat + Math.sin(a) * dLat]);
  }
  return coords;
}

/**
 * Generates a realistic Google-Maps-style 3D city vector layout (streets, parks, river, and 3D buildings)
 * around the monitored coordinates so 3D view renders instantaneously with zero external tile dependency.
 */
function buildGoogleStyle3DCity(dark: boolean, points: MapSpotPoint[]): StyleSpecification {
  const water: GeoJSON.Feature<GeoJSON.Polygon>[] = [
    {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-0.145, 51.5032], [-0.085, 51.5024], [-0.085, 51.5047], [-0.111, 51.5053], [-0.145, 51.5048], [-0.145, 51.5032],
        ]],
      },
    },
  ];

  const parks: GeoJSON.Feature<GeoJSON.Polygon>[] = [
    { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[-0.129, 51.5112], [-0.124, 51.5112], [-0.124, 51.5136], [-0.129, 51.5136], [-0.129, 51.5112]]] } },
    { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[-0.1195, 51.5152], [-0.1145, 51.5152], [-0.1145, 51.5172], [-0.1195, 51.5172], [-0.1195, 51.5152]]] } },
    { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[-0.104, 51.5065], [-0.097, 51.5065], [-0.097, 51.5082], [-0.104, 51.5082], [-0.104, 51.5065]]] } },
  ];

  const arterials: GeoJSON.Feature<GeoJSON.LineString>[] = [
    { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[-0.135, 51.5145], [-0.1165, 51.5145], [-0.1045, 51.5162], [-0.090, 51.5162]] } },
    { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[-0.135, 51.5092], [-0.1165, 51.5098], [-0.103, 51.5096], [-0.0985, 51.5092], [-0.091, 51.5072]] } },
    { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[-0.1165, 51.520], [-0.1165, 51.5145], [-0.1165, 51.5098], [-0.1112, 51.5048], [-0.1112, 51.499]] } },
    { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[-0.0985, 51.520], [-0.0985, 51.5092], [-0.0985, 51.501]] } },
    { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[-0.1255, 51.519], [-0.1255, 51.5122], [-0.1255, 51.505]] } },
  ];

  const streets: GeoJSON.Feature<GeoJSON.LineString>[] = [];
  for (let lat = 51.5005; lat <= 51.5195; lat += 0.0024) {
    if (lat > 51.5028 && lat < 51.5055) continue;
    streets.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[-0.136, lat], [-0.090, lat]] } });
  }
  for (let lng = -0.133; lng <= -0.092; lng += 0.0038) {
    streets.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[lng, 51.500], [lng, 51.520]] } });
  }

  // Deterministic 3D city blocks placed cleanly inside grid parcels
  const buildings: GeoJSON.Feature<GeoJSON.Polygon>[] = [];
  const blockLatStep = 0.0024;
  const blockLngStep = 0.0038;
  let bIdx = 0;

  for (let row = 0; row < 8; row++) {
    const baseLat = 51.5008 + row * blockLatStep;
    if (baseLat > 51.502 && baseLat < 51.506) continue; // Keep clear of River Thames
    for (let col = 0; col < 10; col++) {
      const baseLng = -0.1325 + col * blockLngStep;
      // Place 2 varied 3D buildings per city block
      for (let sub = 0; sub < 2; sub++) {
        bIdx++;
        const x0 = baseLng + 0.00045 + sub * 0.00155;
        const y0 = baseLat + 0.0004 + ((bIdx % 2) * 0.00035);
        const bw = 0.00115;
        const bh = 0.00095;
        const cx = x0 + bw / 2;
        const cy = y0 + bh / 2;
        // Keep a breathing margin right on top of spot pin centers
        const nearSpot = points.some((p) => Math.hypot((p.lng - cx) * 70000, (p.lat - cy) * 111000) < 42);
        if (nearSpot) continue;

        const height = 14 + ((bIdx * 11 + row * 7 + col * 5) % 42);
        buildings.push({
          type: 'Feature',
          properties: { height },
          geometry: { type: 'Polygon', coordinates: [[[x0, y0], [x0 + bw, y0], [x0 + bw, y0 + bh], [x0, y0 + bh], [x0, y0]]] },
        });
      }
    }
  }

  const zones: GeoJSON.Feature<GeoJSON.Polygon>[] = points.map((pt) => ({
    type: 'Feature',
    properties: { id: pt.id, color: SEVERITY_HEX[pt.severity] },
    geometry: { type: 'Polygon', coordinates: [createCirclePolygon(pt.lng, pt.lat, pt.radiusMetres)] },
  }));

  return {
    version: 8,
    light: {
      anchor: 'viewport',
      color: '#ffffff',
      intensity: dark ? 0.35 : 0.5,
      position: [1.5, 190, 50],
    },
    sources: {
      water: { type: 'geojson', data: { type: 'FeatureCollection', features: water } },
      parks: { type: 'geojson', data: { type: 'FeatureCollection', features: parks } },
      streets: { type: 'geojson', data: { type: 'FeatureCollection', features: streets } },
      arterials: { type: 'geojson', data: { type: 'FeatureCollection', features: arterials } },
      buildings: { type: 'geojson', data: { type: 'FeatureCollection', features: buildings } },
      zones: { type: 'geojson', data: { type: 'FeatureCollection', features: zones } },
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': dark ? '#131c2e' : '#edeff2' } },
      { id: 'parks-fill', type: 'fill', source: 'parks', paint: { 'fill-color': dark ? '#163029' : '#c8ebd2' } },
      { id: 'water-fill', type: 'fill', source: 'water', paint: { 'fill-color': dark ? '#0b1930' : '#a8d5fb' } },
      { id: 'streets-casing', type: 'line', source: 'streets', paint: { 'line-color': dark ? '#1f2937' : '#d5dbe3', 'line-width': 8 } },
      { id: 'streets-fill', type: 'line', source: 'streets', paint: { 'line-color': dark ? '#2b384e' : '#ffffff', 'line-width': 6 } },
      { id: 'arterials-casing', type: 'line', source: 'arterials', paint: { 'line-color': dark ? '#475569' : '#e2b23b', 'line-width': 13 } },
      { id: 'arterials-fill', type: 'line', source: 'arterials', paint: { 'line-color': dark ? '#3b4a62' : '#ffe17d', 'line-width': 9 } },
      {
        id: 'arterials-centerline',
        type: 'line',
        source: 'arterials',
        paint: { 'line-color': dark ? '#94a3b8' : '#ffffff', 'line-width': 1.5, 'line-dasharray': [3, 3] },
      },
      {
        id: 'buildings-3d',
        type: 'fill-extrusion',
        source: 'buildings',
        paint: {
          'fill-extrusion-color': dark ? '#293952' : '#d6dce6',
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-base': 0,
          'fill-extrusion-opacity': 0.92,
        },
      },
      {
        id: 'rg-zones-extrude',
        type: 'fill-extrusion',
        source: 'zones',
        paint: {
          'fill-extrusion-color': ['get', 'color'],
          'fill-extrusion-height': 5,
          'fill-extrusion-opacity': 0.3,
        },
      },
      {
        id: 'rg-zones-ring',
        type: 'line',
        source: 'zones',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 3.5,
          'line-opacity': 0.95,
        },
      },
    ],
  };
}

export const GoogleStyle3DMap: React.FC<GoogleStyle3DMapProps> = ({
  points,
  selectedId,
  onSelectPoint,
  is3D,
  onToggle3D,
  darkMode,
  heightClass = 'h-[380px] sm:h-[480px]',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Record<string, { marker: Marker; el: HTMLButtonElement }>>({});

  const selectedPoint = points.find((p) => p.id === selectedId) ?? points[0];

  useEffect(() => {
    if (!containerRef.current) return;

    const initial = selectedPoint ?? { lng: -0.112, lat: 51.51 };
    const map = new MapLibreMap({
      container: containerRef.current,
      style: buildGoogleStyle3DCity(darkMode, points),
      center: [initial.lng, initial.lat],
      zoom: 16.0,
      pitch: is3D ? 58 : 0,
      bearing: is3D ? -24 : 0,
      attributionControl: false,
    });

    points.forEach((pt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `${pt.title}: ${pt.badgeText}`);
      btn.className = 'group flex flex-col items-center cursor-pointer focus:outline-none';
      const color = SEVERITY_HEX[pt.severity];
      btn.innerHTML = `
        <span style="background:${color}" class="px-2.5 py-1 rounded-full text-white text-[11px] font-bold shadow-lg border-2 border-white whitespace-nowrap transition-transform group-hover:scale-105">
          ${pt.badgeText}
        </span>
        <span style="background:${color}" class="w-3.5 h-3.5 rounded-full border-2 border-white shadow-md -mt-1"></span>
      `;
      btn.addEventListener('click', () => onSelectPoint?.(pt.id));

      const marker = new Marker({ element: btn, anchor: 'bottom' }).setLngLat([pt.lng, pt.lat]).addTo(map);
      markersRef.current[pt.id] = { marker, el: btn };
    });

    mapRef.current = map;

    return () => {
      Object.values(markersRef.current).forEach(({ marker }) => marker.remove());
      markersRef.current = {};
      map.remove();
      mapRef.current = null;
    };
    // Rebuild cleanly when theme or spot coordinates change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [darkMode, points]);

  useEffect(() => {
    mapRef.current?.easeTo({ pitch: is3D ? 58 : 0, bearing: is3D ? -24 : 0, duration: 600 });
  }, [is3D]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPoint) return;

    Object.entries(markersRef.current).forEach(([id, { el }]) => {
      el.style.transform = id === selectedPoint.id ? 'scale(1.14)' : 'scale(0.95)';
      el.style.zIndex = id === selectedPoint.id ? '20' : '10';
      el.style.opacity = id === selectedPoint.id ? '1' : '0.85';
    });

    map.flyTo({
      center: [selectedPoint.lng, selectedPoint.lat],
      zoom: 16.1,
      pitch: is3D ? 58 : 0,
      bearing: is3D ? -24 : 0,
      duration: 800,
      essential: true,
    });
  }, [selectedPoint, is3D]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 shadow-md">
      <div ref={containerRef} className={`${heightClass} w-full`} aria-label="Interactive Google-Maps-style 3D road safety map" />

      {selectedPoint && (
        <div className="pointer-events-none absolute top-3 left-3 right-16 z-10 flex flex-wrap items-center gap-2">
          <div className="pointer-events-auto rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700 px-3.5 py-2 shadow-lg max-w-md">
            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">{selectedPoint.title}</p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
              {selectedPoint.subtitle} • Right-drag to tilt &amp; rotate
            </p>
          </div>
        </div>
      )}

      <div className="absolute bottom-4 right-3 z-10 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={onToggle3D}
          aria-pressed={is3D}
          className="rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-extrabold text-slate-900 dark:text-white shadow-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {is3D ? '3D ON' : '2D'}
        </button>

        <div className="flex flex-col rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-300 dark:border-slate-700 shadow-lg overflow-hidden">
          <button
            type="button"
            onClick={() => mapRef.current?.easeTo({ bearing: (mapRef.current.getBearing() ?? 0) + 45, duration: 400 })}
            aria-label="Rotate map 45 degrees"
            className="p-2 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 border-b border-slate-200 dark:border-slate-800"
          >
            <RotateCw className="w-4 h-4" aria-hidden={true} />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.easeTo({ bearing: 0, pitch: is3D ? 58 : 0, duration: 450 })}
            aria-label="Reset compass north"
            className="p-2 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 border-b border-slate-200 dark:border-slate-800"
          >
            <Compass className="w-4 h-4" aria-hidden={true} />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn({ duration: 300 })}
            aria-label="Zoom in"
            className="p-2 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 border-b border-slate-200 dark:border-slate-800"
          >
            <Plus className="w-4 h-4" aria-hidden={true} />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut({ duration: 300 })}
            aria-label="Zoom out"
            className="p-2 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Minus className="w-4 h-4" aria-hidden={true} />
          </button>
        </div>
      </div>
    </div>
  );
};
