@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Token Almanac needs Node.js. Get it from https://nodejs.org and run this again.
  pause
  exit /b 1
)
node index.js
pause
