import { Link } from "wouter";
import { Upload, Search, BarChart3, Shield, Database, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WalletButton } from "@/components/wallet-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { NetworkIndicator } from "@/components/network-indicator";
import { DemoBanner } from "@/components/demo-banner";
import { hasLighthouseKey } from "@/lib/lighthouse";

export default function Home() {
  const isDemoMode = !hasLighthouseKey();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Database className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">EcoDAO</h1>
              </div>
              <Badge variant="outline" className="hidden sm:flex">
                Filecoin Storage
              </Badge>
            </div>
            
            <div className="flex items-center gap-2">
              <NetworkIndicator />
              <ThemeToggle />
              <WalletButton />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="container relative mx-auto px-4 py-20 md:py-32">
          {isDemoMode && (
            <div className="mb-8">
              <DemoBanner />
            </div>
          )}
          
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="mb-4" variant="outline">
              Decentralized Environmental Data
            </Badge>
            <h2 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
              Verifiable Environmental Data on
              <span className="text-primary"> Filecoin</span>
            </h2>
            <p className="mb-8 text-lg text-muted-foreground md:text-xl">
              Store, verify, and analyze environmental sensor data with cryptographic proof
              of storage on the Filecoin network. Built for transparency and trust.
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/upload">
                <Button size="lg" className="gap-2" data-testid="button-get-started">
                  <Upload className="h-5 w-5" />
                  Upload Data
                </Button>
              </Link>
              <Link href="/verify">
                <Button size="lg" variant="outline" className="gap-2" data-testid="button-verify-data">
                  <Search className="h-5 w-5" />
                  Verify Data
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h3 className="mb-3 text-3xl font-bold">How It Works</h3>
            <p className="text-muted-foreground">
              Three simple steps to decentralized environmental monitoring
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card className="border-card-border">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Upload className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Upload Sensor Data</CardTitle>
                <CardDescription>
                  Upload CSV or JSON data from environmental sensors. Automatic conversion to NDJSON format.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/upload">
                  <Button variant="ghost" className="w-full" data-testid="link-upload">
                    Go to Upload →
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-card-border">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Store on Filecoin</CardTitle>
                <CardDescription>
                  Data is stored on Filecoin via Lighthouse with cryptographic proof of storage (PoDSI).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/verify">
                  <Button variant="ghost" className="w-full" data-testid="link-verify">
                    Verify Storage →
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-card-border">
              <CardHeader>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Visualize & Analyze</CardTitle>
                <CardDescription>
                  View time-series charts and verify data signatures from registered sensors.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="ghost" className="w-full" disabled>
                  View Sensors →
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-t bg-card/50">
        <div className="container mx-auto px-4 py-16">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mb-2 flex items-center justify-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                <div className="text-3xl font-bold" data-testid="text-stat-storage">Filecoin</div>
              </div>
              <p className="text-sm text-muted-foreground">Decentralized Storage</p>
            </div>
            
            <div className="text-center">
              <div className="mb-2 flex items-center justify-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                <div className="text-3xl font-bold" data-testid="text-stat-verification">PoDSI</div>
              </div>
              <p className="text-sm text-muted-foreground">Proof of Storage</p>
            </div>
            
            <div className="text-center">
              <div className="mb-2 flex items-center justify-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                <div className="text-3xl font-bold" data-testid="text-stat-blockchain">On-Chain</div>
              </div>
              <p className="text-sm text-muted-foreground">Registry & Index</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Database className="h-4 w-4" />
              <span>Powered by Filecoin & Lighthouse</span>
            </div>
            <div className="flex gap-4">
              <Link href="/upload">
                <a className="text-sm text-muted-foreground hover:text-foreground">Upload</a>
              </Link>
              <Link href="/verify">
                <a className="text-sm text-muted-foreground hover:text-foreground">Verify</a>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
