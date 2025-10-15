import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Search, Database, CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { WalletButton } from "@/components/wallet-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { NetworkIndicator } from "@/components/network-indicator";
import { getProof } from "@/lib/lighthouse";
import { useToast } from "@/hooks/use-toast";
import type { LighthouseProofResponse } from "@/lib/lighthouse";

export default function VerifyPage() {
  const [cid, setCid] = useState("");
  const [loading, setLoading] = useState(false);
  const [proof, setProof] = useState<LighthouseProofResponse | null>(null);
  const { toast } = useToast();

  const handleVerify = async () => {
    if (!cid.trim()) {
      toast({
        variant: "destructive",
        title: "CID required",
        description: "Please enter a CID to verify",
      });
      return;
    }

    setLoading(true);
    try {
      const proofData = await getProof(cid.trim());
      setProof(proofData);
      
      toast({
        title: "Proof retrieved",
        description: "Successfully retrieved storage proof from Lighthouse",
      });
    } catch (error: any) {
      console.error('Proof error:', error);
      toast({
        variant: "destructive",
        title: "Verification failed",
        description: error.message || "Failed to retrieve proof",
      });
      setProof(null);
    } finally {
      setLoading(false);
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
                <h1 className="text-xl font-bold">Verify Storage</h1>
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
        {/* Search Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Verify Filecoin Storage</CardTitle>
            <CardDescription>
              Enter a CID to retrieve Proof of Data Segment Inclusion (PoDSI) and deal information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cid">Content Identifier (CID)</Label>
              <div className="flex gap-2">
                <Input
                  id="cid"
                  placeholder="Qm... or bafy..."
                  value={cid}
                  onChange={(e) => setCid(e.target.value)}
                  className="font-mono"
                  data-testid="input-cid"
                />
                <Button
                  onClick={handleVerify}
                  disabled={loading}
                  className="gap-2"
                  data-testid="button-verify"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Verify
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Proof Results */}
        {proof && (
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    Storage Proof Verified
                  </CardTitle>
                  <CardDescription className="mt-2">
                    This data is verifiably stored on the Filecoin network
                  </CardDescription>
                </div>
                <Badge variant="default">PoDSI</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* CID Info */}
              <div className="space-y-3 rounded-lg bg-muted p-4">
                <div>
                  <p className="text-sm font-medium mb-1">Content Identifier</p>
                  <code className="text-xs font-mono block break-all" data-testid="text-proof-cid">
                    {proof.cid}
                  </code>
                </div>
              </div>

              {/* Deal Information */}
              {proof.dealInfo && proof.dealInfo.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-3">Storage Deals</h3>
                  <div className="space-y-3">
                    {proof.dealInfo.map((deal, index) => (
                      <Card key={index} className="border-card-border">
                        <CardContent className="pt-4 space-y-3">
                          <div className="grid gap-3 md:grid-cols-2">
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Deal ID</p>
                              <p className="font-mono text-sm" data-testid={`text-deal-id-${index}`}>
                                {deal.dealId}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Storage Provider</p>
                              <p className="font-mono text-sm" data-testid={`text-miner-${index}`}>
                                {deal.storageProvider}
                              </p>
                            </div>
                          </div>
                          
                          {deal.pieceCid && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Piece CID</p>
                              <code className="text-xs font-mono block break-all">
                                {deal.pieceCid}
                              </code>
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between pt-2">
                            <Badge variant="outline" className="gap-1">
                              <div className="w-2 h-2 rounded-full bg-primary" />
                              {deal.status || 'Active'}
                            </Badge>
                            
                            {deal.pieceSize && (
                              <span className="text-xs text-muted-foreground">
                                {(deal.pieceSize / 1024).toFixed(2)} KB
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Proof Information */}
              {proof.proof && (
                <div className="space-y-3 rounded-lg bg-primary/5 border border-primary/20 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold">Verification Details</h3>
                  </div>
                  
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Status</p>
                      <p className="text-sm font-medium text-primary">
                        {proof.proof.verificationStatus || 'Verified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Last Updated</p>
                      <p className="text-sm">
                        {proof.proof.lastUpdate 
                          ? new Date(proof.proof.lastUpdate).toLocaleString()
                          : 'Recently'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Info Box */}
              <div className="rounded-lg bg-muted p-4">
                <h4 className="text-sm font-semibold mb-2">What is PoDSI?</h4>
                <p className="text-sm text-muted-foreground">
                  Proof of Data Segment Inclusion (PoDSI) cryptographically proves that your data
                  is stored on the Filecoin network. This verification includes deal IDs, storage
                  provider information, and piece CIDs that can be independently verified on-chain.
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => window.open(`https://filfox.info/en/deal/${proof.dealInfo?.[0]?.dealId}`, '_blank')}
                  disabled={!proof.dealInfo || proof.dealInfo.length === 0}
                  data-testid="button-view-on-filfox"
                >
                  <ExternalLink className="h-4 w-4" />
                  View on Filfox
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => window.open(`https://gateway.lighthouse.storage/ipfs/${proof.cid}`, '_blank')}
                  data-testid="button-view-on-ipfs"
                >
                  <ExternalLink className="h-4 w-4" />
                  View on IPFS
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* No Results */}
        {!proof && !loading && cid && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Database className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No proof data available</p>
              <p className="text-sm text-muted-foreground mt-2">
                The CID may not have storage deals yet
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
