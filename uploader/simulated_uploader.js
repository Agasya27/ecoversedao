#!/usr/bin/env node

/**
 * Simulated Data Uploader for EcoDAO
 * Fetches environmental data from OpenAQ or Open-Meteo, signs it, and uploads to Lighthouse/Filecoin
 */

const { ethers } = require('ethers');
const fs = require('fs');
require('dotenv').config();

// Parse command line arguments
const args = process.argv.slice(2);
const deviceId = args.find(arg => arg.startsWith('--device='))?.split('=')[1] || 'sensor_demo_001';
const city = args.find(arg => arg.startsWith('--city='))?.split('=')[1] || 'San Francisco';

const LIGHTHOUSE_API_KEY = process.env.LIGHTHOUSE_API_KEY;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const DATA_INDEX_CONTRACT = process.env.VITE_DATA_INDEX_CONTRACT || process.env.DATA_INDEX_CONTRACT;
const RPC_URL = process.env.RPC_URL || 'http://127.0.0.1:8545';

console.log('🌍 EcoDAO Simulated Data Uploader');
console.log('==================================\n');

/**
 * Fetch simulated environmental data
 */
async function fetchEnvironmentalData(city) {
  console.log(`📡 Fetching environmental data for ${city}...`);
  
  // Simulate fetching data from OpenAQ or Open-Meteo
  // In production, this would make real API calls
  const baseTime = Date.now();
  const readings = [];
  
  for (let i = 0; i < 24; i++) {
    const timestamp = baseTime - (i * 3600000); // hourly data
    readings.push({
      timestamp,
      pm25: (Math.random() * 25 + 5).toFixed(2),
      pm10: (Math.random() * 35 + 10).toFixed(2),
      temperature: (Math.random() * 15 + 10).toFixed(1),
      humidity: Math.floor(Math.random() * 40 + 40),
      co2: Math.floor(Math.random() * 200 + 400),
      location: city
    });
  }
  
  console.log(`✅ Generated ${readings.length} simulated readings\n`);
  return readings;
}

/**
 * Convert data to NDJSON format
 */
function toNDJSON(data) {
  return data.map(item => JSON.stringify(item)).join('\n');
}

/**
 * Sign data batch
 */
async function signBatch(batchContent, privateKey) {
  try {
    const wallet = new ethers.Wallet(privateKey);
    const message = batchContent;
    const signature = await wallet.signMessage(message);
    
    console.log('✍️  Data batch signed');
    console.log(`   Signer: ${wallet.address}`);
    console.log(`   Signature: ${signature.slice(0, 20)}...${signature.slice(-10)}\n`);
    
    return {
      signature,
      signerAddress: wallet.address
    };
  } catch (error) {
    console.error('❌ Signing failed:', error.message);
    throw error;
  }
}

/**
 * Upload to Lighthouse
 */
async function uploadToLighthouse(content, filename, apiKey) {
  try {
    const FormData = require('form-data');
    const axios = require('axios');
    
    const formData = new FormData();
    formData.append('file', Buffer.from(content), { filename });
    
    const response = await axios.post(
      'https://node.lighthouse.storage/api/v0/add',
      formData,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          ...formData.getHeaders()
        }
      }
    );
    
    return response.data.Hash;
  } catch (error) {
    console.error('❌ Lighthouse upload failed:', error.message);
    throw error;
  }
}

/**
 * Register data on blockchain
 */
async function registerOnChain(deviceId, batchCid, metadataCid, timestamp, signature) {
  try {
    const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    
    const DATA_INDEX_ABI = [
      "function registerData(string deviceId, string batchCid, string metadataCid, uint256 timestamp, string signature) external returns (uint256)",
      "event DataRegistered(uint256 indexed id, string indexed deviceId, string batchCid, string metadataCid, uint256 timestamp, string signature, address indexed submitter)"
    ];
    
    const contract = new ethers.Contract(DATA_INDEX_CONTRACT, DATA_INDEX_ABI, wallet);
    
    console.log('📝 Registering data on blockchain...');
    const tx = await contract.registerData(
      deviceId,
      batchCid,
      metadataCid,
      Math.floor(timestamp / 1000),
      signature
    );
    
    console.log(`   Transaction hash: ${tx.hash}`);
    console.log('   Waiting for confirmation...');
    
    const receipt = await tx.wait();
    
    const event = receipt.events?.find(e => e.event === 'DataRegistered');
    const recordId = event?.args?.id?.toString();
    
    console.log(`✅ Data registered successfully!`);
    console.log(`   Block: ${receipt.blockNumber}`);
    console.log(`   Record ID: ${recordId}\n`);
    
    return { txHash: tx.hash, recordId };
  } catch (error) {
    console.error('❌ Blockchain registration failed:', error.message);
    throw error;
  }
}

