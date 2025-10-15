import { Badge } from "@/components/ui/badge";
import { useMetaMask } from "@/hooks/use-metamask";

const NETWORK_NAMES: Record<number, { name: string; color: string }> = {
  1: { name: 'Ethereum', color: 'bg-blue-500' },
  5: { name: 'Goerli', color: 'bg-purple-500' },
  11155111: { name: 'Sepolia', color: 'bg-orange-500' },
  31337: { name: 'Hardhat', color: 'bg-primary' },
  1337: { name: 'Localhost', color: 'bg-primary' },
};

export function NetworkIndicator() {
  const { chainId, isConnected } = useMetaMask();

  if (!isConnected || !chainId) {
    return null;
  }

  const network = NETWORK_NAMES[chainId] || { name: `Chain ${chainId}`, color: 'bg-muted' };

  return (
    <Badge variant="outline" className="gap-2" data-testid="badge-network">
      <span className={`w-2 h-2 rounded-full ${network.color}`} />
      {network.name}
    </Badge>
  );
}
