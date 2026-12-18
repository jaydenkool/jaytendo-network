@echo off
cd /d "%~dp0"
echo Starting Jaytendo local test server...
echo Open: http://127.0.0.1:8787/health
echo.
node src/server.js
echo.
echo Server stopped.
pause
