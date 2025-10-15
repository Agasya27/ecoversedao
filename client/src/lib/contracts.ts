import { ethers } from 'ethers';

// Contract ABIs (will be populated from compiled contracts)
export const SENSOR_REGISTRY_ABI = [
  "event DeviceRegistered(string indexed deviceId, address indexed owner, string pubKey, string location, uint256 timestamp)",
  "function registerDevice(string deviceId, string pubKey, string location) external",
  "function getDevice(string deviceId) external view returns (string deviceId, string pubKey, string location, uint256 registeredAt, address owner)",
  "function isDeviceRegistered(string deviceId) external view returns (bool)"
];

export const DATA_INDEX_ABI = [
  "event DataRegistered(uint256 indexed id, string indexed deviceId, string batchCid, string metadataCid, uint256 timestamp, string signature, address indexed submitter)",
  "function registerData(string deviceId, string batchCid, string metadataCid, uint256 timestamp, string signature) external returns (uint256)",
  "function getRecord(uint256 id) external view returns (uint256 id, string deviceId, string batchCid, string metadataCid, uint256 timestamp, string signature, address submitter)",
  "function latestForDevice(string deviceId) external view returns (uint256)"
];

export const ECO_TOKEN_ABI = [
  "function name() external view returns (string)",
  "function symbol() external view returns (string)",
  "function decimals() external view returns (uint8)",
  "function totalSupply() external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)",
  "function transfer(address to, uint256 amount) external returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)"
];

export const TIMELOCK_VAULT_ABI = [
  "event VaultCreated(uint256 indexed id, string cid, uint256 unlockAt, address indexed creator)",
  "function createVault(string cid, uint256 unlockAt) external returns (uint256)",
  "function getVault(uint256 id) external view returns (uint256 id, string cid, uint256 unlockAt, address creator, bool revealed)",
  "function revealKey(uint256 id, string key) external"
];

/**
 * Get contract addresses from environment or local storage
 */
export function getContractAddresses() {
  const fromEnv = {
    sensorRegistry: import.meta.env.VITE_SENSOR_REGISTRY_CONTRACT,
    dataIndex: import.meta.env.VITE_DATA_INDEX_CONTRACT,
    ecoToken: import.meta.env.VITE_ECO_TOKEN_CONTRACT,
    timelockVault: import.meta.env.VITE_TIMELOCK_VAULT_CONTRACT,
  };

  // Try to get from localStorage if not in env (for local development)
  const fromStorage = {
    sensorRegistry: localStorage.getItem('SENSOR_REGISTRY_CONTRACT'),
    dataIndex: localStorage.getItem('DATA_INDEX_CONTRACT'),
    ecoToken: localStorage.getItem('ECO_TOKEN_CONTRACT'),
    timelockVault: localStorage.getItem('TIMELOCK_VAULT_CONTRACT'),
  };

  return {
    sensorRegistry: fromEnv.sensorRegistry || fromStorage.sensorRegistry || '',
    dataIndex: fromEnv.dataIndex || fromStorage.dataIndex || '',
    ecoToken: fromEnv.ecoToken || fromStorage.ecoToken || '',
    timelockVault: fromEnv.timelockVault || fromStorage.timelockVault || '',
  };
}

/**
 * Save contract addresses to localStorage (for local development)
 */
export function saveContractAddresses(addresses: {
  sensorRegistry?: string;
  dataIndex?: string;
  ecoToken?: string;
  timelockVault?: string;
}) {
  if (addresses.sensorRegistry) {
    localStorage.setItem('SENSOR_REGISTRY_CONTRACT', addresses.sensorRegistry);
  }
  if (addresses.dataIndex) {
    localStorage.setItem('DATA_INDEX_CONTRACT', addresses.dataIndex);
  }
  if (addresses.ecoToken) {
    localStorage.setItem('ECO_TOKEN_CONTRACT', addresses.ecoToken);
  }
  if (addresses.timelockVault) {
    localStorage.setItem('TIMELOCK_VAULT_CONTRACT', addresses.timelockVault);
  }
}

/**
 * Get SensorRegistry contract instance
 */
export function getSensorRegistryContract(
  signerOrProvider: ethers.Signer | ethers.providers.Provider
) {
  const addresses = getContractAddresses();
  if (!addresses.sensorRegistry) {
    throw new Error('SensorRegistry contract address not configured');
  }
  return new ethers.Contract(addresses.sensorRegistry, SENSOR_REGISTRY_ABI, signerOrProvider);
}

/**
 * Get DataIndex contract instance
 */
export function getDataIndexContract(
  signerOrProvider: ethers.Signer | ethers.providers.Provider
) {
  const addresses = getContractAddresses();
  if (!addresses.dataIndex) {
    throw new Error('DataIndex contract address not configured');
  }
  return new ethers.Contract(addresses.dataIndex, DATA_INDEX_ABI, signerOrProvider);
}

/**
 * Get EcoToken contract instance
 */
export function getEcoTokenContract(
  signerOrProvider: ethers.Signer | ethers.providers.Provider
) {
  const addresses = getContractAddresses();
  if (!addresses.ecoToken) {
    throw new Error('EcoToken contract address not configured');
  }
  return new ethers.Contract(addresses.ecoToken, ECO_TOKEN_ABI, signerOrProvider);
}

/**
 * Parse IPFS URI to CID
 */
export function parseIPFSUri(uri: string): string {
  if (uri.startsWith('ipfs://')) {
    return uri.replace('ipfs://', '');
  }
  return uri;
}

/**
 * Format wallet address for display
 */
export function formatAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format transaction hash for display
 */
export function formatTxHash(hash: string): string {
  if (!hash) return '';
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}

/**
 * Get block explorer URL for transaction
 */
export function getExplorerUrl(txHash: string, chainId: number = 31337): string {
  // Local Hardhat network
  if (chainId === 31337 || chainId === 1337) {
    return `#tx-${txHash}`;
  }
  
  // Goerli testnet
  if (chainId === 5) {
    return `https://goerli.etherscan.io/tx/${txHash}`;
  }
  
  // Sepolia testnet
  if (chainId === 11155111) {
    return `https://sepolia.etherscan.io/tx/${txHash}`;
  }
  
  // Ethereum mainnet
  if (chainId === 1) {
    return `https://etherscan.io/tx/${txHash}`;
  }
  
  return `#tx-${txHash}`;
}
