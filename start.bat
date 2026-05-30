@echo off
echo Khoi dong Real Estate Platform...

docker info >nul 2>&1
if errorlevel 1 (
    echo Dang mo Docker Desktop, vui long cho...
    start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    timeout /t 20 /nobreak
)

cd /d D:\DACS\real-estate-platform
wsl docker compose up
pause
