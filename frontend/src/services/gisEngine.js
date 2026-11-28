import proj4 from 'proj4';

// Define Projections for Africa & Nigerian National Grid Systems
// Minna Datum (EPSG:4263) with Clarke 1880 RGS Ellipsoid
proj4.defs('EPSG:4326', '+proj=longlat +datum=WGS84 +no_defs');

// Nigeria Transverse Mercator Belts (Minna Datum, 3-parameter Helmert shift to WGS84: -92, -93, 122)
// West Belt (EPSG:26391)
proj4.defs(
  'EPSG:26391',
  '+proj=tmerc +lat_0=4 +lon_0=4.5 +k=0.99975 +x_0=230738.26 +y_0=0 +a=6378249.145 +rf=293.465 +towgs84=-92,-93,122,0,0,0,0 +units=m +no_defs'
);

// Mid Belt (EPSG:26392)
proj4.defs(
  'EPSG:26392',
  '+proj=tmerc +lat_0=4 +lon_0=8.5 +k=0.99975 +x_0=670553.98 +y_0=0 +a=6378249.145 +rf=293.465 +towgs84=-92,-93,122,0,0,0,0 +units=m +no_defs'
);

// East Belt (EPSG:26393)
proj4.defs(
  'EPSG:26393',
  '+proj=tmerc +lat_0=4 +lon_0=12.5 +k=0.99975 +x_0=1110369.7 +y_0=0 +a=6378249.145 +rf=293.465 +towgs84=-92,-93,122,0,0,0,0 +units=m +no_defs'
);

// UTM Zones common across West & Central Africa
for (let z = 28; z <= 37; z++) {
  proj4.defs(`EPSG:${32600 + z}`, `+proj=utm +zone=${z} +datum=WGS84 +units=m +no_defs`);
  proj4.defs(`EPSG:${32700 + z}`, `+proj=utm +zone=${z} +south +datum=WGS84 +units=m +no_defs`);
}

/**
 * Format decimal degrees into DMS (Degrees, Minutes, Seconds)
 */
export function formatDMS(deg, isLat) {
  const dir = isLat ? (deg >= 0 ? 'N' : 'S') : deg >= 0 ? 'E' : 'W';
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = ((mFloat - m) * 60).toFixed(2);
  return `${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}' ${String(s).padStart(5, '0')}" ${dir}`;
}

/**
 * Client-Side Geodetic Transformation (Fallback / Standalone)
 */
export function transformCoordinatesClient(lat, lon) {
  // UTM
  const utmZone = Math.floor((lon + 180) / 6) + 1;
  const hemisphere = lat >= 0 ? 'N' : 'S';
  const utmEpsg = lat >= 0 ? 32600 + utmZone : 32700 + utmZone;
  
  let utmEasting = 0;
  let utmNorthing = 0;
  try {
    const utmPt = proj4('EPSG:4326', `EPSG:${utmEpsg}`, [lon, lat]);
    utmEasting = utmPt[0];
    utmNorthing = utmPt[1];
  } catch (e) {
    console.error('UTM projection error:', e);
  }

  // Nigerian Belts
  let westPt = [0, 0];
  let midPt = [0, 0];
  let eastPt = [0, 0];
  try {
    westPt = proj4('EPSG:4326', 'EPSG:26391', [lon, lat]);
    midPt = proj4('EPSG:4326', 'EPSG:26392', [lon, lat]);
    eastPt = proj4('EPSG:4326', 'EPSG:26393', [lon, lat]);
  } catch (e) {
    console.error('Minna projection error:', e);
  }

  let recommendedBelt = 'West Belt (EPSG:26391)';
  let recEasting = westPt[0];
  let recNorthing = westPt[1];
  let recEpsg = 26391;

  if (lon >= 6.5 && lon < 10.5) {
    recommendedBelt = 'Mid Belt (EPSG:26392)';
    recEasting = midPt[0];
    recNorthing = midPt[1];
    recEpsg = 26392;
  } else if (lon >= 10.5) {
    recommendedBelt = 'East Belt (EPSG:26393)';
    recEasting = eastPt[0];
    recNorthing = eastPt[1];
    recEpsg = 26393;
  }

  const isWithinNigeria = lat >= 4.0 && lat <= 14.0 && lon >= 2.5 && lon <= 15.0;

  return {
    wgs84: {
      latitude: Number(lat.toFixed(7)),
      longitude: Number(lon.toFixed(7)),
      dms_latitude: formatDMS(lat, true),
      dms_longitude: formatDMS(lon, false),
      formatted: `${formatDMS(lat, true)}, ${formatDMS(lon, false)}`,
      epsg: 4326,
    },
    utm: {
      zone: utmZone,
      hemisphere,
      zone_string: `UTM Zone ${utmZone}${hemisphere}`,
      easting: Number(utmEasting.toFixed(3)),
      northing: Number(utmNorthing.toFixed(3)),
      epsg: utmEpsg,
    },
    nigerian_minna: {
      is_within_nigeria_scope: isWithinNigeria,
      recommended_belt: recommendedBelt,
      recommended_epsg: recEpsg,
      recommended_coords: {
        easting: Number(recEasting.toFixed(3)),
        northing: Number(recNorthing.toFixed(3)),
      },
      all_belts: {
        west_belt: {
          name: 'Nigeria West Belt',
          epsg: 26391,
          central_meridian: "4°30' E (4.5°)",
          easting: Number(westPt[0].toFixed(3)),
          northing: Number(westPt[1].toFixed(3)),
        },
        mid_belt: {
          name: 'Nigeria Mid Belt',
          epsg: 26392,
          central_meridian: "8°30' E (8.5°)",
          easting: Number(midPt[0].toFixed(3)),
          northing: Number(midPt[1].toFixed(3)),
        },
        east_belt: {
          name: 'Nigeria East Belt',
          epsg: 26393,
          central_meridian: "12°30' E (12.5°)",
          easting: Number(eastPt[0].toFixed(3)),
          northing: Number(eastPt[1].toFixed(3)),
        },
      },
    },
  };
}

