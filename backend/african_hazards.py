"""
African-Specific Environmental & Spatial GIS Overlays Engine
1. Harmattan Dust & Aerosol Plume Tracker (AOD / PM10 / PM2.5 / Saharan Dust Mass)
2. Urban Coastal Flood & Watershed Vulnerability Index (Lagos, Lekki, Niger Delta, Port Harcourt)
3. ITCZ (Intertropical Convergence Zone) Wind Regime & Monsoon Boundary Detector
"""

from typing import Dict, Any, List

def analyze_harmattan_dust(air_quality_data: Dict[str, Any] = None) -> Dict[str, Any]:
    """
    Evaluates Harmattan dust intrusion from the Bodélé Depression & Sahara desert.
    Metrics:
    - PM10 concentration (ug/m3)
    - PM2.5 concentration (ug/m3)
    - Aerosol Optical Depth (AOD at 550nm)
    - Dust mass concentration
    - Impact on horizontal visibility and aerial photogrammetry contrast
    """
    aq = air_quality_data or {}
    pm10 = aq.get("pm10", 38.0) # ug/m3
    pm2_5 = aq.get("pm2_5", 19.0)
    aod = aq.get("aerosol_optical_depth", 0.35)
    dust = aq.get("dust", 22.0)

    # Classify severity
    if pm10 > 250 or aod > 1.2 or dust > 150:
        level = "CRITICAL HARMATTAN DUST STORM"
        color = "#ef4444" # red
        visibility_impact = "Severe (< 1000m). Major flight cancellations, high optical scattering."
        survey_advice = "SUSPEND all aerial mapping and UAV flights. Laser scanner (LiDAR) returns will suffer intense aerosol attenuation."
    elif pm10 > 120 or aod > 0.7 or dust > 70:
        level = "MODERATE TO HEAVY HARMATTAN HAZE"
        color = "#f97316" # orange
        visibility_impact = "Moderate (1 - 4 km). Milky skies, severe color desaturation."
        survey_advice = "Photogrammetry will require heavy post-process histogram stretching and dehazing. Keep drone altitude under 100m AGL."
    elif pm10 > 50 or aod > 0.4:
        level = "LIGHT SEASONAL HAZE"
        color = "#eab308" # yellow
        visibility_impact = "Mild (4 - 8 km). Slight atmospheric scattering."
        survey_advice = "Acceptable survey conditions with polarizing lens filter."
    else:
        level = "CLEAR MARITIME / CLEAN AIR"
        color = "#22c55e" # green
        visibility_impact = "Excellent (> 10 km). Optimal crisp sky."
        survey_advice = "Superb contrast for multispectral, RGB, and satellite ground truthing."

    return {
        "status_level": level,
        "color_code": color,
        "metrics": {
            "pm10_ug_m3": round(pm10, 1),
            "pm2_5_ug_m3": round(pm2_5, 1),
            "aerosol_optical_depth_550nm": round(aod, 2),
            "dust_mass_ug_m3": round(dust, 1)
        },
        "visibility_impact": visibility_impact,
        "survey_geospatial_advice": survey_advice
    }

