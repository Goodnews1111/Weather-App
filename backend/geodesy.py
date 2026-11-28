"""
Surveying and Geoinformatics Geodetic Engine
Accurate coordinate transformations between:
- WGS84 Geodetic (Lat/Lon in Decimal Degrees & Degrees-Minutes-Seconds DMS)
- Universal Transverse Mercator (UTM Zones 28N to 37N across Africa, specifically Zones 31N, 32N, 33N)
- Minna Datum (EPSG:4263) on Clarke 1880 RGS Ellipsoid
- Nigerian Transverse Mercator Belts:
    * West Belt (EPSG:26391 / EPSG:26331) - Central Meridian 4°30'E, FE: 230,738.26m
    * Mid Belt (EPSG:26392 / EPSG:26332) - Central Meridian 8°30'E, FE: 670,553.98m
    * East Belt (EPSG:26393 / EPSG:26333) - Central Meridian 12°30'E, FE: 1,110,369.70m
"""

import math
from typing import Dict, Any, Tuple

# Ellipsoid Parameters
# WGS84
A_WGS84 = 6378137.0
F_WGS84 = 1.0 / 298.257223563
B_WGS84 = A_WGS84 * (1.0 - F_WGS84)
E2_WGS84 = 2 * F_WGS84 - F_WGS84 ** 2

# Clarke 1880 (RGS) - Used for Minna Datum Nigeria
A_CLARKE1880 = 6378249.145
F_CLARKE1880 = 1.0 / 293.465
B_CLARKE1880 = A_CLARKE1880 * (1.0 - F_CLARKE1880)
E2_CLARKE1880 = 2 * F_CLARKE1880 - F_CLARKE1880 ** 2

# 3-Parameter Molodensky / Helmert shifts for Minna -> WGS84 (EPSG:1174)
# To go WGS84 -> Minna: dX = +92, dY = +93, dZ = -122
DX_WGS_TO_MINNA = 92.0
DY_WGS_TO_MINNA = 93.0
DZ_WGS_TO_MINNA = -122.0

def to_dms(degrees: float, is_lat: bool) -> str:
    """Format decimal degrees into DMS string e.g. 06° 27' 15.42" N"""
    direction = ""
    if is_lat:
        direction = "N" if degrees >= 0 else "S"
    else:
        direction = "E" if degrees >= 0 else "W"
    
    abs_deg = abs(degrees)
    d = int(abs_deg)
    m_float = (abs_deg - d) * 60.0
    m = int(m_float)
    s = (m_float - m) * 60.0
    return f"{d:02d}° {m:02d}' {s:05.2f}\" {direction}"

def geodetic_to_geocentric(lat_deg: float, lon_deg: float, h: float, a: float, e2: float) -> Tuple[float, float, float]:
    phi = math.radians(lat_deg)
    lam = math.radians(lon_deg)
    sin_phi = math.sin(phi)
    cos_phi = math.cos(phi)
    
    n = a / math.sqrt(1.0 - e2 * sin_phi ** 2)
    x = (n + h) * cos_phi * math.cos(lam)
    y = (n + h) * cos_phi * math.sin(lam)
    z = (n * (1.0 - e2) + h) * sin_phi
    return x, y, z

def geocentric_to_geodetic(x: float, y: float, z: float, a: float, b: float, e2: float) -> Tuple[float, float, float]:
    p = math.sqrt(x ** 2 + y ** 2)
    e_prime2 = (a ** 2 - b ** 2) / (b ** 2)
    theta = math.atan2(z * a, p * b)
    
    phi = math.atan2(
        z + e_prime2 * b * (math.sin(theta) ** 3),
        p - e2 * a * (math.cos(theta) ** 3)
    )
    lam = math.atan2(y, x)
    sin_phi = math.sin(phi)
    n = a / math.sqrt(1.0 - e2 * sin_phi ** 2)
    h = p / math.cos(phi) - n
    return math.degrees(phi), math.degrees(lam), h

