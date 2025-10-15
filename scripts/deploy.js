const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting EcoDAO contract deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  console.log("💰 Account balance:", (await deployer.getBalance()).toString(), "\n");

  // Deploy SensorRegistry
  console.log("📡 Deploying SensorRegistry...");
  const SensorRegistry = await hre.ethers.getContractFactory("SensorRegistry");
  const sensorRegistry = await SensorRegistry.deploy();
  await sensorRegistry.deployed();
  console.log("✅ SensorRegistry deployed to:", sensorRegistry.address);

  // Deploy DataIndex
  console.log("\n📊 Deploying DataIndex...");
  const DataIndex = await hre.ethers.getContractFactory("DataIndex");
  const dataIndex = await DataIndex.deploy();
  await dataIndex.deployed();
  console.log("✅ DataIndex deployed to:", dataIndex.address);

  // Deploy EcoToken with 1 million initial supply
  console.log("\n🪙 Deploying EcoToken...");
  const EcoToken = await hre.ethers.getContractFactory("EcoToken");
  const initialSupply = hre.ethers.utils.parseEther("1000000"); // 1M tokens
  const ecoToken = await EcoToken.deploy(initialSupply);
  await ecoToken.deployed();
  console.log("✅ EcoToken deployed to:", ecoToken.address);
  console.log("   Initial supply:", hre.ethers.utils.formatEther(initialSupply), "ECO");

  // Deploy TimelockVault
  console.log("\n🔒 Deploying TimelockVault...");
  const TimelockVault = await hre.ethers.getContractFactory("TimelockVault");
  const timelockVault = await TimelockVault.deploy();
  await timelockVault.deployed();
  console.log("✅ TimelockVault deployed to:", timelockVault.address);

  // Summary
  console.log("\n" + "=".repeat(60));
  console.log("📋 DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log("Network:", hre.network.name);
  console.log("Chain ID:", (await hre.ethers.provider.getNetwork()).chainId);
  console.log("\nContract Addresses:");
  console.log("-------------------");
  console.log("SensorRegistry:  ", sensorRegistry.address);
  console.log("DataIndex:       ", dataIndex.address);
  console.log("EcoToken:        ", ecoToken.address);
  console.log("TimelockVault:   ", timelockVault.address);
  console.log("\n💡 Add these addresses to your .env file:");
  console.log("-------------------------------------------");
  console.log(`VITE_SENSOR_REGISTRY_CONTRACT=${sensorRegistry.address}`);
  console.log(`VITE_DATA_INDEX_CONTRACT=${dataIndex.address}`);
  console.log(`VITE_ECO_TOKEN_CONTRACT=${ecoToken.address}`);
  console.log(`VITE_TIMELOCK_VAULT_CONTRACT=${timelockVault.address}`);
  console.log("=".repeat(60) + "\n");

  // Save addresses to a file for easy access
  const fs = require('fs');
  const addresses = {
    sensorRegistry: sensorRegistry.address,
    dataIndex: dataIndex.address,
    ecoToken: ecoToken.address,
    timelockVault: timelockVault.address,
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId,
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  };

  fs.writeFileSync(
    'deployed-addresses.json',
    JSON.stringify(addresses, null, 2)
  );
  console.log("📁 Contract addresses saved to: deployed-addresses.json\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
