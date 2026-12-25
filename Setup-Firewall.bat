@echo off
:: SPECRI Windows firewall helper. Opens only the SPECRI TCP fallback range to LocalSubnet on Private profiles.
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\setup-firewall.ps1"
echo.
pause
endlocal
