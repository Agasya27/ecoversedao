import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function DemoBanner() {
  return (
    <Alert className="border-primary/50 bg-primary/5" data-testid="banner-demo-mode">
      <AlertCircle className="h-4 w-4 text-primary" />
      <AlertTitle className="text-primary">Demo Mode Active</AlertTitle>
      <AlertDescription className="text-sm text-muted-foreground">
        Lighthouse API key not configured. Using sample data for demonstration.
        Add <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">VITE_LIGHTHOUSE_API_KEY</code> to Replit Secrets to enable full functionality.
      </AlertDescription>
    </Alert>
  );
}
