@echo off
setlocal
cd /d "%~dp0"
if not exist logs mkdir logs
start "Jaytendo Discord Bot" /min cmd /c ""%~dp0run-bot.cmd""
echo Jaytendo Discord Bot launcher started in background.
echo Logs:
echo   %~dp0logs\bot-launcher.log
echo   %~dp0logs\bot-runtime.log
