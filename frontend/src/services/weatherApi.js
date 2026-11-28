/**
 * Weather & Spatial Data Service
 * Integrates Open-Meteo Weather, Air Quality, Geocoding, and Python Backend APIs
 */

export const AFRICAN_FEATURED_LOCATIONS = [
  { name: 'Lagos (Victoria Island)', country: 'Nigeria', lat: 6.4281, lon: 3.4219, latitude: 6.4281, longitude: 3.4219, tag: 'Offshore Energy & Coastal Hub' },
  { name: 'Port Harcourt (Refinery Hub)', country: 'Nigeria', lat: 4.8156, lon: 7.0498, latitude: 4.8156, longitude: 7.0498, tag: 'Niger Delta Oil & Marine Terminal' },
  { name: 'Abuja (FCT)', country: 'Nigeria', lat: 9.0765, lon: 7.3986, latitude: 9.0765, longitude: 7.3986, tag: 'Federal Capital Infrastructure' },
  { name: 'Escravos Gas Terminal', country: 'Nigeria', lat: 5.5800, lon: 5.1800, latitude: 5.5800, longitude: 5.1800, tag: 'Offshore Gulf of Guinea Terminal' },
  { name: 'Warri Oil Operations', country: 'Nigeria', lat: 5.5160, lon: 5.7500, latitude: 5.5160, longitude: 5.7500, tag: 'Delta Survey & Marine Hub' },
  { name: 'Bonny Island LNG', country: 'Nigeria', lat: 4.4500, lon: 7.1667, latitude: 4.4500, longitude: 7.1667, tag: 'LNG Marine Export Port' },
  { name: 'Kano Commercial Center', country: 'Nigeria', lat: 12.0022, lon: 8.5920, latitude: 12.0022, longitude: 8.5920, tag: 'Sahel / Harmattan Transit' },
  { name: 'Accra (Tema Port)', country: 'Ghana', lat: 5.6037, lon: -0.1870, latitude: 5.6037, longitude: -0.1870, tag: 'West Africa Maritime Port' },
  { name: 'Nairobi (Great Rift Valley)', country: 'Kenya', lat: -1.2921, lon: 36.8219, latitude: -1.2921, longitude: 36.8219, tag: 'East Africa Geodetic Network' },
  { name: 'Cape Town (Atlantic Littoral)', country: 'South Africa', lat: -33.9249, lon: 18.4241, latitude: -33.9249, longitude: 18.4241, tag: 'Southern Ocean Marine Logistics' },
];

/**
 * Search locations via Open-Meteo Geocoding
 */
export async function searchCities(query) {
  if (!query || query.trim().length < 2) return [];
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=8&language=en&format=json`);
    if (!res.ok) throw new Error('Search failed');
    const data = await res.json();
    return data.results || [];
  } catch (err) {
    console.error('Geocoding search failed:', err);
    return [];
  }
}

/**
 * Reverse geocode coords using Open-Meteo or fallback naming
 */
export async function reverseGeocode(lat, lon) {
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${lat.toFixed(2)},${lon.toFixed(2)}&count=1`);
    if (res.ok) {
      const data = await res.json();
      if (data.results && data.results.length > 0) return data.results[0];
    }
  } catch {
    // fallback
  }
  return {
    name: `Point (${lat.toFixed(4)}, ${lon.toFixed(4)})`,
    country: 'Geospatial Inspection Benchmark',
    latitude: lat,
    longitude: lon,
  };
}

/**
 * Fetch Weather & Hourly Forecast
 */
