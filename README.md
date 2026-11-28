# 🌍 AeroGIS Africa | Geospatial & Field-Operations Weather Intelligence Platform

> **A modern, high-precision African Weather & Geoinformatics Platform built with React and Python.** Designed specifically for Surveying and Geoinformatics engineers, drone pilots, offshore oil & gas operators (Shell, Chevron, TotalEnergies, Seplat, Fugro), and environmental GIS analysts across Nigeria and Africa.

Live GitHub Pages URL: [https://goodnews1111.github.io/Weather-App/](https://goodnews1111.github.io/Weather-App/)

---

## 🚀 Key Modules & Capabilities

### 1. 📐 Real-Time Geodetic Coordinate Transformation Engine (Surveying Core)
Standard weather apps only display global WGS84 Latitude/Longitude. AeroGIS Africa includes a geodetic transformation engine running both in **Python (FastAPI)** and client-side **Proj4js**:
* **WGS 84 (EPSG:4326)**: Decimal Degrees (DD) and formatted Degrees-Minutes-Seconds (DMS) notation.
* **Universal Transverse Mercator (UTM)**: Automatically detects and calculates African UTM Zones (e.g., **UTM Zone 31N, 32N, 33N** for Nigeria/West Africa) with high-precision **Eastings** and **Northings** in meters.
* **Nigerian Minna Datum (Clarke 1880 Ellipsoid)**: Computes rigorous 3-parameter Helmert shifts ($dX=-92\text{m}, dY=-93\text{m}, dZ=+122\text{m}$) across all three national belts:
  * **Nigeria West Belt (EPSG:26391)**: Central Meridian $4^\circ 30' \text{E}$, False Easting $230,738.26 \text{ m}$
  * **Nigeria Mid Belt (EPSG:26392)**: Central Meridian $8^\circ 30' \text{E}$, False Easting $670,553.98 \text{ m}$
  * **Nigeria East Belt (EPSG:26393)**: Central Meridian $12^\circ 30' \text{E}$, False Easting $1,110,369.70 \text{ m}$
* **GIS Exports**: One-click **Download GeoJSON** and **Download CSV** formatted with rich attributes for direct drag-and-drop into **QGIS**, **ArcGIS Pro**, or **AutoCAD Civil 3D**.

### 2. 🛡️ Field & Offshore "Go / No-Go" Operational Decision Matrix
Rule-based evaluation engine replacing generic weather forecasts with quantitative engineering safety decisions:
* **Drone / UAV Photogrammetry & LiDAR Mode**:
  * Flags `NO-GO` if sustained wind exceeds $10\text{ m/s}$ ($36\text{ km/h}$) or gusts exceed $45\text{ km/h}$.
  * Halts missions for active precipitation ($>0.1\text{ mm/h}$) or overcast cloud cover ($>85\%$) causing radiometric distortions.
* **GNSS / Cadastral & Geodetic Field Survey Mode**:
  * Enforces emergency suspension during convective squall lines and thunderstorms (2-meter carbon fiber rover poles act as deadly lightning rods).
  * Evaluates heat index thermal drift ($>38^\circ\text{C}$) to prevent surveyor heat exhaustion and Total Station prism expansion errors.
* **Offshore & Marine Logistics Mode (Gulf of Guinea / Niger Delta)**:
  * Evaluates significant wave height, swell period, and wind speed for personnel transfer basket lifts and hydrographic survey launches.

### 3. 🌪️ African Environmental & Spatial GIS Overlays
* **Harmattan Dust & Aerosol Plume Tracker**: Pulls live $PM_{10}$, $PM_{2.5}$, and Aerosol Optical Depth (AOD at 550nm) to track Saharan dust transport from the Bodélé Depression, predicting visibility reductions and LiDAR optical attenuation.
* **Urban Coastal Flood & Watershed Vulnerability Index**: Synthesizes 24-hr cumulative precipitation and low-lying coastal terrain susceptibility (e.g. Lagos Lagoon, Lekki Peninsula, Niger Delta mangrove floodplains) to alert field crews to road submergence.
* **ITCZ (Intertropical Convergence Zone) Wind Regime Analyzer**: Distinguishes between the moist Atlantic Southwest Monsoon and the dry continental Northeast Harmattan Trade Winds.

### 4. 🛤️ Linear Corridor & Route Profiler
* Pre-configured energy and transport corridors:
  * **Lagos to Port Harcourt Corridor** (475 km - Niger Delta Coastal Highway & ELPS Pipeline)
  * **Escravos Offshore Terminal to Warri Refinery Pipeline** (115 km)
  * **Abuja to Kano Infrastructure Transit** (430 km)
* Interpolates chainage stations (**KP stations**) at regular distance intervals with UTM and Minna coordinates for spatial planning.

### 5. 📍 Live GPS Breadcrumb Field Tracker
* Uses `navigator.geolocation.watchPosition` to track real-time field survey traverses.
* Displays live coordinates, speed, accuracy radius, and total distance traveled.
* Exports recorded breadcrumbs as standard GeoJSON LineStrings.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS, Leaflet, Proj4js, Lucide Icons |
| **Backend API** | Python 3, FastAPI, Uvicorn, NumPy, Pydantic, Requests |
| **Data Sources** | Open-Meteo Weather API & Air Quality API (Free, no API key required) |
| **Deployment** | GitHub Actions & GitHub Pages (Automatic static build) |

---

## 💻 Quick Start & Local Setup

### Prerequisites
* **Node.js** (v18+)
* **Python** (v3.10+)

### 1. Launch Everything with 1 Command
Run the unified platform launcher from the project root:
```bash
python run_platform.py
```
This automatically starts:
* **React Web App**: [http://localhost:5173](http://localhost:5173)
* **Python FastAPI Service**: [http://localhost:8000](http://localhost:8000) (Interactive Swagger docs at `/docs`)

---

### 2. Manual Startup (Alternative)

#### Start Python Backend:
```bash
python -m uvicorn backend.main:app --reload --port 8000
```

#### Start React Frontend:
```bash
cd frontend
npm install
npm run dev
```

---

## 🌐 Standalone Browser Support (GitHub Pages)

The React application is engineered with **dual-engine capability**:
1. When connected to the local Python FastAPI service, it accesses server-side geodetic processing and corridor sampling.
2. If deployed statically on **GitHub Pages**, it automatically falls back to client-side **Proj4js** and client rules, ensuring 100% of the mapping, coordinate conversion, decision engine, and hazard tracking features function seamlessly without a dedicated server.

---

## 📄 License
MIT License. Built for the African Geospatial & Surveying Community.
