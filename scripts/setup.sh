#!/bin/bash

# FT Gift Card System Setup Script
echo "🎁 Setting up FT Gift Card System..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are installed"

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

# Install API dependencies
echo "📦 Installing API dependencies..."
cd api
npm install
cd ..

# Install smart contract dependencies (if Aiken is available)
echo "📦 Setting up smart contracts..."
cd smart-contracts
if command -v aiken &> /dev/null; then
    echo "✅ Aiken is installed"
    aiken check
else
    echo "⚠️  Aiken is not installed. Please install Aiken for smart contract development:"
    echo "   Visit: https://aiken-lang.org/installation-instructions"
fi
cd ..

# Create environment files
echo "📝 Creating environment files..."

# Frontend environment
cat > frontend/.env << EOL
VITE_API_URL=http://localhost:3001/api
VITE_CARDANO_NETWORK=Preprod
VITE_BLOCKFROST_PROJECT_ID=preprodYourProjectId
EOL

# API environment
cat > api/.env << EOL
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000
BLOCKFROST_URL=https://cardano-preprod.blockfrost.io/api/v0
BLOCKFROST_PROJECT_ID=preprodYourProjectId
EOL

echo "✅ Environment files created"

# Create .gitignore if it doesn't exist
if [ ! -f .gitignore ]; then
    cat > .gitignore << EOL
# Dependencies
node_modules/
*/node_modules/

# Environment files
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Build outputs
dist/
build/
*/dist/
*/build/

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# IDE files
.vscode/
.idea/
*.swp
*.swo

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Aiken build artifacts
smart-contracts/plutus.json
smart-contracts/artifacts/
EOL
fi

echo "✅ Setup completed successfully!"
echo ""
echo "🚀 Next steps:"
echo "1. Get a Blockfrost project ID from https://blockfrost.io"
echo "2. Update the BLOCKFROST_PROJECT_ID in frontend/.env and api/.env"
echo "3. Install a Cardano wallet (Nami, Eternl, etc.) and set it to Preprod testnet"
echo "4. Get testnet ADA from https://docs.cardano.org/cardano-testnet/tools/faucet"
echo "5. Start the development servers:"
echo "   - Frontend: cd frontend && npm run dev"
echo "   - API: cd api && npm run dev"
echo ""
echo "📚 Documentation:"
echo "   - Aiken: https://aiken-lang.org"
echo "   - Lucid: https://lucid.spacebudz.io"
echo "   - Cardano: https://docs.cardano.org"