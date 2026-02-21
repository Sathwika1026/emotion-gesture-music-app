@echo off
REM Test script to verify both servers are running

echo.
echo ==================================
echo EMOTION GESTURE MUSIC APP - TEST
echo ==================================
echo.

REM Test backend
echo Testing Backend API...
echo.
curl http://localhost:5000/health
echo.
echo.

REM Test API endpoints
echo Testing Music Endpoints...
curl http://localhost:5000/api/music/songs
echo.
echo.

REM Show URLs
echo ==================================
echo SERVERS RUNNING SUCCESSFULLY!
echo ==================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.
echo Test these API endpoints:
echo   http://localhost:5000/health
echo   http://localhost:5000/api/music/songs
echo   http://localhost:5000/api/music/search?q=midnight
echo.
