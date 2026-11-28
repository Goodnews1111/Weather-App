"""
Field & Offshore 'Go / No-Go' Operational Window Decision Engine

Provides rule-based readiness evaluation for:
1. UAV / Drone Photogrammetry & LiDAR Surveys
2. GNSS Cadastral & Geodetic Field Surveys
3. Offshore & Marine Logistics (Gulf of Guinea / Niger Delta)
"""

from typing import Dict, Any, List

def evaluate_uav_photogrammetry(current: Dict[str, Any], hourly: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Evaluates UAV / Drone survey suitability.
    Rules:
    - Wind Speed: <= 20 km/h (GO), 20-36 km/h (Marginal caution), > 36 km/h (10 m/s) (NO-GO)
    - Wind Gusts: > 45 km/h (NO-GO)
    - Precipitation: > 0.0 mm/h (NO-GO - lens spotting, electrical short)
    - Visibility: < 5000 m (NO-GO - BVLOS/VLOS safety regulations)
    - Cloud cover: > 85% (Marginal - severe shadow banding & radiometric inconsistency)
    """
    wind = current.get("windspeed", 0.0)
    wind_gust = current.get("windgusts", wind * 1.3)
    precip = current.get("precipitation", 0.0)
    cloud_cover = current.get("cloudcover", 20.0)
    visibility = current.get("visibility", 10000.0) # meters
    weather_code = current.get("weathercode", 0)

    reasons = []
    status = "GO"
    score = 100

    # Wind Check
    if wind > 36.0:
        status = "NO-GO"
        score -= 50
        reasons.append(f"Excessive sustained wind ({wind:.1f} km/h > 36 km/h / 10 m/s limit) threatens drone motor thrust and gimbal stability.")
    elif wind > 20.0:
        if status != "NO-GO":
            status = "CAUTION"
        score -= 20
        reasons.append(f"Moderate wind ({wind:.1f} km/h) will increase battery drain and tilt stabilization strain.")

    if wind_gust > 45.0:
        status = "NO-GO"
        score -= 40
        reasons.append(f"Critical wind gusts ({wind_gust:.1f} km/h > 45 km/h) risk aerodynamic stall or loss of control.")

    # Precipitation Check
    if precip > 0.1 or weather_code in [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99]:
        status = "NO-GO"
        score -= 60
        reasons.append(f"Active precipitation ({precip:.1f} mm/h) or convective storm cell detected. High risk of moisture intrusion into payload and optical blurring.")

    # Visibility Check
    if visibility < 5000.0:
        if status != "NO-GO":
            status = "CAUTION" if visibility > 2000.0 else "NO-GO"
        score -= 30
        reasons.append(f"Reduced horizontal visibility ({visibility/1000:.1f} km) violates Visual Line of Sight (VLOS) aviation protocols.")

    # Cloud Cover & Lighting Check
    if cloud_cover > 85.0 and status == "GO":
        status = "CAUTION"
        score -= 15
        reasons.append(f"Dense cloud overcast ({cloud_cover:.0f}%) creates flat diffuse lighting and poor radiometric contrast for photogrammetric reconstruction.")

    score = max(0, min(100, score))
    
    # Analyze upcoming 12 hours for optimal windows
    windows = []
    current_window = None
    for h in hourly[:12]:
        h_wind = h.get("windspeed", 0.0)
        h_precip = h.get("precipitation", 0.0)
        h_cloud = h.get("cloudcover", 30.0)
        h_go = (h_wind <= 25.0 and h_precip <= 0.0 and h_cloud <= 80.0)
        
        if h_go:
            if not current_window:
                current_window = {"start": h.get("time"), "end": h.get("time"), "duration_hrs": 1}
            else:
                current_window["end"] = h.get("time")
                current_window["duration_hrs"] += 1
        else:
            if current_window and current_window["duration_hrs"] >= 2:
                windows.append(current_window)
            current_window = None
    if current_window and current_window["duration_hrs"] >= 2:
        windows.append(current_window)

    recommendation = "Ideal conditions for high-precision UAV photogrammetry and aerial LiDAR."
    if status == "NO-GO":
        recommendation = "Ground all flight operations. Re-evaluate when convective cells disperse and winds drop below 25 km/h."
    elif status == "CAUTION":
        recommendation = "Proceed with caution. Shorten flight legs to preserve battery safety margins; deploy GCP check-points."

    return {
        "mode": "UAV / Drone Photogrammetry",
        "status": status,
        "readiness_score": score,
        "limiting_factors": reasons if reasons else ["No operational flight hazards detected."],
        "recommendation": recommendation,
        "flight_window_forecast": windows,
        "parameters": {
            "wind_speed_kmh": wind,
            "wind_gusts_kmh": wind_gust,
            "precipitation_mm": precip,
            "cloud_cover_pct": cloud_cover,
            "visibility_m": visibility
        }
    }

def evaluate_gnss_cadastral_survey(current: Dict[str, Any], hourly: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Evaluates GNSS RTK / Total Station Geodetic Field Surveys.
    Rules:
    - Lightning / Storm cells: Severe NO-GO (carbon fiber rover pole acts as lightning rod)
    - Extreme Heat Index: > 38°C (Surveyor heat stroke danger, tripod foot thermal expansion)
    - Heavy Rain: > 5 mm/h (EDM optics degradation, prism condensation)
    - Atmospheric Scintillation: High solar radiation + high temperature
    """
    temp = current.get("temperature", 28.0)
    apparent_temp = current.get("apparent_temperature", temp)
    precip = current.get("precipitation", 0.0)
    weather_code = current.get("weathercode", 0)
    humidity = current.get("relativehumidity", 65.0)

    reasons = []
    status = "GO"
    score = 100

    # Electrical storm hazard
    if weather_code in [95, 96, 99]:
        status = "NO-GO"
        score = 0
        reasons.append("CRITICAL: Thunderstorm / lightning detected! 2-meter carbon fiber GNSS rover poles and metal tripods represent deadly lightning hazards. Cease outdoor work immediately.")
    
    # Heavy Rain
    elif precip > 3.0:
        status = "NO-GO"
        score -= 45
        reasons.append(f"Heavy rain ({precip:.1f} mm/h) interferes with Total Station EDM infrared signal return and causes tripod settlement in soft soil.")
    elif precip > 0.2:
        if status != "NO-GO":
            status = "CAUTION"
        score -= 20
        reasons.append("Light precipitation requires waterproof field book protection and prism lens drying.")

    # Heat Stress & Thermal Drift
    if apparent_temp > 38.0 or temp > 37.0:
        status = "CAUTION" if status != "NO-GO" else "NO-GO"
        score -= 30
        reasons.append(f"Severe heat index ({apparent_temp:.1f}°C). Instrument thermal drift may affect collimation; crew heat stress protocols required (mandatory hydration breaks).")

    # High humidity + temperature (atmospheric refraction error in levelling)
    if humidity > 85.0 and temp > 30.0:
        score -= 15
        reasons.append("High atmospheric humidity and temperature gradient will induce optical shimmer / refraction error in long-distance leveling runs.")

    score = max(0, min(100, score))
    recommendation = "Standard geodetic surveying conditions. Maintain regular GNSS base-station health checks."
    if status == "NO-GO":
        recommendation = "Suspend field surveying. Seek shelter from lightning or torrential downpours."
    elif status == "CAUTION":
        recommendation = "Apply shorter sight lines for optical instruments and schedule frequent crew hydration breaks."

    return {
        "mode": "GNSS & Cadastral Field Survey",
        "status": status,
        "readiness_score": score,
        "limiting_factors": reasons if reasons else ["Clear atmospheric channel, low refraction risk."],
        "recommendation": recommendation,
        "parameters": {
            "temperature_c": temp,
            "apparent_temp_c": apparent_temp,
            "precipitation_mm": precip,
            "humidity_pct": humidity,
            "lightning_hazard": weather_code in [95, 96, 99]
        }
    }

def evaluate_marine_offshore_logistics(current: Dict[str, Any], marine_data: Dict[str, Any] = None) -> Dict[str, Any]:
    """
    Evaluates Offshore / Marine Logistics & Hydrographic Survey (Gulf of Guinea / Niger Delta).
    Rules:
    - Significant Wave Height: < 1.5m (GO), 1.5 - 2.5m (Marginal caution for crew transfers), > 2.5m (NO-GO)
    - Wind Speed: < 30 km/h (GO), 30 - 45 km/h (Caution), > 45 km/h (NO-GO)
    - Squall lines (convective storm fronts common in Gulf of Guinea)
    """
    marine_data = marine_data or {}
    wave_height = marine_data.get("wave_height", 1.1) # meters
    wave_period = marine_data.get("wave_period", 8.5) # seconds
    wind_speed = current.get("windspeed", 18.0)
    weather_code = current.get("weathercode", 0)

    reasons = []
    status = "GO"
    score = 100

    if wave_height > 2.5:
        status = "NO-GO"
        score -= 50
        reasons.append(f"Rough sea state (Significant Wave Height {wave_height:.1f} m > 2.5 m limit). Prohibits crew basket transfers and small survey boat launching.")
    elif wave_height > 1.6:
        status = "CAUTION"
        score -= 25
        reasons.append(f"Moderate swell ({wave_height:.1f} m, {wave_period:.1f}s period). Crew transfer boat operations require dynamic positioning and motion compensator.")

    if wind_speed > 45.0:
        status = "NO-GO"
        score -= 40
        reasons.append(f"Gale-force marine winds ({wind_speed:.1f} km/h). Severe vessel roll and multibeam sonar acoustic noise.")
    elif wind_speed > 30.0:
        if status != "NO-GO":
            status = "CAUTION"
        score -= 20
        reasons.append(f"Brisk offshore wind ({wind_speed:.1f} km/h). May degrade single-beam / multibeam sonar bathymetry resolution.")

    if weather_code in [95, 96, 99]:
        status = "NO-GO"
        score -= 40
        reasons.append("Line squall / marine thunderstorm warning along the Bight of Benin / Bonny Estuary corridor.")

    score = max(0, min(100, score))
    recommendation = "Normal marine transit and hydrographic survey operations permitted."
    if status == "NO-GO":
        recommendation = "Halt offshore personnel transfers and marine geophysical operations. Maintain vessel standby."
    elif status == "CAUTION":
        recommendation = "Deploy heave compensators for echo-sounders; restrict deck crane lifts."

    return {
        "mode": "Offshore Logistics & Hydrographic Survey",
        "status": status,
        "readiness_score": score,
        "limiting_factors": reasons if reasons else ["Favorable Gulf of Guinea sea state, minimal swell."],
        "recommendation": recommendation,
        "parameters": {
            "wave_height_m": wave_height,
            "wave_period_s": wave_period,
            "wind_speed_kmh": wind_speed,
            "squall_hazard": weather_code in [95, 96, 99]
        }
    }

def get_overall_operational_assessment(current: Dict[str, Any], hourly: List[Dict[str, Any]], marine: Dict[str, Any] = None) -> Dict[str, Any]:
    uav = evaluate_uav_photogrammetry(current, hourly)
    gnss = evaluate_gnss_cadastral_survey(current, hourly)
    marine_eval = evaluate_marine_offshore_logistics(current, marine)
    
    return {
        "uav": uav,
        "gnss": gnss,
        "marine": marine_eval,
        "summary": {
            "uav_status": uav["status"],
            "gnss_status": gnss["status"],
            "marine_status": marine_eval["status"],
            "best_window": uav["flight_window_forecast"][0] if uav["flight_window_forecast"] else None
        }
    }
