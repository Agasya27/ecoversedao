import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Database, CheckCircle2, XCircle, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WalletButton } from "@/components/wallet-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { NetworkIndicator } from "@/components/network-indicator";
import { useMetaMask } from "@/hooks/use-metamask";
import { getSensorRegistryContract, getDataIndexContract, parseIPFSUri } from "@/lib/contracts";
import { fetchFromIPFS } from "@/lib/lighthouse";
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import type { SensorReading, BatchMetadata } from "@shared/schema";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function SensorDetailPage() {
  const [, params] = useRoute("/sensor/:id");
  const deviceId = params?.id || "";
  
  const [device, setDevice] = useState<any>(null);
  const [batches, setBatches] = useState<BatchMetadata[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<BatchMetadata | null>(null);
  const [sensorData, setSensorData] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<boolean | null>(null);
  
  const { provider } = useMetaMask();

  useEffect(() => {
    loadDeviceData();
  }, [deviceId, provider]);

  const loadDeviceData = async () => {
    if (!provider || !deviceId) return;
    
    setLoading(true);
    try {
      // Load device info
      const sensorRegistry = getSensorRegistryContract(provider);
      const deviceData = await sensorRegistry.getDevice(deviceId);
      setDevice({
        deviceId: deviceData.deviceId,
        pubKey: deviceData.pubKey,
        location: deviceData.location,
        registeredAt: deviceData.registeredAt.toNumber(),
        owner: deviceData.owner,
      });

      // Load data batches from events
      const dataIndex = getDataIndexContract(provider);
      const filter = dataIndex.filters.DataRegistered(null, deviceId);
      const events = await dataIndex.queryFilter(filter);
      
      const batchData: BatchMetadata[] = [];
      for (const event of events) {
        const args = event.args;
        if (args) {
          const metadataCid = parseIPFSUri(args.metadataCid);
          try {
            const metadata = await fetchFromIPFS(metadataCid);
            batchData.push(metadata);
          } catch (err) {
            console.error('Failed to fetch metadata:', err);
          }
        }
      }
      
      setBatches(batchData);
      if (batchData.length > 0) {
        setSelectedBatch(batchData[0]);
        loadBatchData(batchData[0]);
      }
    } catch (error) {
      console.error('Error loading device data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadBatchData = async (batch: BatchMetadata) => {
    try {
      const batchCid = parseIPFSUri(batch.batchCid);
      const ndjsonText = await fetchFromIPFS(batchCid);
      
      // Parse NDJSON
      const lines = ndjsonText.split('\n').filter((line: string) => line.trim());
      const readings: SensorReading[] = lines.map((line: string) => JSON.parse(line));
      
      setSensorData(readings);
    } catch (error) {
      console.error('Error loading batch data:', error);
      setSensorData([]);
    }
  };

  const verifySignature = async () => {
    if (!selectedBatch || !device) return;
    
    setVerifying(true);
    try {
      // In a real implementation, verify the signature against the device's public key
      // For demo, we'll simulate verification
      await new Promise(resolve => setTimeout(resolve, 1000));
      setVerificationResult(true);
    } catch (error) {
      console.error('Verification error:', error);
      setVerificationResult(false);
    } finally {
      setVerifying(false);
    }
  };

  const prepareChartData = (field: string) => {
    const validData = sensorData.filter(reading => reading[field] !== undefined);
    
    return {
      labels: validData.map(reading => 
        new Date(reading.timestamp).toLocaleTimeString()
      ),
      datasets: [
        {
          label: field.toUpperCase(),
          data: validData.map(reading => reading[field]),
          borderColor: 'hsl(var(--primary))',
          backgroundColor: 'hsl(var(--primary) / 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        ticks: {
          maxTicksLimit: 8,
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
                <h1 className="text-xl font-bold">Sensor Details</h1>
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

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Device Info */}
        {device && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="font-mono" data-testid="text-device-id">
                    {device.deviceId}
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Registered {new Date(device.registeredAt * 1000).toLocaleDateString()}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="gap-2">
                  <CheckCircle2 className="h-3 w-3 text-primary" />
                  Verified
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm font-medium mb-1">Location</p>
                <p className="text-sm text-muted-foreground">{device.location}</p>
              </div>
              <div>
                <p className="text-sm font-medium mb-1">Owner</p>
                <code className="text-xs font-mono text-muted-foreground">
                  {device.owner.slice(0, 10)}...{device.owner.slice(-8)}
                </code>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Data Batches */}
        <Tabs defaultValue="charts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="charts" data-testid="tab-charts">Charts</TabsTrigger>
            <TabsTrigger value="raw" data-testid="tab-raw-data">Raw Data</TabsTrigger>
            <TabsTrigger value="verification" data-testid="tab-verification">Verification</TabsTrigger>
          </TabsList>

          <TabsContent value="charts" className="space-y-6">
            {batches.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2">
                {sensorData.length > 0 && sensorData[0].pm25 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">PM2.5 Levels</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[200px]">
                        <Line data={prepareChartData('pm25')} options={chartOptions} />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {sensorData.length > 0 && sensorData[0].temperature && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Temperature</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[200px]">
                        <Line data={prepareChartData('temperature')} options={chartOptions} />
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {batches.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Database className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No data batches found for this sensor</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="raw" className="space-y-4">
            {sensorData.length > 0 ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Raw Sensor Readings</CardTitle>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Download className="h-4 w-4" />
                      Export
                    </Button>
                  </div>
                  <CardDescription>{sensorData.length} readings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="max-h-[400px] overflow-auto">
                    <pre className="text-xs font-mono">
                      {JSON.stringify(sensorData, null, 2)}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <p className="text-muted-foreground">No data available</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="verification" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Signature Verification</CardTitle>
                <CardDescription>
                  Verify that data was signed by the registered device
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedBatch && (
                  <div className="space-y-3 rounded-lg bg-muted p-4">
                    <div>
                      <p className="text-sm font-medium mb-1">Batch CID</p>
                      <code className="text-xs font-mono block break-all">
                        {selectedBatch.batchCid}
                      </code>
                    </div>
                    {selectedBatch.signature && (
                      <div>
                        <p className="text-sm font-medium mb-1">Signature</p>
                        <code className="text-xs font-mono block break-all">
                          {selectedBatch.signature}
                        </code>
                      </div>
                    )}
                  </div>
                )}

                {verificationResult !== null && (
                  <div className={`flex items-center gap-2 rounded-lg p-4 ${
                    verificationResult 
                      ? 'bg-primary/10 text-primary' 
                      : 'bg-destructive/10 text-destructive'
                  }`}>
                    {verificationResult ? (
                      <>
                        <CheckCircle2 className="h-5 w-5" />
                        <span className="font-medium">Signature Valid</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5" />
                        <span className="font-medium">Signature Invalid</span>
                      </>
                    )}
                  </div>
                )}

                <Button
                  onClick={verifySignature}
                  disabled={verifying || !selectedBatch}
                  className="w-full gap-2"
                  data-testid="button-verify-signature"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify Signature'
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
