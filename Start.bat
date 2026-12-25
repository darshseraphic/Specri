:: SPECRI launcher — Copyright (C) 2026 darshseraphic — SPDX-License-Identifier: AGPL-3.0-only
@echo off
setlocal
cd /d "%~dp0"
title SPECRI - Local Collaboration Server

echo.
echo  SPECRI - LOCAL COLLABORATION WORKSPACE
 echo ---------------------------------------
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
echo Preparing trusted local HTTPS for camera, microphone and screen sharing...
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\setup-local-tls.ps1"
if errorlevel 1 (
  echo.
  echo SPECRI could not prepare its local HTTPS certificate.
  echo Review the PowerShell error above. You can set SPECRI_HTTPS=0 in .env only for isolated text-only development.
  pause
  exit /b 1
)

if exist .env (
  findstr /r /c:"^SPECRI_LIVEKIT_ENABLED=1$" .env >nul
  if not errorlevel 1 (
    if not exist "public\vendor\livekit-client.umd.min.js" (
      echo.
      echo LiveKit is enabled but its local browser SDK is missing.
      echo Run: powershell -ExecutionPolicy Bypass -File tools\install-livekit-sfu.ps1
      pause
      exit /b 1
    )
    where docker >nul 2>nul
    if errorlevel 1 (
      echo Docker was not found. Disable SPECRI_LIVEKIT_ENABLED or install Docker Desktop.
      pause
      exit /b 1
    )
    docker compose -f docker-compose.sfu.yml up -d
    if errorlevel 1 (
      echo Could not start the local LiveKit SFU. Check Docker Desktop and host networking.
      pause
      exit /b 1
    )
  )
)

echo.
echo Starting the secure SPECRI server on port 9393 (or the next free port).
echo Phones must first install the SPECRI root certificate using the HTTP setup portal.
echo Then open the HTTPS address printed by the server or scan the secure room QR code.
echo For optional large-room media, configure the self-hosted LiveKit SFU first.
echo Keep this window open while people are using the workspace.
echo.
node --env-file-if-exists=.env src\server.js

if errorlevel 1 (
  echo.
  echo SPECRI has stopped with an error. Read the message above.
) else (
  echo.
  echo SPECRI has stopped.
)
pause
endlocal
