import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Search,
  MapPin,
  Crosshair,
  Settings,
  Check,
  Server,
  Cpu,
  Layers,
  ChevronDown
} from 'lucide-react';
import { searchCities, AFRICAN_FEATURED_LOCATIONS } from '../services/weatherApi';

export default function Header({
  currentLocation,
  onSelectLocation,
  onDetectLocation,
  units,
  onToggleUnits,
  backendConnected,
}) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showUnitMenu, setShowUnitMenu] = useState(false);
  const searchTimeoutRef = useRef(null);
  const menuRef = useRef(null);

  // Close unit dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUnitMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchCities(query);
      setSuggestions(results);
      setIsSearching(false);
    }, 300);

    return () => clearTimeout(searchTimeoutRef.current);
  }, [query]);

  const handleSelect = (item) => {
    onSelectLocation({
      name: item.name,
      country: item.country || '',
      admin1: item.admin1 || '',
      latitude: item.latitude,
      longitude: item.longitude,
      lat: item.latitude,
      lon: item.longitude,
    });
    setQuery('');
    setSuggestions([]);
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          
          {/* Brand & African Geoinformatics Tag */}
          <div className="flex items-center justify-between w-full lg:w-auto">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white">
                <Compass className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                    AeroGIS <span className="text-emerald-400 font-semibold">Africa</span>
                  </h1>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                    v2.0 GIS
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Geospatial & Field-Operations Weather Intelligence
                </p>
              </div>
            </div>

            {/* Backend connectivity indicator badge */}
            <div className="flex lg:hidden items-center gap-1.5 text-[11px] font-mono px-2 py-1 rounded-md bg-slate-800/80 border border-slate-700">
              <span className={`w-2 h-2 rounded-full ${backendConnected ? 'bg-emerald-400 animate-ping' : 'bg-cyan-400'}`}></span>
              <span className="text-slate-300">{backendConnected ? 'Python API' : 'Proj4 Standalone'}</span>
            </div>
          </div>

          {/* Search bar with instant autocomplete */}
          <div className="relative w-full lg:max-w-md">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search African cities, ports, terminals (e.g. Lagos, Escravos)..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all shadow-inner"
              />
              {isSearching ? (
                <div className="absolute right-3.5 w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
              ) : query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3.5 text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Autocomplete Dropdown */}
            {suggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-50 divide-y divide-slate-800/50 max-h-72 overflow-y-auto">
                {suggestions.map((item) => (
                  <button
                    key={`${item.latitude}-${item.longitude}-${item.name}`}
                    onClick={() => handleSelect(item)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-800/80 flex items-center justify-between text-sm transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                      <div>
                        <div className="font-medium text-slate-200 group-hover:text-emerald-300">
                          {item.name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {[item.admin1, item.country].filter(Boolean).join(', ')}
                        </div>
                      </div>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 group-hover:text-slate-400">
                      {item.latitude.toFixed(2)}°, {item.longitude.toFixed(2)}°
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions & Units */}
          <div className="flex items-center gap-2.5 w-full lg:w-auto justify-end">
            
            {/* GPS Geolocation Auto-detect */}
            <button
              onClick={onDetectLocation}
              title="Detect Current GPS Location"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm"
            >
              <Crosshair className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">My GPS Pin</span>
            </button>

            {/* Units Toggle Dropdown */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowUnitMenu(!showUnitMenu)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Units ({units.temp === 'c' ? '°C' : '°F'})</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {showUnitMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 z-50 text-xs">
                  <div className="px-2 py-1.5 font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                    Unit Presets
                  </div>
                  
                  <button
                    onClick={() => {
                      onToggleUnits({ temp: 'c', wind: 'km/h', rain: 'mm' });
                      setShowUnitMenu(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-800 text-slate-200 transition-colors"
                  >
                    <span>Metric (°C, km/h, mm)</span>
                    {units.temp === 'c' && <Check className="w-4 h-4 text-emerald-400" />}
                  </button>

                  <button
                    onClick={() => {
                      onToggleUnits({ temp: 'f', wind: 'mph', rain: 'in' });
                      setShowUnitMenu(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-slate-800 text-slate-200 transition-colors"
                  >
                    <span>Imperial (°F, mph, in)</span>
                    {units.temp === 'f' && <Check className="w-4 h-4 text-emerald-400" />}
                  </button>
                </div>
              )}
            </div>

            {/* Backend connectivity indicator badge (desktop) */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono">
              {backendConnected ? (
                <>
                  <Server className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Python GIS API</span>
                </>
              ) : (
                <>
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-cyan-400">Proj4 Client</span>
                </>
              )}
            </div>

          </div>
        </div>

        {/* African Quick Hubs Bar */}
        <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
          <span className="text-slate-500 whitespace-nowrap text-[11px] font-medium uppercase tracking-wider flex items-center gap-1">
            <Layers className="w-3 h-3 text-emerald-500" /> Quick Hubs:
          </span>
          {AFRICAN_FEATURED_LOCATIONS.map((loc) => {
            const isActive = currentLocation?.name?.includes(loc.name.split(' ')[0]);
            return (
              <button
                key={loc.name}
                onClick={() => onSelectLocation(loc)}
                className={`whitespace-nowrap px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {loc.name}
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
}