def wgs84_to_minna_geodetic(lat: float, lon: float, h: float = 0.0) -> Tuple[float, float, float]:
    """Convert WGS84 (lat, lon) to Minna Datum (lat, lon) on Clarke 1880 ellipsoid."""
    # Convert WGS84 geodetic to Cartesian XYZ
    x, y, z = geodetic_to_geocentric(lat, lon, h, A_WGS84, E2_WGS84)
    # Apply shift to Minna
    x_m = x + DX_WGS_TO_MINNA
    y_m = y + DY_WGS_TO_MINNA
    z_m = z + DZ_WGS_TO_MINNA
    # Convert back to geodetic on Clarke 1880
    lat_m, lon_m, h_m = geocentric_to_geodetic(x_m, y_m, z_m, A_CLARKE1880, B_CLARKE1880, E2_CLARKE1880)
    return lat_m, lon_m, h_m

def meridian_distance(phi: float, a: float, e2: float) -> float:
    """Calculate true distance along meridian from equator to latitude phi."""
    e4 = e2 * e2
    e6 = e4 * e2
    c0 = 1.0 - (e2 / 4.0) - (3.0 * e4 / 64.0) - (5.0 * e6 / 256.0)
    c2 = (3.0 * e2 / 8.0) + (3.0 * e4 / 32.0) + (45.0 * e6 / 1024.0)
    c4 = (15.0 * e4 / 256.0) + (45.0 * e6 / 1024.0)
    c6 = (35.0 * e6 / 3072.0)
    return a * (c0 * phi - c2 * math.sin(2.0 * phi) + c4 * math.sin(4.0 * phi) - c6 * math.sin(6.0 * phi))

def transverse_mercator_forward(lat: float, lon: float, lat0: float, lon0: float,
                                k0: float, fe: float, fn: float, a: float, e2: float) -> Tuple[float, float]:
    """
    Standard Redfearn Gauss-Krüger Transverse Mercator projection.
    """
    phi = math.radians(lat)
    lam = math.radians(lon)
    phi0 = math.radians(lat0)
    lam0 = math.radians(lon0)
    
    d_lam = lam - lam0
    sin_phi = math.sin(phi)
    cos_phi = math.cos(phi)
    tan_phi = math.tan(phi)
    
    e_prime2 = e2 / (1.0 - e2)
    nu = a / math.sqrt(1.0 - e2 * sin_phi ** 2)
    eta2 = e_prime2 * (cos_phi ** 2)
    t = tan_phi
    t2 = t * t
    p = d_lam * cos_phi
    
    m = meridian_distance(phi, a, e2)
    m0 = meridian_distance(phi0, a, e2)
    
    # Easting
    easting = fe + k0 * nu * (
        p + 
        (1.0 - t2 + eta2) * (p ** 3) / 6.0 + 
        (5.0 - 18.0 * t2 + (t2 ** 2) + 14.0 * eta2 - 58.0 * t2 * eta2) * (p ** 5) / 120.0
    )
    
    # Northing
    northing = fn + k0 * (
        (m - m0) + 
        nu * t * (
            (p ** 2) / 2.0 + 
            (5.0 - t2 + 9.0 * eta2 + 4.0 * (eta2 ** 2)) * (p ** 4) / 24.0 + 
            (61.0 - 58.0 * t2 + (t2 ** 2) + 270.0 * eta2 - 330.0 * t2 * eta2) * (p ** 6) / 720.0
        )
    )
    return easting, northing

def calculate_utm(lat: float, lon: float) -> Dict[str, Any]:
    """Calculate UTM Zone, Easting, Northing, EPSG for WGS84 point."""
    zone = int((lon + 180.0) / 6.0) + 1
    lon0 = (zone - 1) * 6.0 - 180.0 + 3.0
    k0 = 0.9996
    fe = 500000.0
    fn = 0.0 if lat >= 0 else 10000000.0
    epsg = 32600 + zone if lat >= 0 else 32700 + zone
    
    easting, northing = transverse_mercator_forward(
        lat=lat, lon=lon, lat0=0.0, lon0=lon0,
        k0=k0, fe=fe, fn=fn, a=A_WGS84, e2=E2_WGS84
    )
    return {
        "zone": zone,
        "hemisphere": "N" if lat >= 0 else "S",
        "zone_string": f"UTM Zone {zone}{'N' if lat >= 0 else 'S'}",
        "central_meridian_deg": lon0,
        "easting": round(easting, 3),
        "northing": round(northing, 3),
        "epsg": epsg
    }

