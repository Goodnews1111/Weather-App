import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Wind,
  Droplets,
  Cloud,
  Eye,
  Ship,
  Compass,
  Zap,
  Clock,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

export default function OperationalDecisionEngine({
  operationalData,
  currentWeather,
}) {
  const [activeProfile, setActiveProfile] = useState('uav');

  if (!operationalData) return null;

  const uav = operationalData.uav;
  const gnss = operationalData.gnss;
  const marine = operationalData.marine;

  const profiles = [
    {
      id: 'uav',
      title: 'Drone / UAV Photogrammetry',
      subtitle: 'Aerial LiDAR & RGB Orthomosaics',
      icon: Compass,
      status: uav.status,
      score: uav.readiness_score,
      color: uav.status === 'GO' ? 'emerald' : uav.status === 'CAUTION' ? 'amber' : 'rose',
    },
    {
      id: 'gnss',
      title: 'GNSS & Cadastral Field Survey',
      subtitle: 'RTK Rover & Total Station Traverse',
      icon: ShieldCheck,
      status: gnss.status,
      score: gnss.readiness_score,
      color: gnss.status === 'GO' ? 'emerald' : gnss.status === 'CAUTION' ? 'amber' : 'rose',
    },
    {
      id: 'marine',
      title: 'Offshore & Marine Logistics',
      subtitle: 'Gulf of Guinea & Niger Delta Creek Transit',
      icon: Ship,
      status: marine.status,
      score: marine.readiness_score,
      color: marine.status === 'GO' ? 'emerald' : marine.status === 'CAUTION' ? 'amber' : 'rose',
    },
  ];

  const currentActiveData =
    activeProfile === 'uav' ? uav : activeProfile === 'gnss' ? gnss : marine;

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              OPERATIONAL SAFETY ENGINE
            </span>
            <span className="text-xs text-slate-400">
              Field & Marine "Go / No-Go" Decision Logic
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
            Field-Ops Decision Matrix
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Quantitative rule-based thresholds for drone mapping, geodetic field crews, and offshore crew vessels.
          </p>
        </div>

        {/* Global Mission Status Tag */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-slate-400 uppercase font-mono">Mission Window</div>
            <div className="text-sm font-bold text-white">Gulf of Guinea Sector</div>
          </div>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {profiles.map((p) => {
          const Icon = p.icon;
          const isSelected = activeProfile === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setActiveProfile(p.id)}
              className={`p-5 rounded-3xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900 border-emerald-500 ring-2 ring-emerald-500/30 shadow-2xl'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-2xl ${isSelected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <span
                    className={`text-xs font-mono font-extrabold px-3 py-1 rounded-full border ${
                      p.status === 'GO'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : p.status === 'CAUTION'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                <div className="mt-4">
                  <h3 className="text-base font-bold text-white">{p.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{p.subtitle}</p>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">Readiness Score:</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {p.score} / 100
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Deep-Dive Inspection Card for Active Profile */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-mono font-extrabold px-3 py-1 rounded-full border ${
                currentActiveData.status === 'GO'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : currentActiveData.status === 'CAUTION'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
              }`}>
                {currentActiveData.status} ASSESSMENT
              </span>
              <span className="text-xs text-slate-400">
                Score: {currentActiveData.readiness_score}/100
              </span>
            </div>

            <h3 className="text-2xl font-bold text-white mt-2">
              {currentActiveData.mode}
            </h3>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              {currentActiveData.recommendation}
            </p>
          </div>

          {/* Large Readiness Score Gauge */}
          <div className="flex items-center gap-4 bg-slate-950/70 border border-slate-800 px-6 py-4 rounded-2xl">
            <div className="text-right">
              <div className="text-3xl font-extrabold text-white">
                {currentActiveData.readiness_score}%
              </div>
              <div className="text-xs font-mono text-slate-400">Index Score</div>
            </div>
            <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-emerald-400 flex items-center justify-center font-bold text-emerald-400 text-xs">
              {currentActiveData.status}
            </div>
          </div>
        </div>

        {/* Limiting Factors & Operational Constraints */}
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            Safety Threshold Analysis & Limiting Factors:
          </h4>

          <div className="space-y-2.5">
            {currentActiveData.limiting_factors.map((factor, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs sm:text-sm text-slate-300 leading-relaxed"
              >
                {currentActiveData.status === 'GO' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                ) : currentActiveData.status === 'CAUTION' ? (
                  <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                )}
                <span>{factor}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Operational Parameters Breakdown */}
        {currentActiveData.parameters && (
          <div className="mt-8 pt-6 border-t border-slate-800">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
              Real-Time Parametric Values:
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(currentActiveData.parameters).map(([k, val]) => (
                <div key={k} className="bg-slate-950/50 border border-slate-800/80 p-3 rounded-2xl">
                  <div className="text-[10px] font-mono text-slate-400 uppercase truncate">
                    {k.replace(/_/g, ' ')}
                  </div>
                  <div className="text-sm font-bold text-white mt-1">
                    {typeof val === 'boolean' ? (val ? 'Active / Hazard' : 'Nominal / Safe') : `${val}`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
