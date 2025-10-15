// Web3.Storage client (optional fallback to Lighthouse)

export interface Web3StorageUploadResponse {
  cid: string;
}

/**
 * Upload file to Web3.Storage (fallback option)
 * Note: This is a simplified implementation
 */
export async function uploadToWeb3Storage(
  file: File,
  token: string
): Promise<Web3StorageUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('https://api.web3.storage/upload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Web3.Storage upload failed: ${response.statusText}`);
  }

  const data = await response.json();
  return { cid: data.cid };
}

/**
 * Check if Web3.Storage token is available
 */
export function hasWeb3StorageToken(): boolean {
  return !!import.meta.env.VITE_WEB3_STORAGE_TOKEN;
}

/**
 * Get Web3.Storage token from environment
 */
export function getWeb3StorageToken(): string | null {
  return import.meta.env.VITE_WEB3_STORAGE_TOKEN || null;
}
