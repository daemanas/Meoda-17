@echo off
echo Starting MEODA-17 React app...
cd /d "%~dp0client" || exit /b 1
call npm run dev