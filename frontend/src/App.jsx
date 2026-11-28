import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import NavigationTabs from './components/NavigationTabs';
import InteractiveMap from './components/InteractiveMap';
import FieldWeatherOverview from './components/FieldWeatherOverview';
import CoordinateTransformer from './components/CoordinateTransformer';
import OperationalDecisionEngine from './components/OperationalDecisionEngine';
import AfricanHazards from './components/AfricanHazards';
import CorridorProfiler from './components/CorridorProfiler';
import GpsFieldTracker from './components/GpsFieldTracker';

import {
  fetchWeatherData,
  fetchAirQualityData,
  evaluateOperationalRules,
  fetchAfricanHazards,
  reverseGeocode,
  AFRICAN_FEATURED_LOCATIONS
} from './services/weatherApi';

import { getTransformedCoordinates } from './services/gisEngine';

export default function App() {
  // Default to Lagos (Victoria Island) - Prime African coastal surveying & energy hub
  const [currentLocation, setCurrentLocation] = useState(AFRICAN_FEATURED_LOCATIONS[0]);
  const [weatherData, setWeatherData] = useState(null);
  const [airQualityData, setAirQualityData] = useState(null);
  const [transforms, setTransforms] = useState(null);
  const [operationalData, setOperationalData] = useState(null);
  const [hazardsData, setHazardsData] = useState(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [units, setUnits] = useState({ temp: 'c', wind: 'km/h', rain: 'mm' });
  const [backendConnected, setBackendConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Map overlays state
  const [corridorStations, setCorridorStations] = useState([]);
  const [gpsBreadcrumbs, setGpsBreadcrumbs] = useState([]);

  // Check Python backend health on mount
  useEffect(() => {
    async function checkBackend() {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'online') {
            setBackendConnected(true);
          }
        }
      } catch {
        setBackendConnected(false);
      }
    }
    checkBackend();
  }, []);

  // Load all geospatial & weather data when location changes
  useEffect(() => {
    async function loadAllData() {
      if (!currentLocation) return;
      setLoading(true);
      setError(null);

      try {
        const lat = Number(currentLocation.latitude ?? currentLocation.lat ?? 6.4281);
        const lon = Number(currentLocation.longitude ?? currentLocation.lon ?? 3.4219);

        // Fetch Weather & Air Quality in parallel
        const [wData, aqData, trans] = await Promise.all([
          fetchWeatherData(lat, lon),
          fetchAirQualityData(lat, lon),
          getTransformedCoordinates(lat, lon),
        ]);

        setWeatherData(wData);
        setAirQualityData(aqData);
        setTransforms(trans);

        // Fetch Operational Assessment & African Hazards in parallel
        const [ops, haz] = await Promise.all([
          evaluateOperationalRules(lat, lon, wData.current, wData.hourly),
          fetchAfricanHazards(lat, lon, aqData, wData),
        ]);

        setOperationalData(ops);
        setHazardsData(haz);
      } catch (err) {
        console.error('Failed to load geospatial weather data:', err);
        setError('Failed to fetch real-time spatial weather data. Please check connection.');
      } finally {
        setLoading(false);
      }
    }

    loadAllData();
  }, [currentLocation]);

  // Handle Map Click: drop pin anywhere in Africa or globally
  const handleMapClick = async (lat, lon) => {
    try {
      const geoInfo = await reverseGeocode(lat, lon);
      setCurrentLocation({
        name: geoInfo.name || `Survey Benchmark (${lat.toFixed(4)}°, ${lon.toFixed(4)}°)`,
        country: geoInfo.country || 'Field Inspection Station',
        latitude: lat,
        longitude: lon,
        lat: lat,
        lon: lon,
      });
    } catch {
      setCurrentLocation({
        name: `Survey Station (${lat.toFixed(4)}°, ${lon.toFixed(4)}°)`,
        country: 'Field Inspection Station',
        latitude: lat,
        longitude: lon,
        lat: lat,
        lon: lon,
      });
    }
  };

  // Detect user GPS position
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        await handleMapClick(latitude, longitude);
      },
      (err) => {
        console.error('Geolocation error:', err);
        alert('Unable to retrieve your current location. Please verify location permissions.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* Top Navigation & Hubs Bar */}
      <Header
        currentLocation={currentLocation}
        onSelectLocation={setCurrentLocation}
        onDetectLocation={handleDetectLocation}
        units={units}
        onToggleUnits={setUnits}
        backendConnected={backendConnected}
      />

      {/* Tabs Bar */}
      <NavigationTabs
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        counts={{
          overallStatus: operationalData?.summary?.uav_status || 'GO',
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        
        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setCurrentLocation(AFRICAN_FEATURED_LOCATIONS[0])} className="underline font-bold">
              Reset to Lagos Hub
            </button>
          </div>
        )}

        {/* Tab 1: Weather & Map Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <InteractiveMap
              centerLat={Number(currentLocation.latitude ?? currentLocation.lat ?? 6.4281)}
              centerLon={Number(currentLocation.longitude ?? currentLocation.lon ?? 3.4219)}
              locationName={currentLocation.name}
              onMapClick={handleMapClick}
              corridorStations={corridorStations}
              gpsBreadcrumbs={gpsBreadcrumbs}
            />

            {loading ? (
              <div className="p-12 text-center text-slate-500 text-sm">
                <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                Updating real-time spatial weather parameters...
              </div>
            ) : (
              <FieldWeatherOverview
                currentLocation={currentLocation}
                weatherData={weatherData}
                units={units}
                operationalSummary={operationalData?.summary}
              />
            )}
          </div>
        )}

        {/* Tab 2: Geodetic Coordinate Transformer */}
        {activeTab === 'geodesy' && (
          <CoordinateTransformer
            currentLocation={currentLocation}
            transforms={transforms}
            weatherData={weatherData}
          />
        )}

        {/* Tab 3: Go / No-Go Operational Decider */}
        {activeTab === 'decision' && (
          <OperationalDecisionEngine
            operationalData={operationalData}
            currentWeather={weatherData?.current}
          />
        )}

        {/* Tab 4: African Environmental Overlays */}
        {activeTab === 'hazards' && (
          <AfricanHazards hazardsData={hazardsData} />
        )}

        {/* Tab 5: Linear Corridor Profiler */}
        {activeTab === 'corridor' && (
          <CorridorProfiler
            onSelectCorridorStations={(sts) => setCorridorStations(sts)}
          />
        )}

        {/* Tab 6: Live GPS Field Tracker */}
        {activeTab === 'tracker' && (
          <GpsFieldTracker
            onUpdateBreadcrumbs={(crumbs) => setGpsBreadcrumbs(crumbs)}
          />
        )}

      </main>

      {/* Footer with Geoinformatics Credits */}
      <footer className="mt-auto border-t border-slate-800/80 bg-slate-900/60 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400">AeroGIS Africa</span>
            <span>•</span>
            <span>Surveying & Geoinformatics Intelligence Platform</span>
          </div>
          <div className="text-slate-500 text-center sm:text-right">
            Engineered with React, Leaflet, Proj4js, Python FastAPI, and Open-Meteo.
          </div>
        </div>
      </footer>

    </div>
  );
}
