import React from 'react';
import {
  Wind,
  Droplets,
  Thermometer,
  Eye,
  Gauge,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sun,
  CloudRain,
  Compass
} from 'lucide-react';
import { getWeatherDescription } from '../services/weatherApi';

export default function FieldWeatherOverview({
  currentLocation,
  weatherData,
  units,
  operationalSummary,
}) {
  if (!weatherData) return null;

  const current = weatherData.current;
  const desc = getWeatherDescription(current.weathercode);
  const hourly = weatherData.hourly || [];
  const daily = weatherData.daily || [];

  const tempDisplay = (cVal) => {
    if (cVal === undefined || cVal === null) return '--';
    if (units.temp === 'f') return `${Math.round((cVal * 9) / 5 + 32)}°F`;
    return `${Math.round(cVal)}°C`;
  };

  const windDisplay = (speedKmh) => {
    if (speedKmh === undefined || speedKmh === null) return '--';
    if (units.wind === 'mph') return `${Math.round(speedKmh * 0.621371)} mph`;
    return `${Math.round(speedKmh)} km/h`;
  };

  const rainDisplay = (mmVal) => {
    if (mmVal === undefined || mmVal === null) return '--';
    if (units.rain === 'in') return `${(mmVal * 0.03937).toFixed(2)} in`;
    return `${mmVal.toFixed(1)} mm`;
  };

  return (
    <div className="space-y-6">
      
      {/* Hero Overview Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                STATION OBSERVATION
              </span>
              <span className="text-xs text-slate-400">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 tracking-tight">
              {currentLocation.name}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {[currentLocation.admin1, currentLocation.country].filter(Boolean).join(', ')} • {Number(currentLocation.latitude ?? currentLocation.lat ?? 0).toFixed(4)}°N, {Number(currentLocation.longitude ?? currentLocation.lon ?? 0).toFixed(4)}°E
            </p>
          </div>

          {/* Large Temperature & Icon */}
          <div className="flex items-center gap-4 bg-slate-950/60 border border-slate-800 px-6 py-4 rounded-2xl shadow-inner">
            <div className="text-right">
              <div className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                {tempDisplay(current.temperature)}
              </div>
              <div className="text-xs font-medium text-emerald-400 mt-0.5">
                {desc.label}
              </div>
            </div>
          </div>
        </div>

        {/* Essential Field Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mt-6">
          
          <div className="bg-slate-950/50 border border-slate-800/80 p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Thermometer className="w-4 h-4 text-rose-400" />
              <span>Feels Like</span>
            </div>
            <div className="text-lg font-bold text-white mt-1.5">
              {tempDisplay(current.apparent_temperature)}
            </div>
          </div>

          <div className="bg-slate-950/50 border border-slate-800/80 p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Wind className="w-4 h-4 text-cyan-400" />
              <span>Sustained Wind</span>
            </div>
            <div className="text-lg font-bold text-white mt-1.5">
              {windDisplay(current.windspeed)}
            </div>
          </div>

          <div className="bg-slate-950/50 border border-slate-800/80 p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Droplets className="w-4 h-4 text-blue-400" />
              <span>Relative Humidity</span>
            </div>
            <div className="text-lg font-bold text-white mt-1.5">
              {current.humidity}%
            </div>
          </div>

          <div className="bg-slate-950/50 border border-slate-800/80 p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CloudRain className="w-4 h-4 text-indigo-400" />
              <span>Precipitation</span>
            </div>
            <div className="text-lg font-bold text-white mt-1.5">
              {rainDisplay(current.precipitation)}
            </div>
          </div>

          <div className="bg-slate-950/50 border border-slate-800/80 p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Eye className="w-4 h-4 text-emerald-400" />
              <span>Visibility</span>
            </div>
            <div className="text-lg font-bold text-white mt-1.5">
              {(current.visibility / 1000).toFixed(1)} km
            </div>
          </div>

          <div className="bg-slate-950/50 border border-slate-800/80 p-3.5 rounded-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Gauge className="w-4 h-4 text-amber-400" />
              <span>Surface Pressure</span>
            </div>
            <div className="text-lg font-bold text-white mt-1.5">
              {Math.round(current.pressure)} hPa
            </div>
          </div>

        </div>

        {/* Quick Field Operations Readiness Status Bar */}
        {operationalSummary && (
          <div className="mt-6 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/40 p-4 rounded-2xl border border-slate-800/60">
            <div className="flex items-center gap-3">
              <Compass className="w-5 h-5 text-emerald-400" />
              <div>
                <div className="text-xs font-semibold text-slate-200">
                  Mission Readiness Index
                </div>
                <div className="text-xs text-slate-400">
                  UAV Photogrammetry • GNSS Cadastral • Marine Logistics
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs">
                <span className="text-slate-400">UAV:</span>
                <span className={`font-bold ${operationalSummary.uav_status === 'GO' ? 'text-emerald-400' : operationalSummary.uav_status === 'CAUTION' ? 'text-amber-400' : 'text-rose-400'}`}>
                  {operationalSummary.uav_status}
                </span>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs">
                <span className="text-slate-400">GNSS:</span>
                <span className={`font-bold ${operationalSummary.gnss_status === 'GO' ? 'text-emerald-400' : operationalSummary.gnss_status === 'CAUTION' ? 'text-amber-400' : 'text-rose-400'}`}>
                  {operationalSummary.gnss_status}
                </span>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs">
                <span className="text-slate-400">Marine:</span>
                <span className={`font-bold ${operationalSummary.marine_status === 'GO' ? 'text-emerald-400' : operationalSummary.marine_status === 'CAUTION' ? 'text-amber-400' : 'text-rose-400'}`}>
                  {operationalSummary.marine_status}
                </span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Hourly Operational Timeline (24 Hours) */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-400" />
            24-Hour Synoptic Forecast Timeline
          </h3>
          <span className="text-xs text-slate-400">Scroll horizontally →</span>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
          {hourly.map((h, idx) => {
            const hDesc = getWeatherDescription(h.weathercode);
            return (
              <div
                key={h.time || idx}
                className="flex-shrink-0 w-24 bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 text-center flex flex-col items-center justify-between hover:border-emerald-500/40 transition-colors"
              >
                <div className="text-xs font-mono text-slate-400">{h.hourLabel}</div>
                <div className="my-2 text-xs font-semibold text-slate-200">
                  {tempDisplay(h.temperature)}
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Wind className="w-3 h-3 text-cyan-400" />
                  <span>{Math.round(h.windspeed)}</span>
                </div>
                {h.precipitation > 0 && (
                  <div className="text-[10px] text-blue-400 mt-1">
                    {h.precipitation.toFixed(1)} mm
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 7-Day Synoptic Outlook */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Sun className="w-4 h-4 text-amber-400" />
          7-Day Extended Field Operations Window
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {daily.slice(0, 7).map((d) => {
            const dDesc = getWeatherDescription(d.weathercode);
            return (
              <div
                key={d.date}
                className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{d.dayName}</span>
                  <span className="text-xs font-mono text-emerald-400">{dDesc.label}</span>
                </div>

                <div className="my-3 flex items-baseline gap-2">
                  <span className="text-xl font-bold text-white">
                    {tempDisplay(d.tempMax)}
                  </span>
                  <span className="text-xs text-slate-500">
                    / {tempDisplay(d.tempMin)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/60">
                  <span className="flex items-center gap-1">
                    <Wind className="w-3.5 h-3.5 text-cyan-400" /> Max {Math.round(d.windMax)} km/h
                  </span>
                  <span className="flex items-center gap-1 text-blue-400">
                    <Droplets className="w-3.5 h-3.5" /> {d.precipitation_sum.toFixed(1)} mm
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
