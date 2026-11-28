"""
Linear Corridor Weather Profiler & Waypoint Sampler
Designed for:
- Pipeline Right-Of-Ways (ROW) e.g., Escravos-Lagos Pipeline (ELPS), Trans-Niger Pipeline (TNP)
- Highway Logistics Corridors (Lagos - Benin City - Port Harcourt - Calabar)
- Power Transmission Line Survey Corridors (Abuja - Kaduna - Kano)
"""

import math
from typing import Dict, Any, List

# Predefined key African operational corridors with coordinates
PRESET_CORRIDORS = {
    "lagos_portharcourt": {
        "name": "Lagos to Port Harcourt (Niger Delta Coastal Energy Corridor)",
        "waypoints": [
            {"name": "Lagos (Victoria Island)", "lat": 6.4281, "lon": 3.4219},
            {"name": "Sagamu Interchange", "lat": 6.8400, "lon": 3.6300},
            {"name": "Ore Junction", "lat": 6.7450, "lon": 4.8760},
            {"name": "Benin City Hub", "lat": 6.3350, "lon": 5.6037},
            {"name": "Sapele Crossing", "lat": 5.8941, "lon": 5.6767},
            {"name": "Warri Oil Hub", "lat": 5.5160, "lon": 5.7500},
            {"name": "Ughelli Delta Basin", "lat": 5.5002, "lon": 5.9995},
            {"name": "Ahoada Terminal", "lat": 5.0800, "lon": 6.6500},
            {"name": "Port Harcourt Refinery Hub", "lat": 4.8156, "lon": 7.0498}
        ]
    },
    "escravos_warri_gas": {
        "name": "Escravos Offshore Terminal to Warri Refinery Pipeline Corridor",
        "waypoints": [
            {"name": "Escravos Gas Terminal Offshore", "lat": 5.5800, "lon": 5.1800},
            {"name": "Escravos River Creekway", "lat": 5.5700, "lon": 5.3500},
            {"name": "Burutu Mangrove Belt", "lat": 5.3500, "lon": 5.5100},
            {"name": "Warri Coastal Refinery", "lat": 5.5160, "lon": 5.7500}
        ]
    },
    "abuja_kaduna_kano": {
        "name": "Abuja to Kano Infrastructure Transit Corridor",
        "waypoints": [
            {"name": "Abuja FCT Central", "lat": 9.0765, "lon": 7.3986},
            {"name": "Suleja Gateway", "lat": 9.1806, "lon": 7.1817},
            {"name": "Jere Agro Belt", "lat": 9.6100, "lon": 7.3800},
            {"name": "Kaduna Industrial Terminal", "lat": 10.5105, "lon": 7.4165},
            {"name": "Zaria Academic Hub", "lat": 11.0855, "lon": 7.7199},
            {"name": "Kano Commercial Center", "lat": 12.0022, "lon": 8.5920}
        ]
    }
}

def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2.0) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2.0) ** 2)
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c

def interpolate_corridor_points(waypoints: List[Dict[str, Any]], interval_km: float = 40.0) -> List[Dict[str, Any]]:
    """
    Subdivides corridor into regular survey chainage stations (e.g. every 40-50km).
    """
    if not waypoints or len(waypoints) < 2:
        return waypoints

    sampled = []
    total_distance = 0.0

    for i in range(len(waypoints) - 1):
        p1 = waypoints[i]
        p2 = waypoints[i+1]
        
        seg_dist = haversine_distance_km(p1["lat"], p1["lon"], p2["lat"], p2["lon"])
        steps = max(1, int(round(seg_dist / interval_km)))

        for step in range(steps):
            fraction = step / float(steps)
            cur_lat = p1["lat"] + fraction * (p2["lat"] - p1["lat"])
            cur_lon = p1["lon"] + fraction * (p2["lon"] - p1["lon"])
            cur_dist = total_distance + fraction * seg_dist
            
            sampled.append({
                "chainage_km": round(cur_dist, 1),
                "chainage_label": f"KP {cur_dist:.1f}",
                "name": p1.get("name", "Waypoint") if step == 0 else f"KP {cur_dist:.1f} Station",
                "lat": round(cur_lat, 5),
                "lon": round(cur_lon, 5)
            })
        total_distance += seg_dist

    # Add the final destination
    last = waypoints[-1]
    sampled.append({
        "chainage_km": round(total_distance, 1),
        "chainage_label": f"KP {total_distance:.1f}",
        "name": last.get("name", "Destination"),
        "lat": round(last["lat"], 5),
        "lon": round(last["lon"], 5)
    })

    return sampled
