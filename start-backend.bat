@echo off
echo Starting MEODA-17 API...
cd /d "%~dp0server" || exit /b 1
call npm run dev