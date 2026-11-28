"""
AeroGIS Africa Platform Launcher
Launches both the Python FastAPI Geospatial Backend and the Vite React Frontend.
"""

import subprocess
import sys
import time
import os
import webbrowser

def main():
    print("=" * 70)
    print("  🌍 AeroGIS Africa | Geospatial & Field-Operations Platform")
    print("=" * 70)
    print("Starting Python FastAPI Geodetic & Decision Engine on http://localhost:8000...")
    
    # 1. Start FastAPI backend
    backend_proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "backend.main:app", "--host", "127.0.0.1", "--port", "8000", "--reload"],
        cwd=os.getcwd()
    )

    time.sleep(2)

    # 2. Start React Vite Frontend
    print("Starting React Frontend (Vite) on http://localhost:5173...")
    frontend_dir = os.path.join(os.getcwd(), "frontend")
    shell_cmd = "npm run dev"
    if sys.platform == "win32":
        frontend_proc = subprocess.Popen(["cmd.exe", "/c", shell_cmd], cwd=frontend_dir)
    else:
        frontend_proc = subprocess.Popen(["npm", "run", "dev"], cwd=frontend_dir)

    print("\n✅ All systems active:")
    print("  👉 Web Interface:  http://localhost:5173")
    print("  👉 Python GIS API: http://localhost:8000/docs")
    print("\nPress Ctrl+C to stop both servers.")
    print("=" * 70)

    try:
        backend_proc.wait()
    except KeyboardInterrupt:
        print("\nStopping servers...")
        backend_proc.terminate()
        frontend_proc.terminate()

if __name__ == "__main__":
    main()
