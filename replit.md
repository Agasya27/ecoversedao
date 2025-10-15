# EcoDAO - Decentralized Environmental Data Platform

## Overview

EcoDAO is a comprehensive Web3 application that enables environmental monitoring through blockchain technology and decentralized storage. The platform allows users to:

- Upload environmental sensor data (CSV/JSON) which is converted to NDJSON
- Store data on Filecoin via Lighthouse with cryptographic proof (PoDSI)
- Register data on-chain using Ethereum smart contracts
- Verify data signatures and storage proofs
- Visualize sensor readings with interactive charts

## Recent Changes

### December 2025 - Initial Implementation
- Implemented complete smart contract suite (SensorRegistry, DataIndex, EcoToken, TimelockVault)
- Built React frontend with MetaMask wallet integration
- Created Lighthouse SDK integration for Filecoin storage
- Developed CLI uploader for simulated environmental data
- Added demo mode for testing without API keys
- Configured Hardhat development environment
- Set up comprehensive contract testing with Mocha/Chai

## Project Architecture

### Frontend (React + Vite)
- **Pages**: Home, Upload, Sensor Detail, Verify
- **Components**: WalletButton, DemoBanner, NetworkIndicator, TransactionStatus
- **Hooks**: useMetaMask for Web3 wallet integration
- **Libraries**: ethers.js, Chart.js, papaparse, Lighthouse SDK

### Smart Contracts (Solidity ^0.8.17)
- **SensorRegistry**: Device registration and metadata storage
- **DataIndex**: On-chain index mapping devices to IPFS CIDs
- **EcoToken**: ERC-20 token for ecosystem incentives
- **TimelockVault**: Time-locked encrypted data storage

### Backend Services
- **Hardhat Node**: Local Ethereum development network
- **Express Server**: Vite dev server for frontend
- **Lighthouse**: Decentralized storage via Filecoin
- **CLI Uploader**: Automated data ingestion and signing

## User Preferences

### Development Workflow
- Use Replit Secrets for all sensitive values (API keys, private keys)
- Demo mode should activate automatically when secrets are missing
- All blockchain interactions should show clear transaction status
- Error states must be user-friendly with actionable messages

### Code Style
- TypeScript for type safety across frontend and backend
- Comprehensive NatSpec documentation in smart contracts
- Component-based React architecture with reusable patterns
- Environment-based configuration (never hardcode secrets)

## How to Run

### On Replit (Recommended)
1. Add Replit Secrets:
   - `LIGHTHOUSE_API_KEY` - Get from lighthouse.storage
   - `VITE_LIGHTHOUSE_API_KEY` - Same value as above
   - `PRIVATE_KEY` - Use Hardhat default for local dev
   
2. Click the **Run** button - this executes `start.sh` which:
   - Installs dependencies
   - Compiles contracts
   - Starts Hardhat node and Vite dev server concurrently

3. Deploy contracts (one time):
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```
   
4. Add contract addresses to Replit Secrets (shown in deploy output)

5. Upload sample data:
   ```bash
   node uploader/simulated_uploader.js --device=sensor_001 --city="San Francisco"
   ```

### Demo Mode
If Lighthouse API key is not set, the app automatically runs in demo mode:
- Shows demo banner with clear instructions
- Uses sample data from `client/public/data/sample_metadata.json`
- Simulates CIDs without actual uploads to Filecoin
- All blockchain features still work with MetaMask

### Testing
Run contract tests:
```bash
npx hardhat test
```

## File Structure

```
├── contracts/              # Solidity smart contracts
├── scripts/               # Deployment and setup scripts
├── test/                  # Contract unit tests
├── uploader/              # CLI data uploader
├── client/
│   ├── src/
│   │   ├── pages/         # Route pages
│   │   ├── components/    # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities and helpers
│   └── public/data/       # Demo mode sample data
├── hardhat.config.js      # Hardhat configuration
├── start.sh              # Main startup script
└── .env.example          # Environment template

```

## Key Features

### 1. Wallet Integration
- MetaMask connection with network detection
- Account management and chain switching
- Transaction status tracking with block explorer links

### 2. Data Upload Flow
1. User selects CSV or JSON file
2. Frontend converts to NDJSON format
3. Data uploaded to Lighthouse/Filecoin
4. Signature created using wallet's private key
5. CIDs registered on-chain via DataIndex contract

### 3. Data Verification
- Fetch storage proofs (PoDSI) from Lighthouse API
- Display deal information (miner, deal ID, piece CID)
- Verify data signatures against registered device public keys
- View complete data provenance on blockchain

### 4. Data Visualization
- Time-series charts for PM2.5, temperature, humidity
- Support for multiple data types (air quality, weather)
- Raw data viewer with export capability
- Responsive design for all screen sizes

## Environment Variables

### Required Secrets (Replit)
- `LIGHTHOUSE_API_KEY` - Lighthouse API key for uploads
- `VITE_LIGHTHOUSE_API_KEY` - Client-side Lighthouse key
- `PRIVATE_KEY` - Ethereum wallet private key

### Optional Secrets
- `WEB3_STORAGE_TOKEN` - Web3.Storage fallback
- `RPC_URL` - Blockchain RPC (defaults to localhost:8545)
- `CHAIN_ID` - Network chain ID (defaults to 31337)

### Contract Addresses (after deployment)
- `VITE_SENSOR_REGISTRY_CONTRACT`
- `VITE_DATA_INDEX_CONTRACT`
- `VITE_ECO_TOKEN_CONTRACT`
- `VITE_TIMELOCK_VAULT_CONTRACT`

## Troubleshooting

### Common Issues

**Contracts not deployed**
- Run: `npx hardhat run scripts/deploy.js --network localhost`
- Add returned addresses to Replit Secrets

**MetaMask not connecting**
- Ensure MetaMask is installed
- Switch to localhost network (Chain ID: 31337, RPC: http://127.0.0.1:8545)
- Refresh page after network change

**Upload fails**
- Check `VITE_LIGHTHOUSE_API_KEY` is set in Secrets
- Demo mode activates automatically if key is missing
- Check browser console for detailed errors

**Hardhat node issues**
- Port 8545 must be free
- Check console for startup errors
- Run `npx hardhat clean` if compilation fails

## Technology Stack

### Blockchain
- Solidity ^0.8.17
- Hardhat development environment
- OpenZeppelin contracts
- ethers.js v5

### Frontend
- React 18 + TypeScript
- Vite build tool
- Tailwind CSS + Shadcn UI
- Wouter for routing
- Chart.js for visualizations

### Storage
- Lighthouse (Filecoin/IPFS)
- Web3.Storage (optional fallback)

### Testing
- Mocha + Chai for contract tests
- React Testing Library (future)

## Next Steps

Future enhancements planned:
- Multi-device dashboard with filtering
- Real-time data streaming via WebSockets
- Advanced analytics and trend analysis
- Mobile responsive improvements
- DAO governance implementation
- Token economics and staking
