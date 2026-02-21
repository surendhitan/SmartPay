# Kill any process using port 8001
# Run this if you get "EADDRINUSE" error

Write-Host "Checking for processes using port 8001..." -ForegroundColor Yellow

$connections = netstat -ano | findstr :8001

if ($connections) {
    Write-Host "Found processes using port 8001:" -ForegroundColor Cyan
    Write-Host $connections
    
    # Extract PIDs and kill them
    $pids = $connections | ForEach-Object {
        if ($_ -match '\s+(\d+)\s*$') {
            $matches[1]
        }
    } | Select-Object -Unique
    
    foreach ($pid in $pids) {
        Write-Host "Killing process $pid..." -ForegroundColor Red
        taskkill /F /PID $pid 2>$null
    }
    
    Write-Host "`nPort 8001 is now free!" -ForegroundColor Green
} else {
    Write-Host "No processes found using port 8001." -ForegroundColor Green
}

Write-Host "`nYou can now run: npm run dev" -ForegroundColor Cyan
