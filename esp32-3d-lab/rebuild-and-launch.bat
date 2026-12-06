@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo [1/2] 최신 코드 빌드 중...
call npm run build
if errorlevel 1 (
  echo 빌드 중 오류가 발생했습니다.
  pause
  exit /b 1
)
echo [2/2] ESP32 3D 회로 실험실 앱 실행 중...
wscript.exe "%~dp0..\ESP32-3D-Lab.vbs"
