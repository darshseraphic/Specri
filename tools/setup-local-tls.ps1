# SPECRI local TLS bootstrap for Windows.
# Creates/reuses a host-local CA and a LAN HTTPS server certificate.
# Copyright (C) 2026 darshseraphic
# SPDX-License-Identifier: AGPL-3.0-only

$ErrorActionPreference = 'Stop'

function Get-SpecriDataDirectory {
    $localAppData = if ($env:LOCALAPPDATA) {
        $env:LOCALAPPDATA
    } else {
        Join-Path $HOME 'AppData\Local'
    }

    $directory = Join-Path $localAppData 'SPECRI\data'
    $envFile = Join-Path $projectRoot '.env'

    if (-not $env:SPECRI_DATA_DIR -and (Test-Path -LiteralPath $envFile -PathType Leaf)) {
        $dataLine = Get-Content -LiteralPath $envFile | Where-Object {
            $_ -match '^\s*SPECRI_DATA_DIR\s*='
        } | Select-Object -Last 1

        if ($dataLine) {
            $configured = ($dataLine -split '=', 2)[1].Trim().Trim('"').Trim("'")
            if ($configured) {
                $directory = if ([IO.Path]::IsPathRooted($configured)) {
                    $configured
                } else {
                    Join-Path $projectRoot $configured
                }
            }
        }
    }

    if ($env:SPECRI_DATA_DIR) {
        $directory = if ([IO.Path]::IsPathRooted($env:SPECRI_DATA_DIR)) {
            $env:SPECRI_DATA_DIR
        } else {
            Join-Path $projectRoot $env:SPECRI_DATA_DIR
        }
    }

    return [IO.Path]::GetFullPath($directory)
}

function Test-IsPrivateIPv4 {
    param([Parameter(Mandatory = $true)][string]$Address)

    $parts = $Address.Split('.')
    if ($parts.Count -ne 4) { return $false }

    $octets = @()
    foreach ($part in $parts) {
        $number = 0
        if (-not [int]::TryParse($part, [ref]$number) -or $number -lt 0 -or $number -gt 255) {
            return $false
        }
        $octets += $number
    }

    if ($octets[0] -eq 10) { return $true }
    if ($octets[0] -eq 192 -and $octets[1] -eq 168) { return $true }
    if ($octets[0] -eq 172 -and $octets[1] -ge 16 -and $octets[1] -le 31) { return $true }
    return $false
}

function Remove-ExistingOutputFile {
    param([Parameter(Mandatory = $true)][string]$Path)

    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) { return }

    try {
        $attributes = [IO.File]::GetAttributes($Path)
        if (($attributes -band [IO.FileAttributes]::ReadOnly) -ne 0) {
            [IO.File]::SetAttributes($Path, $attributes -band (-bnot [IO.FileAttributes]::ReadOnly))
        }
        [IO.File]::Delete($Path)
    } catch {
        throw "Cannot replace existing SPECRI TLS file '$Path'. Close any program using it and check its Windows permissions. Original error: $($_.Exception.Message)"
    }
}

function Write-BytesAtomically {
    param(
        [Parameter(Mandatory = $true)][string]$Path,
        [Parameter(Mandatory = $true)][byte[]]$Bytes
    )

    $temporaryPath = "$Path.$PID.$([guid]::NewGuid().ToString('N')).tmp"
    try {
        [IO.File]::WriteAllBytes($temporaryPath, $Bytes)
        Remove-ExistingOutputFile -Path $Path
        [IO.File]::Move($temporaryPath, $Path)
    } catch {
        throw "Could not write SPECRI TLS file '$Path': $($_.Exception.Message)"
    } finally {
        if (Test-Path -LiteralPath $temporaryPath -PathType Leaf) {
            Remove-Item -LiteralPath $temporaryPath -Force -ErrorAction SilentlyContinue
        }
    }
}

