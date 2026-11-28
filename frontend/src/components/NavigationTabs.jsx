import React from 'react';
import {
  CloudSun,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Route,
  Navigation
} from 'lucide-react';

export default function NavigationTabs({ activeTab, onChangeTab, counts }) {
  const tabs = [
    {
      id: 'overview',
      label: 'Weather & GIS Map',
      icon: CloudSun,
      badge: null,
    },
    {
      id: 'geodesy',
      label: 'Coordinate Transformer',
      icon: Compass,
      badge: 'Surveying Core',
    },
    {
      id: 'decision',
      label: 'Go / No-Go Decision',
      icon: CheckCircle2,
      badge: counts?.overallStatus || 'GO',
      badgeColor: counts?.overallStatus === 'NO-GO' ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' : counts?.overallStatus === 'CAUTION' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    {
      id: 'hazards',
      label: 'African Hazards',
      icon: AlertTriangle,
      badge: 'Harmattan & Floods',
    },
    {
      id: 'corridor',
      label: 'Corridor Profiler',
      icon: Route,
      badge: 'Pipelines & Transit',
    },
    {
      id: 'tracker',
      label: 'GPS Field Tracker',
      icon: Navigation,
      badge: 'Live Log',
    },
  ];

  return (
    <div className="bg-slate-900/60 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2.5 no-scrollbar" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 font-semibold shadow-md shadow-emerald-500/20'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`ml-1 text-[10px] px-2 py-0.5 rounded-full font-mono font-normal border ${
                      isActive
                        ? 'bg-slate-950/20 text-slate-900 border-slate-950/30'
                        : tab.badgeColor || 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
