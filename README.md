# FT Gift Card System - NFT-Based Digital Gifting

A secure, transparent, and automated digital gift card system built on Cardano blockchain where users can mint, send, redeem, and track gift cards as unique NFT assets.

## 🎯 Problem Statement

Traditional digital payments lack proof of unique ownership and gift cards are prone to fraud. This system solves these issues by leveraging NFTs on Cardano blockchain.

## 🚀 Features

- **Unique Digital Assets**: Each gift card is an NFT representing specific value
- **Secure Ownership**: Only wallet holder can redeem the NFT
- **Automated Workflow**: Smart contracts handle minting, transferring, and redemption
- **Transparent & Traceable**: All actions recorded on blockchain
- **Programmable Rules**: Expiry dates, bonus rewards, partial redemption

## 🏗️ Architecture

```
Frontend (React + Lucid Evolution) ↔ Smart Contracts (Aiken) ↔ Cardano Testnet
```

## 📁 Project Structure

```
ft-gift-card-system/
├── frontend/          # React app with wallet integration
├── smart-contracts/   # Aiken smart contracts
├── api/              # Backend API services
├── docs/             # Documentation
└── scripts/          # Deployment and utility scripts
```

## 🛠️ Tech Stack

- **Blockchain**: Cardano Testnet
- **Smart Contracts**: Aiken
- **Frontend**: React + TypeScript + Lucid Evolution
- **Wallet Integration**: Cardano wallet connectors
- **Styling**: Tailwind CSS

## 🚀 Quick Start

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up Cardano testnet wallet
4. Deploy smart contracts
5. Start frontend: `npm run dev`

## 👥 Team Workflow

- **Member 1**: Backend smart contracts & API
- **Member 2**: Frontend interface & wallet integration  
- **Member 3**: Testing, demo, and documentation

## 🎯 Hackathon Goals

- [x] Project setup and architecture
- [ ] Smart contract development
- [ ] Frontend wallet integration
- [ ] NFT minting functionality
- [ ] Gift card redemption system
- [ ] Demo and presentation