:: SPECRI launcher — Copyright (C) 2026 darshseraphic — SPDX-License-Identifier: AGPL-3.0-only
@echo off
setlocal
cd /d "%~dp0"
title SPECRI - Local Collaboration Server

echo.
echo  SPECRI - LOCAL COLLABORATION WORKSPACE
echo  ---------------------------------------
echo.
echo Checking for Node.js...
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js 22.21 or newer was not found on this computer.
  echo Install an active Node.js LTS release from https://nodejs.org/
  echo Then double-click Start.bat again.
  echo.
  pause
  exit /b 1
)

node --version
echo.
echo Starting SPECRI on port 9393. If it is busy, the server will try the next available port.
echo If SPECRI is already running, this launcher will open the existing instance.
echo IMPORTANT: On phones, scan the QR code in Dashboard - View network links.
echo Or type the numeric Wi-Fi / LAN IPv4 address printed by the server.
echo Do NOT use specri.local on phones unless you have confirmed mDNS works on your network.
echo If the numeric IP times out, run Setup-Firewall.bat as Administrator.
echo The administrator username and password are stored persistently on this host and survive restarts.
echo.
node --env-file-if-exists=.env src\server.js

if errorlevel 1 (
  echo.
  echo SPECRI could not start. Read the message above for the port or configuration issue.
) else (
  echo.
  echo This launcher has finished. An already-running SPECRI server, if detected, remains active.
)
pause
endlocal