/**
 * Coordinate Transformer: calls Python backend if available, fallback to client proj4
 */
export async function getTransformedCoordinates(lat, lon) {
  try {
    const res = await fetch('/api/transform', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latitude: lat, longitude: lon }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Backend offline, fallback seamlessly to client
  }
  return transformCoordinatesClient(lat, lon);
}

/**
 * Export to GeoJSON FeatureCollection
 */
export function generateGeoJson(locationData, weatherData, transforms) {
  const lat = transforms.wgs84.latitude;
  const lon = transforms.wgs84.longitude;
  const name = locationData.name || 'Survey_Point';

  return {
    type: 'FeatureCollection',
    name: `Observation_${name.replace(/\s+/g, '_')}`,
    crs: {
      type: 'name',
      properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' },
    },
    features: [
      {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [lon, lat],
        },
        properties: {
          station_name: name,
          country: locationData.country || 'N/A',
          timestamp_utc: new Date().toISOString(),
          wgs84_latitude: lat,
          wgs84_longitude: lon,
          dms_lat: transforms.wgs84.dms_latitude,
          dms_lon: transforms.wgs84.dms_longitude,
          utm_zone: transforms.utm.zone_string,
          utm_easting_m: transforms.utm.easting,
          utm_northing_m: transforms.utm.northing,
          utm_epsg: transforms.utm.epsg,
          minna_recommended_belt: transforms.nigerian_minna.recommended_belt,
          minna_easting_m: transforms.nigerian_minna.recommended_coords.easting,
          minna_northing_m: transforms.nigerian_minna.recommended_coords.northing,
          minna_epsg: transforms.nigerian_minna.recommended_epsg,
          temperature_c: weatherData.temperature,
          humidity_pct: weatherData.humidity,
          wind_speed_kmh: weatherData.windspeed,
          precipitation_mm: weatherData.precipitation,
          platform: 'African GIS & Field Operations Weather Intelligence',
        },
      },
    ],
  };
}

/**
 * Export to CSV for Excel / QGIS
 */
export function generateCsv(locationData, weatherData, transforms) {
  const headers = [
    'Station_Name',
    'Country',
    'Timestamp_UTC',
    'WGS84_Latitude',
    'WGS84_Longitude',
    'DMS_Latitude',
    'DMS_Longitude',
    'UTM_Zone',
    'UTM_Easting_m',
    'UTM_Northing_m',
    'UTM_EPSG',
    'Minna_Belt',
    'Minna_Easting_m',
    'Minna_Northing_m',
    'Minna_EPSG',
    'Temperature_C',
    'Humidity_Pct',
    'Wind_Speed_kmh',
    'Precipitation_mm',
  ];

  const values = [
    `"${locationData.name || 'Station'}"`,
    `"${locationData.country || 'N/A'}"`,
    `"${new Date().toISOString()}"`,
    transforms.wgs84.latitude,
    transforms.wgs84.longitude,
    `"${transforms.wgs84.dms_latitude}"`,
    `"${transforms.wgs84.dms_longitude}"`,
    `"${transforms.utm.zone_string}"`,
    transforms.utm.easting,
    transforms.utm.northing,
    transforms.utm.epsg,
    `"${transforms.nigerian_minna.recommended_belt}"`,
    transforms.nigerian_minna.recommended_coords.easting,
    transforms.nigerian_minna.recommended_coords.northing,
    transforms.nigerian_minna.recommended_epsg,
    weatherData.temperature ?? '',
    weatherData.humidity ?? '',
    weatherData.windspeed ?? '',
    weatherData.precipitation ?? '',
  ];

  return `${headers.join(',')}\n${values.join(',')}`;
}

/**
 * Trigger download in browser
 */
export function downloadFile(content, fileName, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
