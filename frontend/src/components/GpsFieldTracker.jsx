import React, { useState, useEffect, useRef } from 'react';
import {
  Navigation,
  Play,
  Square,
  RotateCcw,
  Download,
  Crosshair,
  MapPin,
  Clock,
  Compass,
  Check
} from 'lucide-react';
import { downloadFile } from '../services/gisEngine';

export default function GpsFieldTracker({ onUpdateBreadcrumbs }) {
  const [isTracking, setIsTracking] = useState(false);
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const [currentFix, setCurrentFix] = useState(null);
  const [totalDistanceKm, setTotalDistanceKm] = useState(0);
  const [errorMsg, setErrorMsg] = useState(null);
  const watchIdRef = useRef(null);

  // Calculate distance between two lat/lon points
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const startTracking = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    setErrorMsg(null);
    setIsTracking(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed, altitude } = pos.coords;
        const newPoint = {
          lat: latitude,
          lon: longitude,
          accuracy: accuracy || 0,
          speed: speed ? (speed * 3.6).toFixed(1) : 0, // km/h
          altitude: altitude ? altitude.toFixed(1) : 0,
          timestamp: new Date().toLocaleTimeString(),
        };

        setCurrentFix(newPoint);

        setBreadcrumbs((prev) => {
          let updatedDistance = totalDistanceKm;
          if (prev.length > 0) {
            const last = prev[prev.length - 1];
            const dist = calculateDistance(last.lat, last.lon, latitude, longitude);
            updatedDistance += dist;
            setTotalDistanceKm(updatedDistance);
          }
          const updatedList = [...prev, newPoint];
          if (onUpdateBreadcrumbs) onUpdateBreadcrumbs(updatedList);
          return updatedList;
        });
      },
      (err) => {
        console.error('GPS Watch error:', err);
        setErrorMsg(`GPS error: ${err.message}. Ensure location permissions are enabled.`);
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  const stopTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  const resetTracking = () => {
    stopTracking();
    setBreadcrumbs([]);
    setCurrentFix(null);
    setTotalDistanceKm(0);
    setErrorMsg(null);
    if (onUpdateBreadcrumbs) onUpdateBreadcrumbs([]);
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const exportTrackGeoJson = () => {
    if (breadcrumbs.length === 0) return;
    const geojson = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: breadcrumbs.map((b) => [b.lon, b.lat]),
          },
          properties: {
            name: 'GPS Field Survey Track',
            total_distance_km: totalDistanceKm.toFixed(3),
            total_points: breadcrumbs.length,
            created_at: new Date().toISOString(),
          },
        },
      ],
    };
    downloadFile(JSON.stringify(geojson, null, 2), `GPS_Track_${Date.now()}.geojson`, 'application/geo+json');
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
              FIELD SURVEY TELEMETRY
            </span>
            <span className="text-xs text-slate-400">
              Live GNSS Breadcrumb & Distance Recorder
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
            GPS Field Track Recorder
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Log field inspection tracks, distance traversed, and export directly as a GIS vector Polyline.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          {!isTracking ? (
            <button
              onClick={startTracking}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-emerald-500/20"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start GPS Recording</span>
            </button>
          ) : (
            <button
              onClick={stopTracking}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs transition-all shadow-lg shadow-rose-500/20 animate-pulse"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Stop Tracking</span>
            </button>
          )}

          <button
            onClick={resetTracking}
            title="Reset track"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={exportTrackGeoJson}
            disabled={breadcrumbs.length === 0}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export Track</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {errorMsg}
        </div>
      )}

      {/* Telemetry Dashboard */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Total Distance</div>
          <div className="text-2xl font-black text-white mt-1">
            {totalDistanceKm.toFixed(2)} <span className="text-xs font-normal text-slate-500">km</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Recorded Breadcrumbs</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {breadcrumbs.length} <span className="text-xs font-normal text-slate-500">pts</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Ground Speed</div>
          <div className="text-2xl font-black text-white mt-1">
            {currentFix ? currentFix.speed : 0} <span className="text-xs font-normal text-slate-500">km/h</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="text-[11px] font-mono text-slate-400 uppercase">GPS Accuracy</div>
          <div className="text-2xl font-black text-white mt-1">
            {currentFix ? `±${Math.round(currentFix.accuracy)}` : '--'} <span className="text-xs font-normal text-slate-500">m</span>
          </div>
        </div>

      </div>

      {/* Recent Logged Fixes */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" />
          Recent Coordinate Fixes (Live Stream)
        </h3>

        {breadcrumbs.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
            No track points recorded yet. Click "Start GPS Recording" to begin logging coordinates.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Latitude</th>
                  <th className="py-2.5 px-3">Longitude</th>
                  <th className="py-2.5 px-3">Accuracy</th>
                  <th className="py-2.5 px-3">Speed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {breadcrumbs.slice(-8).reverse().map((b, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 text-slate-500">
                      {breadcrumbs.length - idx}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{b.timestamp}</td>
                    <td className="py-2.5 px-3 text-emerald-400">{b.lat.toFixed(6)}°</td>
                    <td className="py-2.5 px-3 text-emerald-400">{b.lon.toFixed(6)}°</td>
                    <td className="py-2.5 px-3 text-slate-400">±{Math.round(b.accuracy)}m</td>
                    <td className="py-2.5 px-3 text-slate-300">{b.speed} km/h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
