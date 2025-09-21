# FT Gift Card System Startup Script
Write-Host "🎁 Starting FT Gift Card System..." -ForegroundColor Green
Write-Host ""

# Kill any existing processes on our ports
Write-Host "🧹 Cleaning up existing processes..." -ForegroundColor Yellow
try {
    $processes3000 = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
    if ($processes3000) {
        $processes3000 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
        Write-Host "✅ Cleaned up port 3000" -ForegroundColor Green
    }
} catch {}

try {
    $processes3001 = Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue
    if ($processes3001) {
        $processes3001 | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
        Write-Host "✅ Cleaned up port 3001" -ForegroundColor Green
    }
} catch {}

Write-Host ""

# Start API server
Write-Host "🚀 Starting API server on port 3001..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\api'; npm run dev" -WindowStyle Normal

# Wait a moment for API to start
Start-Sleep -Seconds 3

# Start Frontend server
Write-Host "🚀 Starting Frontend server on port 3000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "✅ Services are starting..." -ForegroundColor Green
Write-Host ""
Write-Host "📡 Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "🔧 API: http://localhost:3001" -ForegroundColor White
Write-Host ""
Write-Host "🎯 Next steps:" -ForegroundColor Yellow
Write-Host "1. Get Blockfrost API key from https://blockfrost.io" -ForegroundColor White
Write-Host "2. Update frontend/.env with your project ID" -ForegroundColor White
Write-Host "3. Install Cardano wallet (Nami recommended)" -ForegroundColor White
Write-Host "4. Set wallet to Preprod testnet" -ForegroundColor White
Write-Host "5. Get testnet ADA from faucet" -ForegroundColor White
Write-Host ""
Write-Host "🎁 Ready for blockchain-powered gift cards!" -ForegroundColor Green

# Keep this window open
Read-Host "Press Enter to exit"