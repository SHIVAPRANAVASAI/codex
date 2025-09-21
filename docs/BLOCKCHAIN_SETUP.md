# Blockchain Setup Guide

## 🎯 Overview

This guide will help you set up the complete blockchain integration for the FT Gift Card System on Cardano.

## ✅ Prerequisites Checklist

- [x] ✅ Aiken compiler installed and working
- [x] ✅ Smart contracts compiled successfully  
- [x] ✅ Frontend and API dependencies installed
- [ ] 🔧 Blockfrost API key configured
- [ ] 🔧 Cardano wallet installed and configured
- [ ] 🔧 Testnet ADA obtained

## 🔧 Step-by-Step Setup

### 1. Get Blockfrost API Access

1. **Sign up at [Blockfrost.io](https://blockfrost.io)**
2. **Create a new project**:
   - Choose "Cardano Preprod" network
   - Copy your project ID
3. **Update environment files**:
   ```bash
   # Update frontend/.env
   VITE_BLOCKFROST_PROJECT_ID=your_project_id_here
   
   # Update api/.env  
   BLOCKFROST_PROJECT_ID=your_project_id_here
   ```

### 2. Install Cardano Wallet

**Recommended: Nami Wallet**
1. Install from [namiwallet.io](https://namiwallet.io)
2. Create new wallet or import existing
3. **Important**: Switch to "Preprod Testnet"
   - Settings → Network → Preprod

**Alternative Wallets:**
- Eternl: [eternl.io](https://eternl.io)
- Flint: [flint-wallet.com](https://flint-wallet.com)
- Yoroi: [yoroi-wallet.com](https://yoroi-wallet.com)

### 3. Get Testnet ADA

1. **Copy your wallet address** from your wallet
2. **Visit Cardano Testnet Faucet**: 
   - [docs.cardano.org/cardano-testnet/tools/faucet](https://docs.cardano.org/cardano-testnet/tools/faucet)
3. **Request testnet ADA** (you'll get ~1000 ADA for testing)
4. **Wait for confirmation** (usually 1-2 minutes)

### 4. Start the System

**Option A: Use the startup script**
```bash
# Windows
scripts\start-blockchain.bat

# Linux/Mac
chmod +x scripts/start-blockchain.sh
./scripts/start-blockchain.sh
```

**Option B: Manual startup**
```bash
# Terminal 1 - API
cd api
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

### 5. Test Blockchain Integration

1. **Open browser**: http://localhost:3000
2. **Connect wallet**: Click "Connect Wallet" → Choose your wallet
3. **Verify connection**: Should show your address and balance
4. **Test minting**: 
   - Go to "Mint Gift Card"
   - Enter recipient address and value
   - Submit transaction
5. **Check transaction**: View on [Cardano Preprod Explorer](https://preprod.cardanoscan.io)

## 🔍 Verification Steps

### Smart Contract Verification
```bash
cd smart-contracts
..\aiken-x86_64-pc-windows-msvc\aiken.exe check
# Should show: "Summary 0 errors, 0 warnings"
```

### Blockchain Service Verification
1. Open browser console (F12)
2. Look for these messages:
   - ✅ "Blockchain service initialized"
   - ✅ "Smart contracts loaded successfully"
   - ✅ "Wallet connected to blockchain service"

### Transaction Verification
1. **Successful minting should show**:
   - Transaction hash
   - Policy ID
   - Token name
   - Confirmation message

2. **Check on blockchain explorer**:
   - Visit: https://preprod.cardanoscan.io
   - Search your transaction hash
   - Verify NFT was created

## 🐛 Troubleshooting

### Common Issues

**1. "Blockchain service not ready"**
- Check Blockfrost project ID is correct
- Verify network is set to "Preprod"
- Check browser console for errors

**2. "Wallet not detected"**
- Ensure wallet extension is installed
- Refresh the page
- Check wallet is unlocked

**3. "Transaction failed"**
- Verify sufficient ADA balance (need ~5 ADA for fees)
- Check recipient address is valid
- Ensure wallet is on Preprod testnet

**4. "Smart contract compilation failed"**
- Verify Aiken is installed correctly
- Check smart contract syntax
- Run `aiken check` for detailed errors

### Debug Mode

Enable detailed logging:
```bash
# Frontend debug
VITE_DEBUG=true npm run dev

# Check browser console for detailed logs
```

### Network Issues

**Verify Blockfrost connection:**
```bash
curl -H "project_id: YOUR_PROJECT_ID" \
  https://cardano-preprod.blockfrost.io/api/v0/health
```

## 📊 System Architecture

```
Frontend (React) 
    ↓ 
Blockchain Service (Lucid)
    ↓
Smart Contracts (Aiken)
    ↓
Cardano Preprod Testnet
    ↓
Blockfrost API
```

## 🎯 Testing Scenarios

### Scenario 1: Basic Gift Card Flow
1. Connect wallet with testnet ADA
2. Mint gift card (10 ADA value)
3. Send to another address
4. Recipient redeems gift card
5. Verify ADA transfer and NFT burn

### Scenario 2: Expiry Testing
1. Create gift card with 1-day expiry
2. Wait for expiry (or modify timestamp)
3. Attempt redemption
4. Verify rejection

### Scenario 3: Multi-wallet Testing
1. Use different wallets (Nami, Eternl)
2. Test cross-wallet transfers
3. Verify compatibility

## 🚀 Production Deployment

### Mainnet Migration
1. **Update network configuration**:
   ```bash
   VITE_CARDANO_NETWORK=Mainnet
   BLOCKFROST_URL=https://cardano-mainnet.blockfrost.io/api/v0
   ```

2. **Get mainnet Blockfrost project ID**
3. **Deploy smart contracts to mainnet**
4. **Update frontend configuration**
5. **Test with small amounts first**

### Security Considerations
- Validate all user inputs
- Implement proper error handling
- Use secure random number generation
- Audit smart contracts before mainnet
- Implement rate limiting
- Monitor for suspicious activity

## 📚 Additional Resources

- **Aiken Documentation**: https://aiken-lang.org
- **Lucid Documentation**: https://lucid.spacebudz.io  
- **Cardano Developer Portal**: https://developers.cardano.org
- **Blockfrost API Docs**: https://docs.blockfrost.io
- **Cardano Testnet Tools**: https://docs.cardano.org/cardano-testnet

## 🎉 Success Indicators

✅ Smart contracts compile without errors
✅ Wallet connects successfully  
✅ Transactions submit to blockchain
✅ NFTs appear in wallet
✅ Redemption burns NFT and transfers ADA
✅ All transactions visible on explorer

---

**🎁 Your blockchain-powered gift card system is now ready!**