export async function fetchWeatherData(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,apparent_temperature,precipitation,precipitation_probability,weathercode,cloudcover,windspeed_10m,winddirection_10m,windgusts_10m,visibility,surface_pressure&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max,uv_index_max&timezone=auto`;
  
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to load meteorological data');
  const data = await res.json();

  const cw = data.current_weather || {};
  const hourly = data.hourly || {};
  const daily = data.daily || {};

  // Formatted hourly entries (next 24 hours)
  const hourlyList = (hourly.time || []).slice(0, 24).map((timeStr, idx) => ({
    time: timeStr,
    hourLabel: new Date(timeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    temperature: hourly.temperature_2m?.[idx],
    apparent_temperature: hourly.apparent_temperature?.[idx],
    humidity: hourly.relativehumidity_2m?.[idx],
    precipitation: hourly.precipitation?.[idx] || 0,
    precipitation_prob: hourly.precipitation_probability?.[idx] || 0,
    windspeed: hourly.windspeed_10m?.[idx] || 0,
    winddirection: hourly.winddirection_10m?.[idx] || 0,
    windgusts: hourly.windgusts_10m?.[idx] || 0,
    cloudcover: hourly.cloudcover?.[idx] || 0,
    visibility: hourly.visibility?.[idx] || 10000,
    weathercode: hourly.weathercode?.[idx] || 0,
  }));

  // Daily entries (7 days)
  const dailyList = (daily.time || []).map((dayStr, idx) => ({
    date: dayStr,
    dayName: new Date(dayStr).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }),
    tempMax: daily.temperature_2m_max?.[idx],
    tempMin: daily.temperature_2m_min?.[idx],
    precipitation_sum: daily.precipitation_sum?.[idx] || 0,
    windMax: daily.windspeed_10m_max?.[idx],
    uvIndex: daily.uv_index_max?.[idx],
    weathercode: daily.weathercode?.[idx] || 0,
  }));

  const currentSummary = {
    temperature: cw.temperature,
    windspeed: cw.windspeed,
    winddirection: cw.winddirection,
    weathercode: cw.weathercode,
    apparent_temperature: hourly.apparent_temperature?.[0] ?? cw.temperature,
    humidity: hourly.relativehumidity_2m?.[0] ?? 65,
    precipitation: hourly.precipitation?.[0] ?? 0,
    cloudcover: hourly.cloudcover?.[0] ?? 30,
    visibility: hourly.visibility?.[0] ?? 10000,
    windgusts: hourly.windgusts_10m?.[0] ?? cw.windspeed * 1.3,
    pressure: hourly.surface_pressure?.[0] ?? 1013,
  };

  return {
    raw: data,
    current: currentSummary,
    hourly: hourlyList,
    daily: dailyList,
  };
}

/**
 * Fetch African Air Quality (Harmattan, Dust, PM10, PM2.5, AOD)
 */
export async function fetchAirQualityData(lat, lon) {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,dust,aerosol_optical_depth,carbon_monoxide,nitrogen_dioxide&hourly=pm10,dust,aerosol_optical_depth`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const cur = data.current || {};
      return {
        pm10: cur.pm10 ?? 42.0,
        pm2_5: cur.pm2_5 ?? 22.0,
        dust: cur.dust ?? 18.0,
        aerosol_optical_depth: cur.aerosol_optical_depth ?? 0.38,
        co: cur.carbon_monoxide ?? 250,
        hourly: data.hourly || {},
      };
    }
  } catch (err) {
    console.warn('Air quality API failed, using synthetic estimates:', err);
  }
  return {
    pm10: 45.0,
    pm2_5: 24.0,
    dust: 20.0,
    aerosol_optical_depth: 0.4,
    co: 260,
    hourly: {},
  };
}

/**
 * Evaluate Field Operations (UAV, GNSS, Marine)
 * Checks Python backend first, fallbacks to client rules
 */
