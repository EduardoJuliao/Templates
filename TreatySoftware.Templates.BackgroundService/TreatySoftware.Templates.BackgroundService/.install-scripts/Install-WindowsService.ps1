#Requires -RunAsAdministrator
<#
.SYNOPSIS
    Installs the Background Service as a Windows Service.

.DESCRIPTION
    This script publishes the .NET application and installs it as a Windows Service.
    It handles service creation, configuration, and startup.

.PARAMETER ServiceName
    The name of the Windows Service. Default: "HangfireWorkerService"

.PARAMETER DisplayName
    The display name shown in Services management console. Default: "Hangfire Worker Service"

.PARAMETER Description
    The service description. Default: "Background job processing service with Hangfire"

.PARAMETER InstallPath
    The installation directory. Default: "C:\Services\HangfireWorkerService"

.PARAMETER StartupType
    Service startup type: Automatic, Manual, or Disabled. Default: "Automatic"

.PARAMETER Environment
    The ASPNETCORE_ENVIRONMENT value. Default: "Production"

.EXAMPLE
    .\Install-WindowsService.ps1

.EXAMPLE
    .\Install-WindowsService.ps1 -ServiceName "MyService" -InstallPath "D:\Services\MyService"

.EXAMPLE
    .\Install-WindowsService.ps1 -Uninstall

.NOTES
    Requires Administrator privileges.
    Run from the project directory containing the .csproj file.
#>

[CmdletBinding()]
param(
    [Parameter()]
    [string]$ServiceName = "HangfireWorkerService",

    [Parameter()]
    [string]$DisplayName = "Hangfire Worker Service",

    [Parameter()]
    [string]$Description = "Background job processing service with Hangfire",

    [Parameter()]
    [string]$InstallPath = "C:\Services\HangfireWorkerService",

    [Parameter()]
    [ValidateSet("Automatic", "Manual", "Disabled")]
    [string]$StartupType = "Automatic",

    [Parameter()]
    [string]$Environment = "Production",

    [Parameter()]
    [switch]$Uninstall,

    [Parameter()]
    [switch]$Force
)

$ErrorActionPreference = "Stop"

function Write-Step {
    param([string]$Message)
    Write-Host "`n>> $Message" -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "   [OK] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "   [WARN] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "   [ERROR] $Message" -ForegroundColor Red
}

# Check if running as Administrator
$currentPrincipal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $currentPrincipal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Error "This script must be run as Administrator."
    Write-Host "Right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    exit 1
}

# Uninstall mode
if ($Uninstall) {
    Write-Step "Uninstalling Windows Service: $ServiceName"

    $service = Get-Service -Name $ServiceName -ErrorAction SilentlyContinue
    if ($service) {
        if ($service.Status -eq 'Running') {
            Write-Host "   Stopping service..." -ForegroundColor Yellow
            Stop-Service -Name $ServiceName -Force
            Start-Sleep -Seconds 2
        }

        Write-Host "   Removing service..." -ForegroundColor Yellow
        sc.exe delete $ServiceName | Out-Null
        Write-Success "Service '$ServiceName' has been removed."
    }
    else {
        Write-Warning "Service '$ServiceName' not found."
    }

    if ($Force -and (Test-Path $InstallPath)) {
        Write-Host "   Removing installation directory..." -ForegroundColor Yellow
        Remove-Item -Path $InstallPath -Recurse -Force
        Write-Success "Installation directory removed."
    }

    exit 0
}

# Find the project file
$projectFile = Get-ChildItem -Path "..\" -Filter "*.csproj" -File | Where-Object { $_.Name -notlike "*.Template.csproj" } | Select-Object -First 1
if (-not $projectFile) {
    Write-Error "No .csproj file found in parent directory."
    exit 1
}

$projectDir = $projectFile.DirectoryName
$projectName = $projectFile.BaseName

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Windows Service Installation Script" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Project:      $projectName"
Write-Host "  Service Name: $ServiceName"
Write-Host "  Install Path: $InstallPath"
Write-Host "  Environment:  $Environment"
Write-Host ""

