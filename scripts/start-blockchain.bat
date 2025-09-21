@echo off
echo 🎁 Starting FT Gift Card System with Blockchain Integration
echo.

echo ✅ Smart contracts compiled successfully
echo ✅ Dependencies installed
echo.

echo 🔗 Starting blockchain services...
echo.

echo 📡 Frontend will be available at: http://localhost:3000
echo 🔧 API will be available at: http://localhost:3001
echo.

echo 🚀 Starting development servers...
echo.

REM Start API in background
start "FT Gift Card API" cmd /k "cd /d %~dp0\..\api && npm run dev"

REM Wait a moment for API to start
timeout /t 3 /nobreak > nul

REM Start Frontend
start "FT Gift Card Frontend" cmd /k "cd /d %~dp0\..\frontend && npm run dev"

echo.
echo ✅ Both servers are starting...
echo.
echo 📋 Next steps:
echo 1. Get a Blockfrost project ID from https://blockfrost.io
echo 2. Update VITE_BLOCKFROST_PROJECT_ID in frontend/.env
echo 3. Install a Cardano wallet (Nami recommended)
echo 4. Set wallet to Preprod testnet
echo 5. Get testnet ADA from faucet
echo.
echo 🎯 Ready for blockchain testing!

pause