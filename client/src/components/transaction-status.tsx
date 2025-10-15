import { CheckCircle2, Clock, XCircle, Loader2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getExplorerUrl, formatTxHash } from "@/lib/contracts";

interface TransactionStatusProps {
  status: 'pending' | 'success' | 'failed';
  txHash?: string;
  chainId?: number;
  message?: string;
}

export function TransactionStatus({ status, txHash, chainId, message }: TransactionStatusProps) {
  const config = {
    pending: {
      icon: <Loader2 className="h-4 w-4 animate-spin" />,
      label: 'Pending',
      variant: 'outline' as const,
      color: 'text-primary',
    },
    success: {
      icon: <CheckCircle2 className="h-4 w-4" />,
      label: 'Confirmed',
      variant: 'default' as const,
      color: 'text-primary-foreground',
    },
    failed: {
      icon: <XCircle className="h-4 w-4" />,
      label: 'Failed',
      variant: 'destructive' as const,
      color: 'text-destructive-foreground',
    },
  };

  const { icon, label, variant, color } = config[status];

  return (
    <div className="flex items-center gap-3" data-testid={`transaction-${status}`}>
      <Badge variant={variant} className="gap-2">
        {icon}
        {label}
      </Badge>
      
      {txHash && (
        <div className="flex items-center gap-2">
          <code className="font-mono text-xs text-muted-foreground" data-testid="text-tx-hash">
            {formatTxHash(txHash)}
          </code>
          {chainId && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => window.open(getExplorerUrl(txHash, chainId), '_blank')}
              data-testid="button-view-transaction"
            >
              <ExternalLink className="h-3 w-3" />
            </Button>
          )}
        </div>
      )}
      
      {message && (
        <p className="text-sm text-muted-foreground">{message}</p>
      )}
    </div>
  );
}
