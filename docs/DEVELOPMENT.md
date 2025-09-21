# Development Guide

## Prerequisites

- Node.js 18+ and npm
- Aiken (for smart contract development)
- Cardano wallet (Nami, Eternl, etc.)
- Blockfrost account for Cardano API access

## Quick Start

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd ft-gift-card-system
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   ```

2. **Get Blockfrost API Key**
   - Sign up at [blockfrost.io](https://blockfrost.io)
   - Create a new project for Cardano Preprod
   - Copy your project ID

3. **Update Environment Variables**
   ```bash
   # Update frontend/.env
   VITE_BLOCKFROST_PROJECT_ID=your_project_id_here
   
   # Update api/.env
   BLOCKFROST_PROJECT_ID=your_project_id_here
   ```

4. **Start Development Servers**
   ```bash
   # Terminal 1 - Frontend
   cd frontend
   npm run dev
   
   # Terminal 2 - API
   cd api
   npm run dev
   ```

## Smart Contract Development

### Aiken Setup
```bash
# Install Aiken
curl -sSfL https://install.aiken-lang.org | bash

# Verify installation
aiken --version

# Check smart contracts
cd smart-contracts
aiken check
```

### Contract Structure
- `validators/gift_card.ak` - Main gift card validator
- `lib/types.ak` - Common type definitions

### Building Contracts
```bash
cd smart-contracts
aiken build
```

## Frontend Development

### Tech Stack
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Lucid Evolution for Cardano integration
- React Router for navigation

### Key Components
- `WalletContext` - Manages wallet connection
- `Header` - Navigation and wallet status
- `WalletConnector` - Multi-wallet support
- Pages: Home, Dashboard, Mint, Redeem

### Wallet Integration
The app supports multiple Cardano wallets:
- Nami
- Eternl
- Flint
- Yoroi
- Gero
- Typhon

## API Development

### Tech Stack
- Express.js with TypeScript
- Lucid Cardano for blockchain interaction
- Blockfrost for Cardano API

### Endpoints
- `GET /api/gift-cards/:walletAddress` - Get gift cards for wallet
- `POST /api/gift-cards/mint` - Mint new gift card
- `POST /api/gift-cards/redeem` - Redeem gift card
- `GET /api/gift-cards/details/:tokenName` - Get gift card details

## Testing

### Frontend Testing
```bash
cd frontend
npm test
```

### Smart Contract Testing
```bash
cd smart-contracts
aiken test
```

### API Testing
```bash
cd api
npm test
```

## Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy dist/ folder
```

### API (Railway/Heroku)
```bash
cd api
npm run build
# Deploy with environment variables
```

### Smart Contracts (Cardano Mainnet)
```bash
cd smart-contracts
aiken build --target mainnet
# Deploy using Cardano CLI or Lucid
```

## Troubleshooting

### Common Issues

1. **Wallet Not Detected**
   - Ensure wallet extension is installed
   - Check wallet is set to correct network (Preprod for testnet)
   - Refresh page after installing wallet

2. **Blockfrost Errors**
   - Verify project ID is correct
   - Check network matches (Preprod vs Mainnet)
   - Ensure API key has sufficient quota

3. **Transaction Failures**
   - Check wallet has sufficient ADA for fees
   - Verify UTxOs are available
   - Check smart contract validation logic

4. **Build Errors**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Verify all environment variables are set

### Debug Mode
Enable debug logging:
```bash
# Frontend
VITE_DEBUG=true npm run dev

# API
DEBUG=* npm run dev
```

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## Resources

- [Aiken Documentation](https://aiken-lang.org)
- [Lucid Documentation](https://lucid.spacebudz.io)
- [Cardano Developer Portal](https://developers.cardano.org)
- [Blockfrost API](https://docs.blockfrost.io)
- [Cardano Testnet Faucet](https://docs.cardano.org/cardano-testnet/tools/faucet)