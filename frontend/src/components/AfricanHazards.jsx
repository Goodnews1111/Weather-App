import React from 'react';
import {
  Wind,
  Droplets,
  AlertTriangle,
  Compass,
  ShieldAlert,
  ArrowRight,
  Info,
  CheckCircle2
} from 'lucide-react';

export default function AfricanHazards({ hazardsData }) {
  if (!hazardsData) return null;

  const harmattan = hazardsData.harmattan_tracker;
  const flood = hazardsData.flood_vulnerability;
  const itcz = hazardsData.itcz_regime;

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
              AFRICAN ENVIRONMENTAL OVERLAYS
            </span>
            <span className="text-xs text-slate-400">
              Regional Climate & Geospatial Hazard Intelligence
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
            African Climate Phenomena
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Harmattan dust transport, urban watershed coastal flood risk, and ITCZ monsoon boundaries.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 1. Harmattan Dust & Aerosol Tracker */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Wind className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Harmattan Dust & Aerosol Tracker</h3>
                  <p className="text-xs font-mono text-slate-400">Bodélé Depression & Sahara Plume Transport</p>
                </div>
              </div>

              <span
                className="text-xs font-mono font-bold px-3 py-1 rounded-full border"
                style={{
                  backgroundColor: `${harmattan.color_code}20`,
                  color: harmattan.color_code,
                  borderColor: `${harmattan.color_code}40`,
                }}
              >
                {harmattan.status_level.split(' ')[0]}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              
              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-2xl">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">PM10 (µg/m³)</div>
                  <div className="text-base font-bold text-white mt-1">
                    {harmattan.metrics.pm10_ug_m3}
                  </div>
                </div>

                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-2xl">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">PM2.5 (µg/m³)</div>
                  <div className="text-base font-bold text-white mt-1">
                    {harmattan.metrics.pm2_5_ug_m3}
                  </div>
                </div>

                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-2xl">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">AOD (550nm)</div>
                  <div className="text-base font-bold text-white mt-1">
                    {harmattan.metrics.aerosol_optical_depth_550nm}
                  </div>
                </div>

                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-2xl">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Dust Mass</div>
                  <div className="text-base font-bold text-white mt-1">
                    {harmattan.metrics.dust_mass_ug_m3} µg/m³
                  </div>
                </div>
              </div>

              {/* Visibility & Survey Impact */}
              <div className="bg-slate-950/50 border border-slate-800/80 p-4 rounded-2xl space-y-2">
                <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  Horizontal Visibility Impact:
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {harmattan.visibility_impact}
                </p>
              </div>

              <div className="bg-slate-950/50 border border-slate-800/80 p-4 rounded-2xl space-y-2">
                <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-emerald-400" />
                  Geospatial & Survey Advisory:
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {harmattan.survey_geospatial_advice}
                </p>
              </div>

            </div>
          </div>
        </div>

        {/* 2. Urban Coastal Flood & Watershed Vulnerability Index */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Urban Coastal Flood Vulnerability</h3>
                  <p className="text-xs font-mono text-slate-400">Lagos Lagoon, Lekki & Niger Delta Creeks</p>
                </div>
              </div>

              <span
                className="text-xs font-mono font-bold px-3 py-1 rounded-full border"
                style={{
                  backgroundColor: `${flood.color_code}20`,
                  color: flood.color_code,
                  borderColor: `${flood.color_code}40`,
                }}
              >
                {flood.risk_category}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              
              <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Flood Inundation Risk Score</div>
                  <div className="text-2xl font-black text-white mt-0.5">
                    {flood.flood_risk_score} <span className="text-xs font-normal text-slate-500">/ 100</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs text-slate-400">Zone Classification</div>
                  <div className="text-xs font-semibold text-emerald-400 mt-1 max-w-[200px] truncate">
                    {flood.zone_classification}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-2xl">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">24-Hr Precipitation</div>
                  <div className="text-sm font-bold text-white mt-1">
                    {flood.parameters.cumulative_24h_precip_mm.toFixed(1)} mm
                  </div>
                </div>

                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-2xl">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Soil Moisture</div>
                  <div className="text-sm font-bold text-white mt-1">
                    {(flood.parameters.soil_moisture_saturation * 100).toFixed(0)}% Saturated
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/50 border border-slate-800/80 p-4 rounded-2xl space-y-2">
                <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
                  Field Engineering & Access Protocol:
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {flood.field_engineering_action}
                </p>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* 3. ITCZ (Intertropical Convergence Zone) Wind Regime Analyzer */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-800">
          <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">ITCZ & Trade Wind Regime Analyzer</h3>
            <p className="text-xs font-mono text-slate-400">West African Monsoon vs Northeast Harmattan Wind Systems</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Active Air Mass Regime</div>
            <div className="text-sm font-bold text-emerald-400 mt-1">
              {itcz.regime_name}
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Air Mass Origin</div>
            <div className="text-sm font-bold text-white mt-1">
              {itcz.air_mass_origin}
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 p-4 rounded-2xl">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Wind Bearing & Speed</div>
            <div className="text-sm font-bold text-white mt-1">
              {itcz.wind_bearing_deg}° ({itcz.wind_speed_kmh} km/h)
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60 text-xs text-slate-400 leading-relaxed">
          <span className="font-semibold text-slate-300">Regime Dynamics: </span>
          {itcz.characteristics} In West Africa, seasonal oscillation of the ITD (Inter-Tropical Discontinuity) governs whether field surveying operations experience humid monsoon rainsqualls or desiccating Sahara dust haze.
        </div>
      </div>

    </div>
  );
}
