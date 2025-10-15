// Lighthouse SDK client for Filecoin storage
export interface LighthouseUploadResponse {
  data: {
    Name: string;
    Hash: string;
    Size: string;
  };
}

type RawUploadResponse =
  | { Name: string; Hash: string; Size: string }
  | { data: { Name: string; Hash: string; Size: string } };

export interface LighthouseProofResponse {
  cid: string;
  dealInfo?: Array<{
    dealId: string;
    storageProvider: string;
    status: string;
    pieceCid?: string;
    pieceSize?: number;
  }>;
  proof?: {
    verificationStatus: string;
    lastUpdate: number;
  };
}

/**
 * Upload a file to Lighthouse (Filecoin storage)
 * Browser-compatible upload using FormData
 */
export async function uploadToLighthouse(
  file: File,
  apiKey: string
): Promise<LighthouseUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('https://node.lighthouse.storage/api/v0/add', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Lighthouse upload failed: ${response.statusText}`);
  }

  const raw: RawUploadResponse = await response.json();

  // Normalize to always return { data: { Name, Hash, Size } }
  const normalized: LighthouseUploadResponse =
    'data' in raw
      ? { data: raw.data }
      : { data: { Name: raw.Name, Hash: raw.Hash, Size: raw.Size } };

  if (!normalized?.data?.Hash) {
    throw new Error('Lighthouse response missing Hash');
  }

  return normalized;
}

/**
 * Upload text content as a file to Lighthouse
 */
export async function uploadTextToLighthouse(
  content: string,
  filename: string,
  apiKey: string
): Promise<LighthouseUploadResponse> {
  const blob = new Blob([content], { type: 'application/json' });
  const file = new File([blob], filename, { type: 'application/json' });
  return uploadToLighthouse(file, apiKey);
}

/**
 * Get Filecoin storage proof for a CID
 * This shows PoDSI (Proof of Data Segment Inclusion) information
 */
export async function getProof(cid: string): Promise<LighthouseProofResponse> {
  const response = await fetch(
    `https://api.lighthouse.storage/api/lighthouse/get_proof?cid=${cid}`
  );

  if (!response.ok) {
    throw new Error(`Failed to get proof: ${response.statusText}`);
  }

  return await response.json();
}

/**
 * Fetch content from IPFS gateway
 */
export async function fetchFromIPFS(cid: string): Promise<any> {
  // Try multiple IPFS gateways for reliability
  const gateways = [
    `https://gateway.lighthouse.storage/ipfs/${cid}`,
    `https://ipfs.io/ipfs/${cid}`,
    `https://dweb.link/ipfs/${cid}`,
  ];

  for (const gateway of gateways) {
    try {
      const response = await fetch(gateway, {
        headers: { 'Accept': 'application/json' },
      });
      
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.warn(`Failed to fetch from ${gateway}:`, error);
    }
  }

  throw new Error(`Failed to fetch CID ${cid} from all gateways`);
}

/**
 * Check if Lighthouse API key is available
 */
export function hasLighthouseKey(): boolean {
  return !!(import.meta.env.VITE_LIGHTHOUSE_API_KEY || import.meta.env.VITE_NEXT_PUBLIC_LIGHTHOUSE_API_KEY);
}

/**
 * Get Lighthouse API key from environment
 */
export function getLighthouseKey(): string | null {
  return import.meta.env.VITE_LIGHTHOUSE_API_KEY || 
         import.meta.env.VITE_NEXT_PUBLIC_LIGHTHOUSE_API_KEY || 
         null;
}
