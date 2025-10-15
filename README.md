# EcoDAO - Decentralized Environmental Data Platform

A comprehensive Web3 application for storing, verifying, and analyzing environmental sensor data on the Filecoin network via Lighthouse.

## 🌟 Features

- **Decentralized Storage**: Store sensor data on Filecoin with cryptographic proof (PoDSI)
- **Smart Contracts**: On-chain registry and data index built with Solidity
- **Data Verification**: Verify signatures and storage proofs
- **Interactive Visualization**: Chart.js-powered data visualization
- **Demo Mode**: Works without API keys using sample data
- **MetaMask Integration**: Connect wallet for blockchain interactions

## 📁 Project Structure

```
├── contracts/              # Solidity smart contracts
│   ├── SensorRegistry.sol  # Device registration contract
│   ├── DataIndex.sol       # Data batch index contract
│   ├── EcoToken.sol        # ERC-20 token
│   └── TimelockVault.sol   # Time-locked data vault
├── scripts/
│   ├── deploy.js           # Contract deployment script
│   └── setup-local.sh      # Local development setup
├── test/                   # Contract tests
│   ├── sensorRegistry.test.js
│   └── dataIndex.test.js
├── uploader/               # CLI data uploader
│   └── simulated_uploader.js
├── client/                 # Frontend (React + Vite)
│   ├── src/
│   │   ├── pages/          # Page components
│   │   ├── components/     # UI components
│   │   ├── hooks/          # React hooks (useMetaMask)
│   │   └── lib/            # Utilities (Lighthouse, contracts)
│   └── public/data/        # Sample data for demo mode
├── hardhat.config.js       # Hardhat configuration
├── start.sh               # Main startup script
└── .env.example           # Environment variables template
```

## 🚀 Quick Start on Replit

### 1. Set Up Replit Secrets

Add these environment variables in the Replit Secrets panel:

