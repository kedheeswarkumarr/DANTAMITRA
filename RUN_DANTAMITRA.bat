@echo off
cd /d "%~dp0"
echo Starting DantaMitra Animated Store...
if not exist node_modules (
  echo Installing required packages for the first run...
  call npm install
  if errorlevel 1 pause & exit /b 1
)
call npm start
pause