function Write-TextAtomically {
    param(
        [Parameter(Mandatory = $true)][string]$Path,
        [Parameter(Mandatory = $true)][string]$Text,
        [ValidateSet('ASCII', 'UTF8')][string]$Encoding = 'UTF8'
    )

    $encodingObject = if ($Encoding -eq 'ASCII') {
        [Text.Encoding]::ASCII
    } else {
        [System.Text.UTF8Encoding]::new($false)
    }
    Write-BytesAtomically -Path $Path -Bytes ($encodingObject.GetBytes($Text))
}

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$envFile = Join-Path $projectRoot '.env'

# Respect SPECRI_HTTPS=0 from the process environment or project .env.
$httpsSetting = $env:SPECRI_HTTPS
if (-not $httpsSetting -and (Test-Path -LiteralPath $envFile -PathType Leaf)) {
    $httpsLine = Get-Content -LiteralPath $envFile | Where-Object {
        $_ -match '^\s*SPECRI_HTTPS\s*='
    } | Select-Object -Last 1
    if ($httpsLine) {
        $httpsSetting = ($httpsLine -split '=', 2)[1].Trim().Trim('"').Trim("'")
    }
}

if ($httpsSetting -eq '0') {
    Write-Host 'SPECRI_HTTPS=0: skipping local TLS setup (development/test mode only).' -ForegroundColor Yellow
    exit 0
}

$dataDirectory = Get-SpecriDataDirectory
$certDirectory = Join-Path $dataDirectory 'certs'
$pfxPath = Join-Path $certDirectory 'server.pfx'
$passwordPath = Join-Path $certDirectory 'server-password.txt'
$rootPath = Join-Path $certDirectory 'root-ca.cer'
$rootPemPath = Join-Path $certDirectory 'root-ca.pem'
$infoPath = Join-Path $certDirectory 'tls-info.json'

Write-Host 'Preparing SPECRI local HTTPS certificate...' -ForegroundColor Cyan
Write-Host "Host data: $dataDirectory"

# Create directories only when missing. Do not recursively reset or change ACLs.
try {
    [IO.Directory]::CreateDirectory($certDirectory) | Out-Null
} catch {
    throw "Cannot create or access SPECRI certificate directory '$certDirectory'. Repair that directory's Windows permissions for the current user. Original error: $($_.Exception.Message)"
}

# Verify actual write access before touching certificate-store entries.
$writeProbe = Join-Path $certDirectory ".specri-write-test-$PID"
try {
    [IO.File]::WriteAllText($writeProbe, 'SPECRI TLS write test', [Text.Encoding]::ASCII)
} catch {
    throw "SPECRI cannot write to certificate directory '$certDirectory'. No certificate files were changed. Original error: $($_.Exception.Message)"
} finally {
    if (Test-Path -LiteralPath $writeProbe -PathType Leaf) {
        Remove-Item -LiteralPath $writeProbe -Force -ErrorAction SilentlyContinue
    }
}

$rootSubject = 'CN=SPECRI Local Network Root CA'
$rootCa = Get-ChildItem -Path 'Cert:\CurrentUser\My' | Where-Object {
    $_.Subject -eq $rootSubject -and $_.HasPrivateKey -and $_.NotAfter -gt (Get-Date).AddDays(30)
} | Sort-Object NotAfter -Descending | Select-Object -First 1

if (-not $rootCa) {
    $rootCa = New-SelfSignedCertificate `
        -Subject $rootSubject `
        -CertStoreLocation 'Cert:\CurrentUser\My' `
        -KeyAlgorithm RSA `
        -KeyLength 3072 `
        -KeyUsage CertSign, CRLSign, DigitalSignature `
        -KeyExportPolicy NonExportable `
        -NotAfter (Get-Date).AddYears(8) `
        -TextExtension @('2.5.29.19={critical}{text}ca=TRUE&pathlength=0')

    Write-Host 'Created a new SPECRI local certificate authority.' -ForegroundColor Yellow
}

# Export only the public DER certificate bytes. Never export the CA private key.
# This avoids Export-Certificate's file-provider path that failed on this host.
Write-BytesAtomically -Path $rootPath -Bytes $rootCa.RawData

