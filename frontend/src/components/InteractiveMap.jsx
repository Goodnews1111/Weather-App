import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, Crosshair, MapPin } from 'lucide-react';

export default function InteractiveMap({
  centerLat,
  centerLon,
  locationName,
  onMapClick,
  corridorStations = [],
  gpsBreadcrumbs = [],
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const corridorLayerRef = useRef(null);
  const breadcrumbLayerRef = useRef(null);
  const tileLayerRef = useRef(null);

  const [activeBaseLayer, setActiveBaseLayer] = useState('satellite');

  const baseLayers = {
    satellite: {
      name: 'Esri Satellite Imagery',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
      maxZoom: 19,
    },
    dark: {
      name: 'CartoDB Dark Matter',
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
      maxZoom: 19,
    },
    topo: {
      name: 'OpenTopoMap (Contours)',
      url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
      attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap',
      maxZoom: 17,
    },
    osm: {
      name: 'OpenStreetMap Standard',
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    },
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLon],
        zoom: 11,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Default satellite tile layer
      tileLayerRef.current = L.tileLayer(baseLayers.satellite.url, {
        attribution: baseLayers.satellite.attribution,
        maxZoom: baseLayers.satellite.maxZoom,
      }).addTo(map);

      // Custom pulsing SVG icon
      const customPin = L.divIcon({
        className: 'custom-survey-pin',
        html: `
          <div style="position: relative; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; width: 28px; height: 28px; border-radius: 50%; background: rgba(16, 185, 129, 0.4); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="width: 16px; height: 16px; border-radius: 50%; background: #10b981; border: 2px solid #ffffff; box-shadow: 0 4px 6px rgba(0,0,0,0.5);"></div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      markerRef.current = L.marker([centerLat, centerLon], { icon: customPin }).addTo(map);
      markerRef.current.bindPopup(`
        <div style="padding: 4px; font-family: sans-serif;">
          <b style="color: #34d399; font-size: 13px;">${locationName}</b>
          <div style="font-size: 11px; color: #94a3b8; margin-top: 4px;">
            Lat: ${centerLat.toFixed(5)}°<br/>Lon: ${centerLon.toFixed(5)}°
          </div>
        </div>
      `);

      // Click on map to trigger position update
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        if (onMapClick) onMapClick(lat, lng);
      });

      mapInstanceRef.current = map;
    }

    return () => {
      // Map cleanup handled on component unmount
    };
  }, []);

  // Update center when props change
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    map.flyTo([centerLat, centerLon], 11, { duration: 1.2 });

    if (markerRef.current) {
      markerRef.current.setLatLng([centerLat, centerLon]);
      markerRef.current.setPopupContent(`
        <div style="padding: 4px; font-family: sans-serif;">
          <b style="color: #34d399; font-size: 13px;">${locationName}</b>
          <div style="font-size: 11px; color: #94a3b8; margin-top: 4px;">
            Lat: ${centerLat.toFixed(5)}°<br/>Lon: ${centerLon.toFixed(5)}°
          </div>
        </div>
      `);
    }
  }, [centerLat, centerLon, locationName]);

  // Switch Tile Layer
  const handleLayerSwitch = (key) => {
    if (!mapInstanceRef.current) return;
    setActiveBaseLayer(key);
    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
    }
    const layer = baseLayers[key];
    tileLayerRef.current = L.tileLayer(layer.url, {
      attribution: layer.attribution,
      maxZoom: layer.maxZoom,
    }).addTo(mapInstanceRef.current);
  };

  // Draw Corridor Stations polyline if present
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (corridorLayerRef.current) {
      map.removeLayer(corridorLayerRef.current);
      corridorLayerRef.current = null;
    }

    if (corridorStations && corridorStations.length > 1) {
      const latlngs = corridorStations.map((s) => [s.lat, s.lon]);
      const group = L.featureGroup();

      // Polyline
      const line = L.polyline(latlngs, {
        color: '#38bdf8',
        weight: 4,
        dashArray: '6, 8',
      });
      group.addLayer(line);

      // Station waypoints
      corridorStations.forEach((st) => {
        const marker = L.circleMarker([st.lat, st.lon], {
          radius: 5,
          color: '#38bdf8',
          fillColor: '#0284c7',
          fillOpacity: 1,
          weight: 2,
        });
        marker.bindPopup(`<b>${st.name || st.chainage_label}</b><br/>KP: ${st.chainage_km} km`);
        group.addLayer(marker);
      });

      group.addTo(map);
      corridorLayerRef.current = group;
      map.fitBounds(group.getBounds(), { padding: [40, 40] });
    }
  }, [corridorStations]);

  // Draw Breadcrumbs if present
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (breadcrumbLayerRef.current) {
      map.removeLayer(breadcrumbLayerRef.current);
      breadcrumbLayerRef.current = null;
    }

    if (gpsBreadcrumbs && gpsBreadcrumbs.length > 1) {
      const latlngs = gpsBreadcrumbs.map((b) => [b.lat, b.lon]);
      const line = L.polyline(latlngs, {
        color: '#f59e0b',
        weight: 3,
      }).addTo(map);
      breadcrumbLayerRef.current = line;
    }
  }, [gpsBreadcrumbs]);

  return (
    <div className="relative w-full h-[540px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Map Control HUD (Layer Switcher) */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 bg-slate-900/90 backdrop-blur-md p-2 rounded-xl border border-slate-700 shadow-xl text-xs">
        <div className="flex items-center gap-1.5 px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
          <span>GIS Layers</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {Object.entries(baseLayers).map(([k, val]) => (
            <button
              key={k}
              onClick={() => handleLayerSwitch(k)}
              className={`px-2.5 py-1.5 rounded-lg text-left text-[11px] font-medium transition-all ${
                activeBaseLayer === k
                  ? 'bg-emerald-500 text-slate-950 font-semibold shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {val.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Map Click Instructions Bar */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700/80 shadow-xl text-xs text-slate-300 flex items-center gap-2">
        <Crosshair className="w-4 h-4 text-emerald-400 animate-spin" />
        <span>Click anywhere on the map to inspect coordinates & trigger instant GIS conversion.</span>
      </div>
    </div>
  );
}
