import { useState } from "react";
import { Link } from "wouter";
import { Upload, FileText, ArrowLeft, Check, Loader2, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { WalletButton } from "@/components/wallet-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { NetworkIndicator } from "@/components/network-indicator";
import { DemoBanner } from "@/components/demo-banner";
import { TransactionStatus } from "@/components/transaction-status";
import { useMetaMask } from "@/hooks/use-metamask";
import { uploadToLighthouse, uploadTextToLighthouse, getLighthouseKey, hasLighthouseKey } from "@/lib/lighthouse";
import { getDataIndexContract, getContractAddresses } from "@/lib/contracts";
import Papa from "papaparse";

export default function UploadPage() {
  const [deviceId, setDeviceId] = useState("");
  const [dataType, setDataType] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [batchCid, setBatchCid] = useState("");
  const [metadataCid, setMetadataCid] = useState("");
  const [registering, setRegistering] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [txStatus, setTxStatus] = useState<'pending' | 'success' | 'failed' | null>(null);
  
  const { toast } = useToast();
  const { signer, chainId, isConnected } = useMetaMask();
  const isDemoMode = !hasLighthouseKey();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const convertCSVToNDJSON = async (csvFile: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      Papa.parse(csvFile, {
        header: true,
        skipEmptyLines: true,
        complete: (results: any) => {
          const ndjson = results.data.map((row: any) => JSON.stringify(row)).join('\n');
          resolve(ndjson);
        },
        error: (error: any) => {
          reject(error);
        },
      });
    });
  };

  const handleUpload = async () => {
    if (!deviceId || !dataType || !file) {
      toast({
        variant: "destructive",
        title: "Missing information",
        description: "Please fill in all fields and select a file",
      });
      return;
    }

    setUploading(true);
    try {
      let ndjsonContent: string;
      
      // Convert CSV to NDJSON if needed
      if (file.name.endsWith('.csv')) {
        ndjsonContent = await convertCSVToNDJSON(file);
      } else if (file.name.endsWith('.json')) {
        const text = await file.text();
        const data = JSON.parse(text);
        ndjsonContent = Array.isArray(data) 
          ? data.map(item => JSON.stringify(item)).join('\n')
          : JSON.stringify(data);
      } else {
        ndjsonContent = await file.text();
      }

      if (isDemoMode) {
        // Demo mode: use fake CIDs
        const fakeBatchCid = `Qm${Math.random().toString(36).substring(2, 15)}batch`;
        const fakeMetaCid = `Qm${Math.random().toString(36).substring(2, 15)}meta`;
        
        setBatchCid(fakeBatchCid);
        setMetadataCid(fakeMetaCid);
        
        toast({
          title: "Demo upload complete",
          description: "In demo mode. Add Lighthouse API key to enable real uploads.",
        });
      } else {
        // Real upload to Lighthouse
        const apiKey = getLighthouseKey()!;
        
        // Upload NDJSON batch
        const batchFile = new File([ndjsonContent], `${deviceId}_batch.ndjson`, { type: 'application/x-ndjson' });
        const batchResult = await uploadToLighthouse(batchFile, apiKey);
        const batchCidValue = batchResult?.data?.Hash;
        if (!batchCidValue) {
          throw new Error('Upload succeeded but no CID (Hash) returned by Lighthouse');
        }
        setBatchCid(batchCidValue);

        // Create and upload metadata
        const metadata = {
          deviceId,
          batchCid: batchCidValue,
          timestamp: Date.now(),
          recordCount: ndjsonContent.split('\n').filter(line => line.trim()).length,
          dataType,
          location: "Unknown",
        };

        const metaResult = await uploadTextToLighthouse(
          JSON.stringify(metadata, null, 2),
          `${deviceId}_metadata.json`,
          apiKey
        );
        const metaCidValue = metaResult?.data?.Hash;
        if (!metaCidValue) {
          throw new Error('Metadata upload succeeded but no CID (Hash) returned');
        }
        setMetadataCid(metaCidValue);

        toast({
          title: "Upload successful",
          description: `Files uploaded to Filecoin via Lighthouse`,
        });
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error?.message || "Failed to upload files",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRegisterOnChain = async () => {
    if (!signer || !batchCid || !metadataCid) {
      toast({
        variant: "destructive",
        title: "Cannot register",
        description: "Please upload data first and connect wallet",
      });
      return;
    }

    setRegistering(true);
    setTxStatus('pending');
    
    try {
      const { dataIndex } = getContractAddresses();
      if (!dataIndex) {
        setTxStatus('failed');
        toast({
          variant: "destructive",
          title: "Registration failed",
          description: "DataIndex contract address not configured. Set VITE_DATA_INDEX_CONTRACT in client/.env or run the deploy script and save addresses.",
        });
        return;
      }
      const contract = getDataIndexContract(signer);
      const timestamp = Math.floor(Date.now() / 1000);
      
      // Create a simple signature (in production, use proper signing)
      const message = `${deviceId}:${batchCid}:${timestamp}`;
      const signature = await signer.signMessage(message);
      
      const tx = await contract.registerData(
        deviceId,
        batchCid,
        metadataCid,
        timestamp,
        signature
      );
      
      setTxHash(tx.hash);
      
      const receipt = await tx.wait();
      setTxStatus('success');
      
      toast({
        title: "Data registered",
        description: `Transaction confirmed in block ${receipt.blockNumber}`,
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      setTxStatus('failed');
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: error.message || "Failed to register data on-chain",
      });
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back-home">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Database className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">Upload Data</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <NetworkIndicator />
              <ThemeToggle />
              <WalletButton />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {isDemoMode && (
          <div className="mb-6">
            <DemoBanner />
          </div>
        )}

        {/* Upload Form */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Upload Environmental Data</CardTitle>
            <CardDescription>
              Upload sensor data in CSV or JSON format. Data will be converted to NDJSON and stored on Filecoin.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="deviceId">Device ID</Label>
              <Input
                id="deviceId"
                placeholder="e.g., sensor_001"
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
                data-testid="input-device-id"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dataType">Data Type</Label>
              <Select value={dataType} onValueChange={setDataType}>
                <SelectTrigger id="dataType" data-testid="select-data-type">
                  <SelectValue placeholder="Select data type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="air_quality">Air Quality</SelectItem>
                  <SelectItem value="weather">Weather</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="file">Data File (CSV or JSON)</Label>
              <Input
                id="file"
                type="file"
                accept=".csv,.json,.ndjson"
                onChange={handleFileChange}
                data-testid="input-file"
              />
              {file && (
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  {file.name} ({(file.size / 1024).toFixed(2)} KB)
                </p>
              )}
            </div>

            <Button
              onClick={handleUpload}
              disabled={uploading || !deviceId || !dataType || !file}
              className="w-full gap-2"
              data-testid="button-upload"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload to Filecoin
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Upload Results */}
        {(batchCid || metadataCid) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Check className="h-5 w-5 text-primary" />
                Upload Complete
              </CardTitle>
              <CardDescription>
                Data successfully uploaded to Filecoin. Register on blockchain to make it verifiable.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 rounded-lg bg-muted p-4">
                <div>
                  <p className="text-sm font-medium mb-1">Batch CID</p>
                  <code className="text-xs font-mono block break-all" data-testid="text-batch-cid">
                    {batchCid}
                  </code>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Metadata CID</p>
                  <code className="text-xs font-mono block break-all" data-testid="text-metadata-cid">
                    {metadataCid}
                  </code>
                </div>
              </div>

              {txStatus && (
                <TransactionStatus
                  status={txStatus}
                  txHash={txHash}
                  chainId={chainId || undefined}
                  message={txStatus === 'success' ? 'Data registered on blockchain' : undefined}
                />
              )}

              <Button
                onClick={handleRegisterOnChain}
                disabled={registering || !isConnected || txStatus === 'success'}
                className="w-full gap-2"
                data-testid="button-register-onchain"
              >
                {registering ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Registering...
                  </>
                ) : txStatus === 'success' ? (
                  <>
                    <Check className="h-4 w-4" />
                    Registered
                  </>
                ) : (
                  'Register on Blockchain'
                )}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
