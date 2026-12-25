@echo off
:: Remove the optional SPECRI Windows firewall rule.
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\remove-firewall.ps1"
echo.
pause
endlocal
