"""
FastAPI Server for African Geospatial & Field-Operations Weather Intelligence Platform
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, model_validator
from typing import Dict, Any, List, Optional
import requests
import json

from backend.geodesy import (
    transform_all_coordinates,
    calculate_utm,
    calculate_nigerian_belts,
    to_dms
)
from backend.decision_engine import (
    get_overall_operational_assessment,
    evaluate_uav_photogrammetry,
    evaluate_gnss_cadastral_survey,
    evaluate_marine_offshore_logistics
)
from backend.african_hazards import (
    analyze_harmattan_dust,
    calculate_urban_coastal_flood_index,
    detect_itcz_wind_regime
)
from backend.corridor_profiler import (
    PRESET_CORRIDORS,
    interpolate_corridor_points,
    haversine_distance_km
)

app = FastAPI(
    title="African Field-Operations & GIS Weather Intelligence API",
    description="Geodetic coordinate transformations, Go/No-Go field operational decision engine, African hazard overlays, and corridor profiler.",
    version="2.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Models
class CoordinateRequest(BaseModel):
    latitude: Optional[float] = Field(None, description="Latitude in decimal degrees", example=6.4281)
    longitude: Optional[float] = Field(None, description="Longitude in decimal degrees", example=3.4219)
    lat: Optional[float] = Field(None, description="Latitude alias")
    lon: Optional[float] = Field(None, description="Longitude alias")

    @model_validator(mode="after")
    def resolve_lat_lon(self):
        if self.latitude is None and self.lat is not None:
            self.latitude = self.lat
        if self.longitude is None and self.lon is not None:
            self.longitude = self.lon
        if self.latitude is None or self.longitude is None:
            raise ValueError("Coordinates required: provide latitude and longitude (or lat and lon).")
        return self

class OperationalEvalRequest(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    current_weather: Optional[Dict[str, Any]] = None
    hourly_forecast: Optional[List[Dict[str, Any]]] = None
    marine_data: Optional[Dict[str, Any]] = None

    @model_validator(mode="after")
    def resolve_lat_lon(self):
        if self.latitude is None and self.lat is not None:
            self.latitude = self.lat
        if self.longitude is None and self.lon is not None:
            self.longitude = self.lon
        if self.latitude is None or self.longitude is None:
            raise ValueError("Coordinates required: provide latitude and longitude (or lat and lon).")
        return self

class CorridorRequest(BaseModel):
    corridor_key: Optional[str] = "lagos_portharcourt"
    custom_waypoints: Optional[List[Dict[str, Any]]] = None
    sampling_interval_km: Optional[float] = 45.0

@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "service": "African GIS & Weather Intelligence Platform",
        "engine_version": "2.0.0",
        "supported_projections": ["WGS84", "UTM Africa (Zones 28N-37N)", "Minna Datum Nigeria (West/Mid/East Belts)"]
    }

@app.post("/api/transform")
def transform_coords(req: CoordinateRequest):
    """
    Transforms WGS84 coordinates into:
    - Degrees-Minutes-Seconds (DMS)
    - Africa UTM Zone, Easting, Northing, EPSG
    - Minna Datum on Clarke 1880 Ellipsoid with Nigeria West, Mid, and East Belts
    """
    try:
        results = transform_all_coordinates(req.latitude, req.longitude)
        return results
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/operational-eval")
def evaluate_operations(req: OperationalEvalRequest):
    """
    Runs rule-based Go / Caution / No-Go evaluations for:
    - UAV Photogrammetry & Drone LiDAR
    - GNSS RTK / Total Station Surveys
    - Marine / Offshore Gulf of Guinea Logistics
    """
    current = req.current_weather or {}
    hourly = req.hourly_forecast or []
    marine = req.marine_data or {}

    # If weather was not supplied, fetch live from Open-Meteo
    if not current:
        try:
            url = f"https://api.open-meteo.com/v1/forecast?latitude={req.latitude}&longitude={req.longitude}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,apparent_temperature,precipitation,weathercode,cloudcover,windspeed_10m,windgusts_10m,visibility"
            res = requests.get(url, timeout=5)
            if res.ok:
                data = res.json()
                cw = data.get("current_weather", {})
                current = {
                    "temperature": cw.get("temperature", 28.0),
                    "apparent_temperature": cw.get("temperature", 28.0),
                    "windspeed": cw.get("windspeed", 12.0),
                    "windgusts": cw.get("windspeed", 12.0) * 1.3,
                    "precipitation": 0.0,
                    "cloudcover": 30.0,
                    "visibility": 10000.0,
                    "weathercode": cw.get("weathercode", 0)
                }
                # format hourly
                h_data = data.get("hourly", {})
                times = h_data.get("time", [])[:12]
                hourly = []
                for idx, t in enumerate(times):
                    hourly.append({
                        "time": t,
                        "windspeed": h_data.get("windspeed_10m", [12])[idx],
                        "precipitation": h_data.get("precipitation", [0])[idx],
                        "cloudcover": h_data.get("cloudcover", [30])[idx]
                    })
        except Exception:
            pass

    eval_result = get_overall_operational_assessment(current, hourly, marine)
    return eval_result

@app.post("/api/african-hazards")
def get_african_hazards(req: CoordinateRequest):
    """
    Computes:
    - Harmattan dust plume concentration & visibility attenuation
    - Urban coastal flood & watershed vulnerability index
    - ITCZ wind convergence regime
    """
    # Fetch live air quality and weather
    aq_data = {}
    weather_data = {}
    wind_dir = 210.0
    wind_spd = 14.0

    try:
        # Air quality
        aq_url = f"https://air-quality-api.open-meteo.com/v1/air-quality?latitude={req.latitude}&longitude={req.longitude}&current=pm10,pm2_5,dust,aerosol_optical_depth"
        aq_res = requests.get(aq_url, timeout=5)
        if aq_res.ok:
            aq_current = aq_res.json().get("current", {})
            aq_data = {
                "pm10": aq_current.get("pm10", 35.0),
                "pm2_5": aq_current.get("pm2_5", 18.0),
                "dust": aq_current.get("dust", 15.0),
                "aerosol_optical_depth": aq_current.get("aerosol_optical_depth", 0.3)
            }
        
        # Weather
        w_url = f"https://api.open-meteo.com/v1/forecast?latitude={req.latitude}&longitude={req.longitude}&current_weather=true&daily=precipitation_sum"
        w_res = requests.get(w_url, timeout=5)
        if w_res.ok:
            w_json = w_res.json()
            cw = w_json.get("current_weather", {})
            wind_dir = cw.get("winddirection", 210.0)
            wind_spd = cw.get("windspeed", 14.0)
            daily_precip = w_json.get("daily", {}).get("precipitation_sum", [10.0])[0]
            weather_data = {"precipitation_24h": daily_precip, "soil_moisture": 0.35}
    except Exception:
        pass

    harmattan = analyze_harmattan_dust(aq_data)
    flood = calculate_urban_coastal_flood_index(req.latitude, req.longitude, weather_data)
    itcz = detect_itcz_wind_regime(req.latitude, req.longitude, wind_dir, wind_spd)

    return {
        "harmattan_tracker": harmattan,
        "flood_vulnerability": flood,
        "itcz_regime": itcz
    }

@app.get("/api/corridors")
def list_preset_corridors():
    """Lists predefined African infrastructure & energy corridors."""
    return PRESET_CORRIDORS

@app.post("/api/corridor-profile")
def sample_corridor(req: CorridorRequest):
    """
    Generates waypoint stations along a chosen energy/survey corridor,
    including distance chainage and geodetic coordinates.
    """
    waypoints = []
    corridor_title = "Custom User Vector"
    
    if req.custom_waypoints and len(req.custom_waypoints) >= 2:
        waypoints = req.custom_waypoints
        corridor_title = "Custom Field Survey Alignment"
    elif req.corridor_key in PRESET_CORRIDORS:
        preset = PRESET_CORRIDORS[req.corridor_key]
        waypoints = preset["waypoints"]
        corridor_title = preset["name"]
    else:
        preset = PRESET_CORRIDORS["lagos_portharcourt"]
        waypoints = preset["waypoints"]
        corridor_title = preset["name"]

    interval = req.sampling_interval_km or 40.0
    stations = interpolate_corridor_points(waypoints, interval)

    # Enrich each station with geodetic info
    enriched = []
    for s in stations:
        utm = calculate_utm(s["lat"], s["lon"])
        minna = calculate_nigerian_belts(s["lat"], s["lon"])
        enriched.append({
            **s,
            "utm_zone": utm["zone_string"],
            "utm_easting": utm["easting"],
            "utm_northing": utm["northing"],
            "minna_belt": minna["recommended_belt"],
            "minna_easting": minna["recommended_coords"]["easting"],
            "minna_northing": minna["recommended_coords"]["northing"]
        })

    return {
        "corridor_name": corridor_title,
        "total_stations": len(enriched),
        "total_distance_km": enriched[-1]["chainage_km"] if enriched else 0.0,
        "stations": enriched
    }

@app.post("/api/export-gis")
def export_gis_data(payload: Dict[str, Any]):
    """
    Exports points as standardized GeoJSON FeatureCollection formatted
    with attributes for direct loading into QGIS or ArcGIS Pro.
    """
    lat = payload.get("latitude", 6.4281)
    lon = payload.get("longitude", 3.4219)
    name = payload.get("location_name", "Survey Station")
    weather = payload.get("weather", {})
    transforms = transform_all_coordinates(lat, lon)

    geojson_feature = {
        "type": "FeatureCollection",
        "name": f"Survey_Weather_Observation_{name.replace(' ', '_')}",
        "crs": {
            "type": "name",
            "properties": {"name": "urn:ogc:def:crs:OGC:1.3:CRS84"}
        },
        "features": [
            {
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [lon, lat]
                },
                "properties": {
                    "Station_Name": name,
                    "WGS84_Lat": lat,
                    "WGS84_Lon": lon,
                    "DMS_Latitude": transforms["wgs84"]["dms_latitude"],
                    "DMS_Longitude": transforms["wgs84"]["dms_longitude"],
                    "UTM_Zone": transforms["utm"]["zone_string"],
                    "UTM_Easting_m": transforms["utm"]["easting"],
                    "UTM_Northing_m": transforms["utm"]["northing"],
                    "UTM_EPSG": transforms["utm"]["epsg"],
                    "Minna_Recommended_Belt": transforms["nigerian_minna"]["recommended_belt"],
                    "Minna_Easting_m": transforms["nigerian_minna"]["recommended_coords"]["easting"],
                    "Minna_Northing_m": transforms["nigerian_minna"]["recommended_coords"]["northing"],
                    "Minna_EPSG": transforms["nigerian_minna"]["recommended_epsg"],
                    "Temperature_C": weather.get("temperature"),
                    "Humidity_Pct": weather.get("humidity"),
                    "Wind_Speed_kmh": weather.get("windspeed"),
                    "Operational_UAV_Status": payload.get("uav_status", "GO"),
                    "Operational_GNSS_Status": payload.get("gnss_status", "GO"),
                    "Export_Source": "African GIS & Weather Intelligence Platform"
                }
            }
        ]
    }
    return geojson_feature

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