/**
 * Main execution
 */
async function main() {
  try {
    // Step 1: Fetch environmental data
    const data = await fetchEnvironmentalData(city);
    
    // Step 2: Convert to NDJSON
    const ndjsonContent = toNDJSON(data);
    console.log(`📦 Batch size: ${ndjsonContent.length} bytes\n`);
    
    // Step 3: Sign the batch
    if (!PRIVATE_KEY) {
      console.error('❌ PRIVATE_KEY not found in environment');
      console.log('💡 Running in demo mode - skipping signature\n');
    }
    
    const { signature, signerAddress } = PRIVATE_KEY 
      ? await signBatch(ndjsonContent, PRIVATE_KEY)
      : { signature: '0xdemo_signature', signerAddress: '0x0000000000000000000000000000000000000000' };
    
    // Step 4: Upload to Lighthouse (or demo mode)
    let batchCid, metadataCid;
    
    if (LIGHTHOUSE_API_KEY) {
      console.log('☁️  Uploading to Lighthouse/Filecoin...');
      
      // Upload batch
      batchCid = await uploadToLighthouse(ndjsonContent, `${deviceId}_batch.ndjson`, LIGHTHOUSE_API_KEY);
      console.log(`   Batch CID: ${batchCid}`);
      
      // Create and upload metadata
      const metadata = {
        deviceId,
        batchCid,
        timestamp: Date.now(),
        recordCount: data.length,
        dataType: 'air_quality',
        location: city,
        signature
      };
      
      metadataCid = await uploadToLighthouse(
        JSON.stringify(metadata, null, 2),
        `${deviceId}_metadata.json`,
        LIGHTHOUSE_API_KEY
      );
      console.log(`   Metadata CID: ${metadataCid}\n`);
    } else {
      console.log('⚠️  LIGHTHOUSE_API_KEY not found - running in DEMO mode');
      console.log('💡 Add Lighthouse API key to Replit Secrets to enable real uploads\n');
      
      batchCid = `Qm${Math.random().toString(36).substring(2, 15)}batch`;
      metadataCid = `Qm${Math.random().toString(36).substring(2, 15)}meta`;
      
      console.log(`   Demo Batch CID: ${batchCid}`);
      console.log(`   Demo Metadata CID: ${metadataCid}\n`);
      
      // Save sample data locally
      const sampleData = {
        deviceId,
        batchCid,
        metadataCid,
        timestamp: Date.now(),
        recordCount: data.length,
        dataType: 'air_quality',
        location: city,
        signature,
        sampleData: data.slice(0, 5)
      };
      
      fs.writeFileSync(
        'sample-upload.json',
        JSON.stringify(sampleData, null, 2)
      );
      console.log('📁 Sample data saved to: sample-upload.json\n');
    }
    
    // Step 5: Register on blockchain
    if (DATA_INDEX_CONTRACT && PRIVATE_KEY) {
      await registerOnChain(deviceId, batchCid, metadataCid, Date.now(), signature);
    } else {
      console.log('⚠️  Contract address or private key missing - skipping blockchain registration');
      console.log('💡 Deploy contracts and add addresses to environment\n');
    }
    
    // Summary
    console.log('=' .repeat(60));
    console.log('📊 UPLOAD SUMMARY');
    console.log('='.repeat(60));
    console.log(`Device ID:     ${deviceId}`);
    console.log(`Location:      ${city}`);
    console.log(`Records:       ${data.length}`);
    console.log(`Batch CID:     ${batchCid}`);
    console.log(`Metadata CID:  ${metadataCid}`);
    console.log(`Signer:        ${signerAddress}`);
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n❌ Upload failed:', error.message);
    process.exit(1);
  }
}

// Run the uploader
main();
