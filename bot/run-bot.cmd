@echo off
setlocal
cd /d "%~dp0"

if not exist logs mkdir logs

echo [%date% %time%] Starting Jaytendo Discord bot...>> logs\bot-launcher.log
where node >> logs\bot-launcher.log 2>&1

:loop
echo [%date% %time%] Bot process launch>> logs\bot-launcher.log
node src\index.js >> logs\bot-runtime.log 2>&1
echo [%date% %time%] Bot exited with code %errorlevel%. Restarting in 10 seconds...>> logs\bot-launcher.log
timeout /t 10 /nobreak >nul
goto loop
