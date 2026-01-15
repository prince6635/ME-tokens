export interface WalletDistribution {
  address: string;
  amount: number;
  timestamp?: string;
  fromWallet?: string;
}

export interface WalletData extends WalletDistribution {
  currentBalance: number;
  changePercentage: number;
  lastUpdated: string;
  status: 'holding' | 'sold_partial' | 'sold_major' | 'sold_all';

  // Activity classification
  activityType: 'confirmed_sale' | 'suspected_sale' | 'transferred' | 'holding';
  activityDetails: {
    dexSwaps: number;       // Number of DEX swaps
    cexDeposits: number;    // Number of CEX deposits
    transfers: number;      // Number of regular transfers
    lastActivityTime: string | null;
  };
}

export interface DashboardStats {
  totalWallets: number;

  // Activity-based classification
  confirmedSales: number;    // Wallets with DEX swaps
  suspectedSales: number;    // Wallets with CEX deposits
  transferred: number;       // Wallets with only transfers
  holding: number;          // Wallets with no activity

  // Legacy field (for compatibility)
  walletsWithSales: number;

  // Detailed counts
  totalDexSwaps: number;
  totalCexDeposits: number;

  averageChange: number;
  lastRefresh: string;
}
