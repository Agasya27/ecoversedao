#!/bin/bash

echo "🚀 Starting EcoDAO Application..."
echo "================================="
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
  echo ""
fi

# Check if contracts are compiled
if [ ! -d "contracts/artifacts" ]; then
  echo "🔨 Compiling smart contracts..."
  cd contracts && npm install --silent && npx hardhat compile && cd ..
  echo ""
fi

# Start Hardhat node and frontend concurrently
echo "🌐 Starting Hardhat node and Vite dev server..."
echo ""

npx concurrently \
  --names "HARDHAT,FRONTEND" \
  --prefix-colors "cyan,magenta" \
  "cd contracts && npx hardhat node" \
  "npm run dev"
