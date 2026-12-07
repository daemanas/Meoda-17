@echo off
echo ========================================
echo    MEODA-17 Authentication Fix Tool
echo ========================================
echo.

echo Step 1: Clearing browser data...
echo Please clear your browser's localStorage:
echo 1. Open browser console (F12)
echo 2. Type: localStorage.clear()
echo 3. Press Enter
echo 4. Refresh the page
echo.

echo Step 2: Starting servers...
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d "%~dp0BACKEND" && npm install && npm start"

echo Waiting 5 seconds for backend to start...
timeout /t 5 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d "%~dp0FRONTEND" && node server.js"

echo Waiting 3 seconds for frontend to start...
timeout /t 3 /nobreak >nul

echo.
echo Step 3: Opening authentication check page...
start http://localhost:3000/check-auth.html

echo.
echo Step 4: If authentication fails, go to:
echo http://localhost:3000/login.html
echo.
echo ========================================
echo    Fix Complete!
echo ========================================
pause 