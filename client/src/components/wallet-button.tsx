import { Wallet, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMetaMask } from "@/hooks/use-metamask";
import { formatAddress } from "@/lib/contracts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function WalletButton() {
  const { account, isConnected, isConnecting, connect, disconnect } = useMetaMask();

  if (!isConnected) {
    return (
      <Button
        onClick={connect}
        disabled={isConnecting}
        data-testid="button-connect-wallet"
        className="gap-2"
      >
        <Wallet className="h-4 w-4" />
        {isConnecting ? 'Connecting...' : 'Connect Wallet'}
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" data-testid="button-wallet-menu" className="gap-2 font-mono">
          <Wallet className="h-4 w-4" />
          {formatAddress(account!)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={disconnect} data-testid="button-disconnect-wallet">
          <LogOut className="h-4 w-4 mr-2" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
