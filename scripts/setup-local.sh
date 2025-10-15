#!/bin/bash

echo "🔧 EcoDAO Local Setup Script"
echo "=============================="
echo ""

# Install dependencies
echo "📦 Installing npm dependencies..."
npm install
echo ""

# Compile contracts
echo "🔨 Compiling smart contracts..."
npx hardhat compile
echo ""

# Start Hardhat node in background
echo "🌐 Starting Hardhat local node..."
npx hardhat node &
HARDHAT_PID=$!
echo "   Node PID: $HARDHAT_PID"
echo ""

# Wait for node to be ready
echo "⏳ Waiting for Hardhat node to be ready..."
sleep 5
echo ""

# Deploy contracts
echo "🚀 Deploying contracts to local network..."
npx hardhat run scripts/deploy.js --network localhost
echo ""

echo "✅ Local setup complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Copy contract addresses from above to your .env file"
echo "   2. Add your Lighthouse API key to .env (or run in demo mode)"
echo "   3. Run 'npm run dev' to start the frontend"
echo "   4. Run 'npm run uploader' to upload sample data"
echo ""
echo "💡 To stop Hardhat node: kill $HARDHAT_PID"
echo ""