def calculate_nigerian_belts(lat: float, lon: float) -> Dict[str, Any]:
    """
    Calculate Nigerian National Transverse Mercator Belts on Minna Datum (Clarke 1880).
    Origin Latitude: 4°00'N (4.0°)
    Scale factor k0: 0.99975
    False Northing: 0.0 m (at 4°N)
    
    Belts:
    - West Belt: CM 4°30'E (4.5°), FE: 230,738.26 m (EPSG:26391)
    - Mid Belt:  CM 8°30'E (8.5°), FE: 670,553.98 m (EPSG:26392)
    - East Belt: CM 12°30'E (12.5°), FE: 1,110,369.70 m (EPSG:26393)
    """
    # Shift WGS84 to Minna Datum
    lat_m, lon_m, _ = wgs84_to_minna_geodetic(lat, lon)
    
    lat0 = 4.0
    k0 = 0.99975
    fn = 0.0
    
    # West Belt
    e_west, n_west = transverse_mercator_forward(
        lat=lat_m, lon=lon_m, lat0=lat0, lon0=4.5,
        k0=k0, fe=230738.26, fn=fn, a=A_CLARKE1880, e2=E2_CLARKE1880
    )
    
    # Mid Belt
    e_mid, n_mid = transverse_mercator_forward(
        lat=lat_m, lon=lon_m, lat0=lat0, lon0=8.5,
        k0=k0, fe=670553.98, fn=fn, a=A_CLARKE1880, e2=E2_CLARKE1880
    )
    
    # East Belt
    e_east, n_east = transverse_mercator_forward(
        lat=lat_m, lon=lon_m, lat0=lat0, lon0=12.5,
        k0=k0, fe=1110369.70, fn=fn, a=A_CLARKE1880, e2=E2_CLARKE1880
    )
    
    # Determine recommended belt based on longitude in Nigeria
    if lon < 6.5:
        recommended_belt = "West Belt (EPSG:26391)"
        recommended_easting = e_west
        recommended_northing = n_west
        epsg = 26391
    elif lon < 10.5:
        recommended_belt = "Mid Belt (EPSG:26392)"
        recommended_easting = e_mid
        recommended_northing = n_mid
        epsg = 26392
    else:
        recommended_belt = "East Belt (EPSG:26393)"
        recommended_easting = e_east
        recommended_northing = n_east
        epsg = 26393

    is_within_nigeria = (4.0 <= lat <= 14.0 and 2.5 <= lon <= 15.0)

    return {
        "minna_lat": round(lat_m, 7),
        "minna_lon": round(lon_m, 7),
        "is_within_nigeria_scope": is_within_nigeria,
        "recommended_belt": recommended_belt,
        "recommended_epsg": epsg,
        "recommended_coords": {
            "easting": round(recommended_easting, 3),
            "northing": round(recommended_northing, 3)
        },
        "all_belts": {
            "west_belt": {
                "name": "Nigeria West Belt",
                "epsg": 26391,
                "central_meridian": "4°30' E (4.5°)",
                "easting": round(e_west, 3),
                "northing": round(n_west, 3)
            },
            "mid_belt": {
                "name": "Nigeria Mid Belt",
                "epsg": 26392,
                "central_meridian": "8°30' E (8.5°)",
                "easting": round(e_mid, 3),
                "northing": round(n_mid, 3)
            },
            "east_belt": {
                "name": "Nigeria East Belt",
                "epsg": 26393,
                "central_meridian": "12°30' E (12.5°)",
                "easting": round(e_east, 3),
                "northing": round(n_east, 3)
            }
        }
    }

def transform_all_coordinates(lat: float, lon: float) -> Dict[str, Any]:
    """Comprehensive multi-datum transformation suite for surveying and GIS analysts."""
    dms_lat = to_dms(lat, is_lat=True)
    dms_lon = to_dms(lon, is_lat=False)
    utm_res = calculate_utm(lat, lon)
    minna_res = calculate_nigerian_belts(lat, lon)
    
    return {
        "wgs84": {
            "latitude": round(lat, 7),
            "longitude": round(lon, 7),
            "dms_latitude": dms_lat,
            "dms_longitude": dms_lon,
            "formatted": f"{dms_lat}, {dms_lon}",
            "epsg": 4326
        },
        "utm": utm_res,
        "nigerian_minna": minna_res
    }
