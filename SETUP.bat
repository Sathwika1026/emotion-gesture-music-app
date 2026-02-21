@echo off
REM Automated setup script for emotion-gesture-music-app

echo.
echo ====================================================
echo EMOTION GESTURE MUSIC APP - AUTOMATED SETUP
echo ====================================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version
echo.

REM Navigate to project root
cd /d "%~dp0"

REM Setup Backend
echo.
echo ====================================================
echo SETTING UP BACKEND...
echo ====================================================
echo.

cd backend
if not exist node_modules (
    echo Installing backend dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Backend installation failed!
        pause
        exit /b 1
    )
) else (
    echo Backend dependencies already installed
)

echo.
echo [OK] Backend setup complete
echo.

REM Setup Frontend
echo.
echo ====================================================
echo SETTING UP FRONTEND...
echo ====================================================
echo.

cd ..\frontend
if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Frontend installation failed!
        pause
        exit /b 1
    )
) else (
    echo Frontend dependencies already installed
)

echo.
echo [OK] Frontend setup complete
echo.

REM All done
echo.
echo ====================================================
echo SETUP COMPLETE!
echo ====================================================
echo.
echo NEXT STEPS:
echo.
echo 1. Open TWO NEW terminals
echo.
echo Terminal 1 - Start Backend:
echo   cd emotion-gesture-music-app\backend
echo   npm run dev
echo.
echo Terminal 2 - Start Frontend:
echo   cd emotion-gesture-music-app\frontend
echo   npm run dev
echo.
echo Then visit: http://localhost:3000
echo.
pause