# Check if service already exists
$existingService = Get-Service -Name $ServiceName -ErrorAction SilentlyContinue
if ($existingService) {
    if (-not $Force) {
        Write-Warning "Service '$ServiceName' already exists."
        $response = Read-Host "Do you want to reinstall? (y/N)"
        if ($response -ne 'y' -and $response -ne 'Y') {
            Write-Host "Installation cancelled." -ForegroundColor Yellow
            exit 0
        }
    }

    Write-Step "Removing existing service"
    if ($existingService.Status -eq 'Running') {
        Stop-Service -Name $ServiceName -Force
        Start-Sleep -Seconds 2
    }
    sc.exe delete $ServiceName | Out-Null
    Write-Success "Existing service removed."
}

# Publish the application
Write-Step "Publishing application"
$publishOutput = dotnet publish "$projectDir" -c Release -o $InstallPath --self-contained false 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to publish application."
    Write-Host $publishOutput -ForegroundColor Red
    exit 1
}
Write-Success "Application published to $InstallPath"

# Find the executable
$exePath = Join-Path $InstallPath "$projectName.exe"
if (-not (Test-Path $exePath)) {
    Write-Error "Executable not found at: $exePath"
    exit 1
}

# Create the Windows Service
Write-Step "Creating Windows Service"

$serviceParams = @{
    Name           = $ServiceName
    BinaryPathName = $exePath
    DisplayName    = $DisplayName
    Description    = $Description
    StartupType    = $StartupType
}

New-Service @serviceParams | Out-Null
Write-Success "Service '$ServiceName' created."

# Set environment variable for the service
Write-Step "Configuring service environment"
$regPath = "HKLM:\SYSTEM\CurrentControlSet\Services\$ServiceName"
$envValue = "ASPNETCORE_ENVIRONMENT=$Environment"

# Create Environment multi-string value
Set-ItemProperty -Path $regPath -Name "Environment" -Value @($envValue) -Type MultiString
Write-Success "Environment set to: $Environment"

# Configure service recovery options (restart on failure)
Write-Step "Configuring service recovery"
sc.exe failure $ServiceName reset= 86400 actions= restart/5000/restart/10000/restart/30000 | Out-Null
Write-Success "Recovery options configured (restart on failure)."

# Start the service
Write-Step "Starting service"
Start-Service -Name $ServiceName
Start-Sleep -Seconds 3

$service = Get-Service -Name $ServiceName
if ($service.Status -eq 'Running') {
    Write-Success "Service is running."
}
else {
    Write-Warning "Service status: $($service.Status)"
    Write-Host "   Check Event Viewer for details." -ForegroundColor Yellow
}

# Summary
Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  Installation Complete!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Service Name:   $ServiceName"
Write-Host "  Status:         $($service.Status)"
Write-Host "  Install Path:   $InstallPath"
Write-Host "  Dashboard URL:  http://localhost:5000/hangfire"
Write-Host ""
Write-Host "  Useful commands:" -ForegroundColor Cyan
Write-Host "    Start-Service -Name $ServiceName"
Write-Host "    Stop-Service -Name $ServiceName"
Write-Host "    Restart-Service -Name $ServiceName"
Write-Host "    Get-Service -Name $ServiceName"
Write-Host ""
Write-Host "  To uninstall:" -ForegroundColor Cyan
Write-Host "    .\Install-WindowsService.ps1 -Uninstall"
Write-Host ""

# Check if firewall rule might be needed
$firewallRule = Get-NetFirewallRule -DisplayName "$DisplayName" -ErrorAction SilentlyContinue
if (-not $firewallRule) {
    Write-Host "  Note: You may need to create a firewall rule for port 5000:" -ForegroundColor Yellow
    Write-Host "    New-NetFirewallRule -DisplayName '$DisplayName' -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow" -ForegroundColor Gray
    Write-Host ""
}
