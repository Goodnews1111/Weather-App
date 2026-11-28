import React, { useState } from 'react';
import {
  Compass,
  Copy,
  Check,
  Download,
  FileSpreadsheet,
  Globe,
  Map,
  ShieldCheck,
  ArrowRightLeft,
  Info
} from 'lucide-react';
import { generateGeoJson, generateCsv, downloadFile } from '../services/gisEngine';

export default function CoordinateTransformer({
  currentLocation,
  transforms,
  weatherData,
}) {
  const [copiedKey, setCopiedKey] = useState(null);

  if (!transforms) return null;

  const wgs = transforms.wgs84;
  const utm = transforms.utm;
  const minna = transforms.nigerian_minna;

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExportGeoJson = () => {
    const geojson = generateGeoJson(currentLocation, weatherData?.current || {}, transforms);
    const fileName = `Survey_Station_${(currentLocation.name || 'Station').replace(/\s+/g, '_')}.geojson`;
    downloadFile(JSON.stringify(geojson, null, 2), fileName, 'application/geo+json');
  };

  const handleExportCsv = () => {
    const csv = generateCsv(currentLocation, weatherData?.current || {}, transforms);
    const fileName = `Survey_Station_${(currentLocation.name || 'Station').replace(/\s+/g, '_')}.csv`;
    downloadFile(csv, fileName, 'text/csv');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              GEODETIC STATION ENGINE
            </span>
            <span className="text-xs text-slate-400">
              Surveying & Geoinformatics Coordinate Converter
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
            Multi-Datum Transformation Suite
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time transformation between WGS84, Africa UTM Zones, and Nigerian Minna Datum (Clarke 1880).
          </p>
        </div>

        {/* GIS Export Actions */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={handleExportGeoJson}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-emerald-500/20"
          >
            <Download className="w-4 h-4" />
            <span>Export GeoJSON (QGIS)</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Main Coordinate Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Card 1: WGS84 Geodetic */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">WGS 84 Geodetic</h3>
                  <p className="text-xs font-mono text-slate-400">EPSG:4326 (Global GNSS)</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 mt-5">
              
              <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-2xl">
                <div className="text-[11px] font-mono text-slate-400">DECIMAL DEGREES</div>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-mono text-sm text-slate-100">
                    {wgs.latitude.toFixed(6)}°, {wgs.longitude.toFixed(6)}°
                  </span>
                  <button
                    onClick={() => copyToClipboard(`${wgs.latitude}, ${wgs.longitude}`, 'wgs_dd')}
                    className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                  >
                    {copiedKey === 'wgs_dd' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-2xl">
                <div className="text-[11px] font-mono text-slate-400">DEGREES-MINUTES-SECONDS (DMS)</div>
                <div className="mt-1 space-y-1">
                  <div className="flex items-center justify-between font-mono text-xs text-slate-200">
                    <span>Lat: {wgs.dms_latitude}</span>
                  </div>
                  <div className="flex items-center justify-between font-mono text-xs text-slate-200">
                    <span>Lon: {wgs.dms_longitude}</span>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(wgs.formatted, 'wgs_dms')}
                  className="mt-2 text-[11px] text-emerald-400 hover:underline flex items-center gap-1"
                >
                  {copiedKey === 'wgs_dms' ? 'Copied DMS!' : 'Copy formatted DMS'}
                </button>
              </div>

              <div className="text-xs text-slate-400 bg-slate-950/40 p-3 rounded-xl border border-slate-800/50 flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <span>Reference ellipsoid: WGS 84 (a = 6,378,137.0 m, 1/f = 298.257). Standard format for GPS receivers and Google Earth.</span>
              </div>

            </div>
          </div>
        </div>

        {/* Card 2: Universal Transverse Mercator (UTM) */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Map className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Universal Transverse Mercator</h3>
                  <p className="text-xs font-mono text-slate-400">{utm.zone_string} • EPSG:{utm.epsg}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 mt-5">
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-2xl">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Easting (m)</div>
                  <div className="font-mono text-sm font-bold text-white mt-1">
                    {utm.easting.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>

                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-2xl">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Northing (m)</div>
                  <div className="font-mono text-sm font-bold text-white mt-1">
                    {utm.northing.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>

              <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">UTM Zone:</span>
                  <span className="font-mono font-bold text-emerald-400">{utm.zone_string}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Scale Factor on CM (k₀):</span>
                  <span className="font-mono text-slate-200">0.9996</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">False Easting:</span>
                  <span className="font-mono text-slate-200">500,000.00 m</span>
                </div>
              </div>

              <button
                onClick={() => copyToClipboard(`E: ${utm.easting}, N: ${utm.northing} (${utm.zone_string})`, 'utm_coords')}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                {copiedKey === 'utm_coords' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Copied UTM Easting & Northing!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-400" />
                    <span>Copy UTM Grid Coordinates</span>
                  </>
                )}
              </button>

            </div>
          </div>
        </div>

        {/* Card 3: Nigerian Minna Datum (Clarke 1880) */}
        <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 shadow-xl flex flex-col justify-between relative overflow-hidden">
          
          <div className="absolute top-0 right-0 bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-bl-xl shadow-md">
            Nigeria Cadastral Core
          </div>

          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Minna Datum (Nigeria)</h3>
                  <p className="text-xs font-mono text-emerald-400">Clarke 1880 (RGS) Ellipsoid</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 mt-5">
              
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-3.5 rounded-2xl">
                <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                  RECOMMENDED BELT: {minna.recommended_belt}
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2 font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400">Easting:</span>
                    <div className="text-sm font-bold text-white">
                      {minna.recommended_coords.easting.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Northing:</span>
                    <div className="text-sm font-bold text-white">
                      {minna.recommended_coords.northing.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m
                    </div>
                  </div>
                </div>
              </div>

              {/* All Belts Breakdown */}
              <div className="space-y-2 text-xs">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  All Nigerian Belts (Clarke 1880):
                </div>

                {Object.entries(minna.all_belts).map(([bKey, bVal]) => (
                  <div
                    key={bKey}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 font-mono text-[11px]"
                  >
                    <div>
                      <span className="text-slate-300 font-medium">{bVal.name}</span>
                      <span className="text-slate-500 ml-1.5">(EPSG:{bVal.epsg})</span>
                    </div>
                    <div className="text-right text-slate-300">
                      E: {bVal.easting.toFixed(1)} / N: {bVal.northing.toFixed(1)}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => copyToClipboard(`Minna ${minna.recommended_belt} - Easting: ${minna.recommended_coords.easting}, Northing: ${minna.recommended_coords.northing}`, 'minna_coords')}
                className="w-full py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20"
              >
                {copiedKey === 'minna_coords' ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copied Minna Grid Coordinates!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Minna Recommended Belt Coordinates</span>
                  </>
                )}
              </button>

            </div>
          </div>
        </div>

      </div>

      {/* Geodetic Reference Explanation Callout */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-md text-xs text-slate-400 leading-relaxed">
        <h4 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
          Surveying & Geoinformatics Notes:
        </h4>
        <p>
          In Nigerian oil & gas exploration (Shell, Chevron, TotalEnergies, Seplat) and cadastral boundary surveying, coordinates are referenced to the <strong>Minna Datum</strong> based on the Clarke 1880 modified ellipsoid with origin at L40 (Minna). The country is divided into three 3-degree Transverse Mercator projection belts: <strong>West Belt (CM 4°30'E, FE 230,738.26m)</strong>, <strong>Mid Belt (CM 8°30'E, FE 670,553.98m)</strong>, and <strong>East Belt (CM 12°30'E, FE 1,110,369.70m)</strong>, all with origin latitude at 4°00'N and scale factor \(k_0 = 0.99975\). This platform computes exact 3-parameter Helmert shifts (\(dX=-92\text{m}, dY=-93\text{m}, dZ=+122\text{m}\)) to guarantee sub-meter spatial fidelity.
        </p>
      </div>

    </div>
  );
}