def calculate_urban_coastal_flood_index(lat: float, lon: float, weather_data: Dict[str, Any] = None) -> Dict[str, Any]:
    """
    Calculates flood risk for low-lying West African coastal cities and delta watersheds:
    - Lagos (Lekki Peninsula, Victoria Island, Ajegunle, Makoko, Ikoyi)
    - Niger Delta (Port Harcourt, Warri, Bonny Island, Brass, Yenagoa)
    - Accra (Odaw basin), Cotonou, Douala
    Evaluates:
    - 24-hr cumulative precipitation
    - Elevation vulnerability (near sea-level 0-5m)
    - Tidal storm surge potential
    """
    w = weather_data or {}
    precip_24h = w.get("precipitation_24h", 12.0) # mm
    soil_moisture = w.get("soil_moisture", 0.32) # m3/m3
    
    # Check if in known high-risk coastal or delta polygon
    # Lagos coastal corridor: lat 6.3 - 6.6, lon 3.1 - 3.8
    # Niger Delta corridor: lat 4.2 - 5.8, lon 5.0 - 7.5
    is_lagos_coastal = (6.25 <= lat <= 6.65 and 3.15 <= lon <= 3.85)
    is_niger_delta = (4.20 <= lat <= 5.85 and 5.00 <= lon <= 7.50)
    is_coastal_zone = is_lagos_coastal or is_niger_delta or (lat < 6.8 and abs(lon) < 15.0 and lat > 3.9)

    # Base risk score
    risk_score = 15
    if is_lagos_coastal:
        risk_score += 25
        zone_label = "Lagos Coastal Barrier Island / Lagoon Basin (High Subsidence & Tide Susceptibility)"
    elif is_niger_delta:
        risk_score += 25
        zone_label = "Niger Delta Mangrove Creek / Lowland Floodplain"
    elif is_coastal_zone:
        risk_score += 15
        zone_label = "Gulf of Guinea Littoral Zone"
    else:
        zone_label = "Inland Continental Watershed"

    # Add precipitation weighting
    if precip_24h > 60:
        risk_score += 45
    elif precip_24h > 35:
        risk_score += 30
    elif precip_24h > 15:
        risk_score += 15

    # Add soil moisture saturation weighting
    if soil_moisture > 0.40:
        risk_score += 15
    elif soil_moisture > 0.30:
        risk_score += 8

    risk_score = min(100, risk_score)

    if risk_score > 65:
        risk_category = "CRITICAL FLOOD ALERT"
        color = "#ef4444"
        action = "Severe inundation expected in drainage channels and access roads. Survey equipment must be relocated to elevated staging platforms."
    elif risk_score > 40:
        risk_category = "MODERATE FLOOD WATCH"
        color = "#f97316"
        action = "Ponding on unpaved right-of-ways; avoid benchmark monuments situated in swamp depressions."
    else:
        risk_category = "LOW FLOOD RISK"
        color = "#22c55e"
        action = "Standard watershed runoff conditions. Survey routes fully accessible."

    return {
        "zone_classification": zone_label,
        "flood_risk_score": risk_score,
        "risk_category": risk_category,
        "color_code": color,
        "parameters": {
            "cumulative_24h_precip_mm": round(precip_24h, 1),
            "soil_moisture_saturation": round(soil_moisture, 2),
            "is_coastal_lowland": is_coastal_zone
        },
        "field_engineering_action": action
    }

def detect_itcz_wind_regime(lat: float, lon: float, wind_direction: float, wind_speed: float) -> Dict[str, Any]:
    """
    Detects whether the location is dominated by:
    1. West African Monsoon (WAM) - Southwesterly moist maritime air from Gulf of Guinea (bearing 180° - 250°)
    2. Northeast Trade Winds (Harmattan) - Northeasterly dry continental air from Sahara (bearing 020° - 070°)
    3. Convective Squall Line Zone (ITCZ Discontinuity front)
    """
    deg = wind_direction % 360
    
    if 160 <= deg <= 270:
        regime = "Southwest Monsoon Flow (Maritime Tropical Air Mass)"
        characteristics = "Moist, high relative humidity, cumulus cloud development, frequent afternoon squalls."
        origin = "Atlantic Ocean / Gulf of Guinea"
    elif 10 <= deg <= 100:
        regime = "Northeast Trade Winds / Harmattan (Continental Air Mass)"
        characteristics = "Extremely dry, dusty, low dew-point, high diurnal temperature swing."
        origin = "Sahara Desert / Chad Basin"
    else:
        regime = "Transitional ITCZ Convergence Zone"
        characteristics = "Variable winds, shear lines, elevated convective instability."
        origin = "ITD (Inter-Tropical Discontinuity) Boundary"

    return {
        "regime_name": regime,
        "wind_bearing_deg": round(deg, 1),
        "wind_speed_kmh": round(wind_speed, 1),
        "air_mass_origin": origin,
        "characteristics": characteristics
    }
