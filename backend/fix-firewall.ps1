# ============================================================================
# SmartPay Backend - Windows Firewall Fix
# ============================================================================
# This script adds a Windows Firewall rule to allow incoming connections
# on port 8001 for the SmartPay backend server
# ============================================================================

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "SmartPay Backend - Firewall Configuration" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: This script must be run as Administrator" -ForegroundColor Red
    Write-Host ""
    Write-Host "To run as Administrator:" -ForegroundColor Yellow
    Write-Host "1. Right-click PowerShell" -ForegroundColor Yellow
    Write-Host "2. Select 'Run as Administrator'" -ForegroundColor Yellow
    Write-Host "3. Navigate to this directory and run the script again" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host "Running with Administrator privileges" -ForegroundColor Green
Write-Host ""

# Port configuration
$portNumber = 8001
$displayName = "SmartPay Backend Port " + $portNumber

# Check if rule already exists
Write-Host "Checking for existing firewall rule..." -ForegroundColor Yellow
$existingRule = Get-NetFirewallRule -DisplayName $displayName -ErrorAction SilentlyContinue

if ($existingRule) {
    Write-Host "Firewall rule already exists. Removing old rule..." -ForegroundColor Yellow
    Remove-NetFirewallRule -DisplayName $displayName
    Write-Host "Old rule removed" -ForegroundColor Green
    Write-Host ""
}

# Add new firewall rule
Write-Host "Adding new firewall rule for port $portNumber..." -ForegroundColor Yellow

try {
    New-NetFirewallRule `
        -DisplayName $displayName `
        -Direction Inbound `
        -Protocol TCP `
        -LocalPort $portNumber `
        -Action Allow `
        -Profile Any `
        -Enabled True `
        -Description "Allow incoming connections to SmartPay backend server"
    
    Write-Host "Firewall rule added successfully!" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "Failed to add firewall rule: $_" -ForegroundColor Red
    Write-Host ""
    exit 1
}

# Display network information
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "Network Information" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Get all IPv4 addresses
$networkInterfaces = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -notlike "*Loopback*" }

Write-Host "Your computer's IP addresses:" -ForegroundColor White
foreach ($interface in $networkInterfaces) {
    $interfaceName = $interface.InterfaceAlias
    $ipAddress = $interface.IPAddress
    Write-Host "  - $interfaceName : $ipAddress" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "Configuration Complete!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Make sure your backend server is running (npm run dev)" -ForegroundColor White
Write-Host "2. Update the mobile app config with one of the IP addresses above" -ForegroundColor White
Write-Host "3. Ensure your mobile device is on the same WiFi network" -ForegroundColor White
Write-Host "4. Test the connection from your mobile app" -ForegroundColor White
Write-Host ""