export async function evaluateOperationalRules(lat, lon, current, hourly) {
  try {
    const res = await fetch('/api/operational-eval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        latitude: lat,
        longitude: lon,
        current_weather: current,
        hourly_forecast: hourly,
      }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // client fallback
  }

  // Client-side fallback evaluator
  const wind = current.windspeed || 0;
  const precip = current.precipitation || 0;
  const cloud = current.cloudcover || 0;
  const temp = current.temperature || 28;
  const apparent = current.apparent_temperature || temp;
  const code = current.weathercode || 0;

  // 1. UAV Drone Evaluation
  let uavStatus = 'GO';
  let uavScore = 100;
  const uavReasons = [];
  if (wind > 36) {
    uavStatus = 'NO-GO';
    uavScore -= 50;
    uavReasons.push(`Excessive wind (${wind.toFixed(1)} km/h > 36 km/h / 10 m/s limit) threatens drone motor thrust and gimbal stability.`);
  } else if (wind > 20) {
    uavStatus = 'CAUTION';
    uavScore -= 20;
    uavReasons.push(`Moderate wind (${wind.toFixed(1)} km/h) will accelerate battery depletion.`);
  }
  if (precip > 0.1 || [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code)) {
    uavStatus = 'NO-GO';
    uavScore -= 60;
    uavReasons.push('Active precipitation or convective storm cell detected. High moisture hazard for UAV electronics & camera optics.');
  }
  if (cloud > 85 && uavStatus === 'GO') {
    uavStatus = 'CAUTION';
    uavScore -= 15;
    uavReasons.push('Heavy cloud overcast creates diffuse lighting and poor radiometric contrast for orthomosaic stitching.');
  }

  // 2. GNSS Cadastral Evaluation
  let gnssStatus = 'GO';
  let gnssScore = 100;
  const gnssReasons = [];
  if ([95, 96, 99].includes(code)) {
    gnssStatus = 'NO-GO';
    gnssScore = 0;
    gnssReasons.push('CRITICAL: Thunderstorm / lightning hazard! 2m carbon fiber GNSS rover poles and tripods act as lightning attractors. Cease field surveying immediately.');
  } else if (precip > 3) {
    gnssStatus = 'NO-GO';
    gnssScore -= 45;
    gnssReasons.push(`Heavy rain (${precip.toFixed(1)} mm/h) degrades Total Station EDM infrared signal return and causes tripod settlement in wet soil.`);
  } else if (apparent > 38 || temp > 37) {
    gnssStatus = 'CAUTION';
    gnssScore -= 30;
    gnssReasons.push(`Severe thermal stress (${apparent.toFixed(1)}°C heat index). High instrument thermal expansion and surveyor heat exhaustion risk.`);
  }

  // 3. Marine Offshore Logistics
  let marineStatus = 'GO';
  let marineScore = 100;
  const marineReasons = [];
  if ([95, 96, 99].includes(code)) {
    marineStatus = 'NO-GO';
    marineScore -= 40;
    marineReasons.push('Line squall / marine thunderstorm warning along Gulf of Guinea transit lanes.');
  }
  if (wind > 40) {
    marineStatus = 'NO-GO';
    marineScore -= 40;
    marineReasons.push(`Brisk marine gale (${wind.toFixed(1)} km/h). Prohibits small hydrographic survey launch deployments.`);
  } else if (wind > 25) {
    marineStatus = 'CAUTION';
    marineScore -= 20;
    marineReasons.push(`Moderate sea breeze (${wind.toFixed(1)} km/h) creates surface chop; multibeam acoustic heave filtering required.`);
  }

  return {
    uav: {
      mode: 'UAV / Drone Photogrammetry',
      status: uavStatus,
      readiness_score: Math.max(0, uavScore),
      limiting_factors: uavReasons.length ? uavReasons : ['No flight operational hazards detected.'],
      recommendation: uavStatus === 'GO' ? 'Optimal conditions for high-resolution aerial mapping and drone LiDAR.' : uavStatus === 'CAUTION' ? 'Fly with caution. Shorten flight plans for safe battery reserve.' : 'Ground all flight operations until convective activity clears.',
      flight_window_forecast: [],
      parameters: {
        wind_speed_kmh: wind,
        precipitation_mm: precip,
        cloud_cover_pct: cloud,
      },
    },
    gnss: {
      mode: 'GNSS & Cadastral Field Survey',
      status: gnssStatus,
      readiness_score: Math.max(0, gnssScore),
      limiting_factors: gnssReasons.length ? gnssReasons : ['Clear atmospheric channel, low refraction risk.'],
      recommendation: gnssStatus === 'GO' ? 'Nominal satellite geometry and geodetic conditions.' : 'Apply short sight-lines and mandatory hydration breaks.',
      parameters: {
        temperature_c: temp,
        apparent_temp_c: apparent,
        precipitation_mm: precip,
      },
    },
    marine: {
      mode: 'Offshore Logistics & Hydrographic Survey',
      status: marineStatus,
      readiness_score: Math.max(0, marineScore),
      limiting_factors: marineReasons.length ? marineReasons : ['Favorable Gulf of Guinea sea state, calm transit window.'],
      recommendation: marineStatus === 'GO' ? 'Normal marine transit and hydrographic survey operations permitted.' : 'Restrict personnel transfer basket lifts; maintain vessel standby.',
      parameters: {
        wind_speed_kmh: wind,
      },
    },
    summary: {
      uav_status: uavStatus,
      gnss_status: gnssStatus,
      marine_status: marineStatus,
    },
  };
}