$pemBody = [Convert]::ToBase64String($rootCa.RawData, [Base64FormattingOptions]::InsertLineBreaks)
$pemText = "-----BEGIN CERTIFICATE-----`n$pemBody`n-----END CERTIFICATE-----`n"
Write-TextAtomically -Path $rootPemPath -Text $pemText -Encoding ASCII

# Trust the CA for the current Windows user. This does not install it for all users.
try {
    Import-Certificate -FilePath $rootPath -CertStoreLocation 'Cert:\CurrentUser\Root' | Out-Null
} catch {
    throw "The public SPECRI root certificate was written, but could not be added to the current user's trusted root store: $($_.Exception.Message)"
}

# Build certificate SAN entries for loopback, the host name and private LAN IPv4s.
$sanParts = [System.Collections.Generic.List[string]]::new()
$sanParts.Add('DNS=localhost')
$sanParts.Add('DNS=specri.local')
if ($env:COMPUTERNAME) { $sanParts.Add("DNS=$($env:COMPUTERNAME)") }
$sanParts.Add('IPAddress=127.0.0.1')
$sanParts.Add('IPAddress=::1')

$addresses = @()
if (Get-Command Get-NetIPAddress -ErrorAction SilentlyContinue) {
    $addresses = @(Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object {
            $_.IPAddress -and
            $_.AddressState -ne 'Duplicate' -and
            -not $_.SkipAsSource -and
            (Test-IsPrivateIPv4 -Address $_.IPAddress)
        } |
        Select-Object -ExpandProperty IPAddress -Unique)
}

foreach ($address in $addresses) { $sanParts.Add("IPAddress=$address") }
$sanExtension = '2.5.29.17={text}' + ($sanParts -join '&')

# Remove old leaf certificates only; keep the root CA persistent.
Get-ChildItem -Path 'Cert:\CurrentUser\My' | Where-Object {
    $_.Subject -eq 'CN=SPECRI LAN HTTPS Server'
} | Remove-Item -ErrorAction SilentlyContinue

$serverCertificate = New-SelfSignedCertificate `
    -Subject 'CN=SPECRI LAN HTTPS Server' `
    -CertStoreLocation 'Cert:\CurrentUser\My' `
    -Signer $rootCa `
    -Type SSLServerAuthentication `
    -KeyAlgorithm RSA `
    -KeyLength 2048 `
    -KeyExportPolicy Exportable `
    -KeyUsage DigitalSignature, KeyEncipherment `
    -NotAfter (Get-Date).AddDays(397) `
    -TextExtension @($sanExtension)

# Export the server leaf certificate and private key as a password-protected PFX.
$password = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
$securePassword = ConvertTo-SecureString -String $password -AsPlainText -Force

Remove-ExistingOutputFile -Path $pfxPath
try {
    Export-PfxCertificate -Cert $serverCertificate -FilePath $pfxPath -Password $securePassword -Force | Out-Null
} catch {
    throw "Could not export the SPECRI HTTPS server PFX to '$pfxPath': $($_.Exception.Message)"
}

Write-TextAtomically -Path $passwordPath -Text $password -Encoding ASCII

$sha = [Security.Cryptography.SHA256]::Create()
try {
    $fingerprint = ([BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($rootPath)))).Replace('-', ':')
} finally {
    $sha.Dispose()
}

$info = [ordered]@{
    createdAt = (Get-Date).ToUniversalTime().ToString('o')
    rootFingerprintSha256 = $fingerprint
    certificateSubject = $serverCertificate.Subject
    certificateExpiresAt = $serverCertificate.NotAfter.ToUniversalTime().ToString('o')
    lanAddresses = $addresses
    dataDirectory = $dataDirectory
}
Write-TextAtomically -Path $infoPath -Text ($info | ConvertTo-Json -Depth 4) -Encoding UTF8

Write-Host 'HTTPS certificate is ready.' -ForegroundColor Green
Write-Host "Host data: $dataDirectory"
Write-Host "Root CA SHA-256: $fingerprint"
Write-Host 'The host browser trusts this CA. Phones/tablets must install root-ca.cer once using the setup portal.'
Write-Host 'Do not export or share the root CA private key.'
