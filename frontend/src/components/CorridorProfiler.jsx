import React, { useState, useEffect } from 'react';
import {
  Route,
  Navigation,
  MapPin,
  Download,
  FileSpreadsheet,
  Check,
  Compass,
  ArrowRight
} from 'lucide-react';
import { downloadFile } from '../services/gisEngine';

export default function CorridorProfiler({ onSelectCorridorStations }) {
  const [selectedCorridorKey, setSelectedCorridorKey] = useState('lagos_portharcourt');
  const [corridorData, setCorridorData] = useState(null);
  const [loading, setLoading] = useState(false);

  const corridorPresets = [
    {
      key: 'lagos_portharcourt',
      name: 'Lagos to Port Harcourt Corridor',
      description: 'Niger Delta Coastal Energy Corridor (ELPS & Coastal Transit)',
      length: '475 km',
    },
    {
      key: 'escravos_warri_gas',
      name: 'Escravos Offshore to Warri Refinery',
      description: 'Gas Pipeline Right-of-Way across Mangrove Creeks',
      length: '115 km',
    },
    {
      key: 'abuja_kaduna_kano',
      name: 'Abuja to Kano Infrastructure Transit',
      description: 'Northern Rail & Power Transmission Corridor',
      length: '430 km',
    },
  ];

  // Fetch or calculate corridor stations
  useEffect(() => {
    async function loadCorridor() {
      setLoading(true);
      try {
        const res = await fetch('/api/corridor-profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ corridor_key: selectedCorridorKey, sampling_interval_km: 45.0 }),
        });
        if (res.ok) {
          const data = await res.json();
          setCorridorData(data);
          if (onSelectCorridorStations) {
            onSelectCorridorStations(data.stations || []);
          }
          setLoading(false);
          return;
        }
      } catch {
        // client fallback
      }

      // Client Fallback Preset Corridors
      const defaultStations = [
        { chainage_km: 0.0, chainage_label: 'KP 0.0', name: 'Lagos Victoria Island Terminal', lat: 6.4281, lon: 3.4219, utm_zone: 'UTM Zone 31N', utm_easting: 546654.1, utm_northing: 710547.3, minna_belt: 'West Belt (EPSG:26391)', minna_easting: 111582.2, minna_northing: 268487.4 },
        { chainage_km: 46.5, chainage_label: 'KP 46.5', name: 'Sagamu Interchange Hub', lat: 6.8400, lon: 3.6300, utm_zone: 'UTM Zone 31N', utm_easting: 569721.4, utm_northing: 756120.8, minna_belt: 'West Belt (EPSG:26391)', minna_easting: 134520.1, minna_northing: 314050.5 },
        { chainage_km: 142.0, chainage_label: 'KP 142.0', name: 'Ore Commercial Crossing', lat: 6.7450, lon: 4.8760, utm_zone: 'UTM Zone 31N', utm_easting: 707830.2, utm_northing: 746100.0, minna_belt: 'West Belt (EPSG:26391)', minna_easting: 272410.8, minna_northing: 303720.1 },
        { chainage_km: 228.0, chainage_label: 'KP 228.0', name: 'Benin City Central Station', lat: 6.3350, lon: 5.6037, utm_zone: 'UTM Zone 31N', utm_easting: 788290.4, utm_northing: 700910.6, minna_belt: 'West Belt (EPSG:26391)', minna_easting: 352740.3, minna_northing: 258290.7 },
        { chainage_km: 315.0, chainage_label: 'KP 315.0', name: 'Warri Oil Operations Hub', lat: 5.5160, lon: 5.7500, utm_zone: 'UTM Zone 31N', utm_easting: 804920.8, utm_northing: 610450.2, minna_belt: 'West Belt (EPSG:26391)', minna_easting: 369180.5, minna_northing: 167720.4 },
        { chainage_km: 410.0, chainage_label: 'KP 410.0', name: 'Ahoada Terminal Junction', lat: 5.0800, lon: 6.6500, utm_zone: 'UTM Zone 32N', utm_easting: 239400.1, utm_northing: 562100.9, minna_belt: 'Mid Belt (EPSG:26392)', minna_easting: 465290.7, minna_northing: 119510.3 },
        { chainage_km: 475.0, chainage_label: 'KP 475.0', name: 'Port Harcourt Refinery Hub', lat: 4.8156, lon: 7.0498, utm_zone: 'UTM Zone 32N', utm_easting: 283510.5, utm_northing: 532820.4, minna_belt: 'Mid Belt (EPSG:26392)', minna_easting: 509420.2, minna_northing: 90240.1 },
      ];

      const fallback = {
        corridor_name: 'Lagos to Port Harcourt (Niger Delta Coastal Energy Corridor)',
        total_stations: defaultStations.length,
        total_distance_km: 475.0,
        stations: defaultStations,
      };

      setCorridorData(fallback);
      if (onSelectCorridorStations) onSelectCorridorStations(defaultStations);
      setLoading(false);
    }

    loadCorridor();
  }, [selectedCorridorKey]);

  const handleExportCorridorGeoJson = () => {
    if (!corridorData?.stations) return;
    const geojson = {
      type: 'FeatureCollection',
      name: corridorData.corridor_name.replace(/\s+/g, '_'),
      features: corridorData.stations.map((s) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [s.lon, s.lat] },
        properties: {
          Chainage_KP: s.chainage_km,
          Station_Name: s.name,
          UTM_Zone: s.utm_zone,
          UTM_Easting: s.utm_easting,
          UTM_Northing: s.utm_northing,
          Minna_Belt: s.minna_belt,
          Minna_Easting: s.minna_easting,
          Minna_Northing: s.minna_northing,
        },
      })),
    };
    downloadFile(JSON.stringify(geojson, null, 2), `${selectedCorridorKey}_stations.geojson`, 'application/geo+json');
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-sky-500/20 text-sky-400 border border-sky-500/30">
              CORRIDOR & ROUTE SAMPLER
            </span>
            <span className="text-xs text-slate-400">
              Pipeline Right-of-Ways & Infrastructure Logistics
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
            Linear Corridor Weather & Geodetic Profiler
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Sample coordinates, chainage (KP stations), and meteorological hazards along critical energy routes.
          </p>
        </div>

        <button
          onClick={handleExportCorridorGeoJson}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-sky-500/20"
        >
          <Download className="w-4 h-4" />
          <span>Export Corridor (GeoJSON)</span>
        </button>
      </div>

      {/* Preset Corridor Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {corridorPresets.map((c) => {
          const isSelected = selectedCorridorKey === c.key;
          return (
            <button
              key={c.key}
              onClick={() => setSelectedCorridorKey(c.key)}
              className={`p-5 rounded-3xl border text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900 border-sky-500 ring-2 ring-sky-500/30 shadow-2xl'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-2xl ${isSelected ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-800 text-slate-400'}`}>
                    <Route className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    {c.length}
                  </span>
                </div>

                <div className="mt-4">
                  <h3 className="text-base font-bold text-white">{c.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{c.description}</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-sky-400 font-semibold">
                <span>Inspect chainage profile</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Stations Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Compass className="w-4 h-4 text-sky-400" />
            Station Chainage Table (KP Intervals)
          </h3>
          <span className="text-xs text-slate-400">
            {corridorData?.stations?.length || 0} Survey Stations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">Chainage</th>
                <th className="py-3 px-3">Station Name</th>
                <th className="py-3 px-3">WGS84 Lat / Lon</th>
                <th className="py-3 px-3">UTM Zone & Coords</th>
                <th className="py-3 px-3">Minna Datum Belt & Coords</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {corridorData?.stations?.map((s, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3 text-sky-400 font-bold whitespace-nowrap">
                    {s.chainage_label || `KP ${s.chainage_km}`}
                  </td>
                  <td className="py-3 px-3 font-sans text-slate-200 font-medium whitespace-nowrap">
                    {s.name}
                  </td>
                  <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                    {s.lat.toFixed(4)}°, {s.lon.toFixed(4)}°
                  </td>
                  <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                    <span className="text-slate-500 mr-1">{s.utm_zone || 'UTM'}:</span>
                    E: {s.utm_easting ? Math.round(s.utm_easting).toLocaleString() : '--'} / N: {s.utm_northing ? Math.round(s.utm_northing).toLocaleString() : '--'}
                  </td>
                  <td className="py-3 px-3 text-emerald-400 whitespace-nowrap">
                    <span className="text-slate-500 mr-1">{s.minna_belt?.split(' ')[0] || 'Minna'}:</span>
                    E: {s.minna_easting ? Math.round(s.minna_easting).toLocaleString() : '--'} / N: {s.minna_northing ? Math.round(s.minna_northing).toLocaleString() : '--'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