/**
 * African Hazards & Overlays (Harmattan, Flood Index, ITCZ)
 */
export async function fetchAfricanHazards(lat, lon, airQuality, weather) {
  try {
    const res = await fetch('/api/african-hazards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latitude: lat, longitude: lon }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // client fallback
  }

  // Client calculation
  const pm10 = airQuality.pm10 || 40;
  const aod = airQuality.aerosol_optical_depth || 0.35;
  const dust = airQuality.dust || 20;

  let harmattanLevel = 'CLEAR MARITIME / CLEAN AIR';
  let harmattanColor = '#22c55e';
  let harmattanVis = 'Excellent (> 10 km). Optimal crisp sky.';
  let harmattanAdvice = 'Superb contrast for multispectral, RGB, and satellite ground truthing.';

  if (pm10 > 250 || aod > 1.2 || dust > 150) {
    harmattanLevel = 'CRITICAL HARMATTAN DUST STORM';
    harmattanColor = '#ef4444';
    harmattanVis = 'Severe (< 1000m). Major flight cancellations, high optical scattering.';
    harmattanAdvice = 'SUSPEND all aerial mapping and UAV flights. Laser scanner (LiDAR) returns will suffer intense aerosol attenuation.';
  } else if (pm10 > 120 || aod > 0.7 || dust > 70) {
    harmattanLevel = 'MODERATE TO HEAVY HARMATTAN HAZE';
    harmattanColor = '#f97316';
    harmattanVis = 'Moderate (1 - 4 km). Milky skies, severe color desaturation.';
    harmattanAdvice = 'Photogrammetry will require heavy post-process histogram stretching and dehazing.';
  } else if (pm10 > 50 || aod > 0.4) {
    harmattanLevel = 'LIGHT SEASONAL HAZE';
    harmattanColor = '#eab308';
    harmattanVis = 'Mild (4 - 8 km). Slight atmospheric scattering.';
    harmattanAdvice = 'Acceptable survey conditions with polarizing lens filter.';
  }

  // Flood index calculation
  const isLagos = lat >= 6.25 && lat <= 6.65 && lon >= 3.15 && lon <= 3.85;
  const isDelta = lat >= 4.2 && lat <= 5.85 && lon >= 5.0 && lon <= 7.5;
  let floodScore = isLagos ? 40 : isDelta ? 35 : 15;
  const precipDaily = weather?.daily?.[0]?.precipitation_sum || 5.0;
  floodScore += Math.min(50, precipDaily * 2.5);

  let floodCat = 'LOW FLOOD RISK';
  let floodColor = '#22c55e';
  if (floodScore > 65) {
    floodCat = 'CRITICAL FLOOD ALERT';
    floodColor = '#ef4444';
  } else if (floodScore > 40) {
    floodCat = 'MODERATE FLOOD WATCH';
    floodColor = '#f97316';
  }

  // ITCZ
  const windDir = weather?.current?.winddirection || 210;
  let itczRegime = 'Southwest Monsoon Flow (Maritime Tropical Air Mass)';
  let itczOrigin = 'Atlantic Ocean / Gulf of Guinea';
  let itczChar = 'Moist, high relative humidity, cumulus cloud development, frequent afternoon squalls.';
  if (windDir >= 10 && windDir <= 100) {
    itczRegime = 'Northeast Trade Winds / Harmattan (Continental Air Mass)';
    itczOrigin = 'Sahara Desert / Chad Basin';
    itczChar = 'Extremely dry, dusty, low dew-point, high diurnal temperature swing.';
  }

  return {
    harmattan_tracker: {
      status_level: harmattanLevel,
      color_code: harmattanColor,
      metrics: {
        pm10_ug_m3: pm10,
        pm2_5_ug_m3: airQuality.pm2_5 || 20,
        aerosol_optical_depth_550nm: aod,
        dust_mass_ug_m3: dust,
      },
      visibility_impact: harmattanVis,
      survey_geospatial_advice: harmattanAdvice,
    },
    flood_vulnerability: {
      zone_classification: isLagos ? 'Lagos Coastal Barrier Island / Lagoon Basin' : isDelta ? 'Niger Delta Mangrove Creek / Floodplain' : 'Inland Continental Watershed',
      flood_risk_score: Math.round(floodScore),
      risk_category: floodCat,
      color_code: floodColor,
      parameters: {
        cumulative_24h_precip_mm: precipDaily,
        soil_moisture_saturation: 0.34,
        is_coastal_lowland: isLagos || isDelta,
      },
      field_engineering_action: floodScore > 50 ? 'Survey equipment must be elevated above flood inundation levels; creek transport advised.' : 'Survey corridors fully accessible with normal vehicle fleet.',
    },
    itcz_regime: {
      regime_name: itczRegime,
      wind_bearing_deg: windDir,
      wind_speed_kmh: weather?.current?.windspeed || 14,
      air_mass_origin: itczOrigin,
      characteristics: itczChar,
    },
  };
}

/**
 * WMO Weather Code interpreter
 */
export function getWeatherDescription(code) {
  const codes = {
    0: { label: 'Clear Sky', icon: 'Sun', color: 'text-amber-400' },
    1: { label: 'Mainly Clear', icon: 'SunMedium', color: 'text-amber-300' },
    2: { label: 'Partly Cloudy', icon: 'CloudSun', color: 'text-sky-300' },
    3: { label: 'Overcast', icon: 'Cloud', color: 'text-slate-400' },
    45: { label: 'Foggy / Harmattan Haze', icon: 'CloudFog', color: 'text-amber-200' },
    48: { label: 'Depositing Rime Fog', icon: 'CloudFog', color: 'text-amber-200' },
    51: { label: 'Light Drizzle', icon: 'CloudDrizzle', color: 'text-cyan-300' },
    53: { label: 'Moderate Drizzle', icon: 'CloudDrizzle', color: 'text-cyan-400' },
    55: { label: 'Dense Drizzle', icon: 'CloudRain', color: 'text-blue-400' },
    61: { label: 'Slight Rain', icon: 'CloudRain', color: 'text-blue-400' },
    63: { label: 'Moderate Rain', icon: 'CloudRain', color: 'text-blue-500' },
    65: { label: 'Heavy Tropical Downpour', icon: 'CloudRainWind', color: 'text-blue-600' },
    80: { label: 'Rain Showers', icon: 'CloudRain', color: 'text-indigo-400' },
    81: { label: 'Heavy Showers', icon: 'CloudRainWind', color: 'text-indigo-500' },
    82: { label: 'Violent Showers', icon: 'CloudLightning', color: 'text-purple-500' },
    95: { label: 'Thunderstorm', icon: 'CloudLightning', color: 'text-yellow-400' },
    96: { label: 'Thunderstorm with Hail', icon: 'CloudLightning', color: 'text-yellow-500' },
    99: { label: 'Severe Squall Line Storm', icon: 'Zap', color: 'text-red-500' },
  };
  return codes[code] || { label: 'Clear Sky', icon: 'Sun', color: 'text-amber-400' };
}