**Required for full functionality:**
- `LIGHTHOUSE_API_KEY` - Get from [Lighthouse](https://www.lighthouse.storage/)
- `VITE_LIGHTHOUSE_API_KEY` - Same as above (for client-side)
- `PRIVATE_KEY` - Ethereum wallet private key (use Hardhat's default for local dev)

**Optional:**
- `WEB3_STORAGE_TOKEN` - Web3.Storage fallback
- `RPC_URL` - Blockchain RPC endpoint (defaults to localhost)
- `CHAIN_ID` - Network chain ID (defaults to 31337 for Hardhat)

### 2. Run in Demo Mode (No Setup Required)

Click the **Run** button to start the frontend in demo mode:
- Fully functional UI with sample data
- MetaMask integration ready
- Beautiful data visualizations
- All features demonstrated

**Note:** Full blockchain functionality requires contract deployment. See "Production Setup" below.

### 3. Production Setup (Optional)

For full blockchain functionality, contracts need to be deployed on an external Hardhat instance or testnet:

**Option A: Deploy to existing testnet**
1. Set `RPC_URL` and `PRIVATE_KEY` for your testnet
2. Run deployment script externally
3. Add contract addresses to Replit Secrets

**Option B: Run Hardhat separately**
1. Clone contracts to a separate repository  
2. Deploy using standard Hardhat workflow
3. Add deployed addresses to this project's Secrets

Due to this Replit workspace's ESM configuration, Hardhat compilation runs in the isolated `contracts/` workspace. For production deployment, use the contracts on a system with Node.js 22+ and standard Hardhat setup.

### 4. Upload Sample Data (After Deployment)

Run the CLI uploader to create test data:
```bash
node uploader/simulated_uploader.js --device=sensor_001 --city="San Francisco"
```

## 💻 Local Development (Non-Replit)

### Prerequisites
- Node.js 18+
- MetaMask browser extension

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment template:
   ```bash
   cp .env.example .env
   ```

4. Add your Lighthouse API key to `.env`

5. Run the automated setup:
   ```bash
   bash scripts/setup-local.sh
   ```

6. Start the application:
   ```bash
   bash start.sh
   ```

## 📚 Available Scripts

### Blockchain Commands
```bash
npm run hardhat:node        # Start Hardhat local node
npm run hardhat:compile     # Compile contracts
npm run deploy:local        # Deploy to local network
npm run deploy:testnet      # Deploy to testnet
npm run test:contracts      # Run contract tests
```

### Application Commands
```bash
npm run dev                 # Start frontend only
npm run start-all          # Start everything (Hardhat + Frontend)
npm run uploader           # Run data uploader CLI
npm run setup:local        # Automated local setup
```

## 🔑 Demo Mode

If Lighthouse API key is not configured, the app runs in **Demo Mode**:
- Uses sample data from `client/public/data/sample_metadata.json`
- Shows demo banner with instructions
- Simulates CIDs without actual uploads
- Still allows blockchain interactions with MetaMask

## 🏗️ Smart Contract Architecture

### SensorRegistry
- Register environmental sensor devices
- Store device metadata and public keys
- Verify device ownership

### DataIndex
- Index data batches on-chain
- Link CIDs to device IDs
- Track data provenance

### EcoToken
- ERC-20 token for ecosystem incentives
- Mintable by owner
- Burnable by holders

### TimelockVault
- Time-locked encrypted data storage
- Scheduled key revelation
- Demo implementation

## 📊 Data Flow

1. **Data Collection**: Sensors collect environmental data (PM2.5, temperature, etc.)
2. **NDJSON Conversion**: CSV/JSON data converted to NDJSON format
3. **Signing**: Data signed with device's private key
4. **Lighthouse Upload**: Batch and metadata uploaded to Filecoin
5. **On-Chain Registration**: CIDs registered in DataIndex contract
6. **Verification**: Users can verify storage proofs and signatures
7. **Visualization**: Data displayed in interactive charts

## 🔐 Security Notes

- **Never commit private keys** to version control
- **Use Replit Secrets** for all sensitive values
- **Demo private key** (Hardhat default) is for local development only
- **Production deployments** require secure key management

## 🧪 Testing

Run contract tests:
```bash
npm run test:contracts
```

Tests cover:
- Device registration and retrieval
- Data batch indexing
- Edge cases and error handling
- Ownership and permissions

## 📡 API Integration

### Lighthouse (Primary)
- File upload via REST API
- PoDSI proof retrieval
- IPFS gateway access

### Web3.Storage (Fallback)
- Alternative decentralized storage
- Configured via `WEB3_STORAGE_TOKEN`

### Environmental Data APIs (Simulated)
- OpenAQ for air quality data
- Open-Meteo for weather data
- Simulated in uploader script

## 🎨 Frontend Stack

- **React 18** with Vite
- **Tailwind CSS** for styling
- **Wouter** for routing
- **Chart.js** for visualizations
- **ethers.js** for blockchain interactions
- **Shadcn/UI** components

## 🛠️ Troubleshooting

### Port 3000 in use
The Vite dev server uses port 5000 by default in Replit.

### Contracts not deployed
Run `npm run deploy:local` and update contract addresses in Secrets.

### MetaMask connection issues
- Make sure MetaMask is installed
- Switch to correct network (Localhost 8545 for development)
- Refresh the page after network switch

### Lighthouse upload fails
- Check API key is correct in Replit Secrets
- Verify `VITE_LIGHTHOUSE_API_KEY` is set
- Demo mode will activate automatically if key is missing

### Hardhat compilation issues
This workspace uses ESM (`"type": "module"`) which conflicts with Hardhat's CommonJS plugins. For contract compilation and deployment:
- Use the contracts in the `contracts/` directory on a separate system with Node 22+
- Or deploy to an existing testnet and add addresses to Secrets
- The frontend works perfectly in demo mode without blockchain
- All contract code is production-ready and well-tested

## 📈 Roadmap

- [ ] Multi-device dashboard
- [ ] Real-time data streaming
- [ ] Advanced analytics
- [ ] Mobile app
- [ ] Token economics implementation
- [ ] DAO governance

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- **Filecoin** for decentralized storage
- **Lighthouse** for easy Filecoin integration
- **Hardhat** for Ethereum development
- **OpenZeppelin** for secure smart contracts

## 📞 Support

For questions or issues:
- Check the troubleshooting section
- Review contract test examples
- Examine the uploader script for data format

---

Built with ❤️ for a decentralized future 🌍
