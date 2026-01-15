import ExcelParser from './excelParser';
import SolanaMonitor from './solanaMonitor';
import { WalletData, DashboardStats } from '../types/wallet';

export class WalletTracker {
  private excelParser: ExcelParser;
  private solanaMonitor: SolanaMonitor;
  private cachedData: WalletData[] = [];
  private lastUpdate: Date | null = null;
  private topWalletCount: number;

  constructor(
    excelFilePath?: string,
    rpcUrl?: string,
    tokenMintAddress?: string,
    topWalletCount: number = 30
  ) {
    this.excelParser = new ExcelParser(excelFilePath);
    this.solanaMonitor = new SolanaMonitor(rpcUrl, tokenMintAddress);
    this.topWalletCount = topWalletCount;
  }

  /**
   * Initialize and load wallet data
   */
  async initialize(): Promise<void> {
    console.log('Initializing wallet tracker...');
    await this.refreshWalletData();
    console.log(`Tracking ${this.cachedData.length} top wallets`);
  }

  /**
   * Refresh wallet data from blockchain
   */
  async refreshWalletData(): Promise<WalletData[]> {
    try {
      console.log('Refreshing wallet data...');

      // Get top wallets from Excel
      const topWallets = this.excelParser.getTopWallets(this.topWalletCount);
      console.log(`Found ${topWallets.length} wallets from Excel`);

      // Monitor their current balances
      const monitoredWallets = await this.solanaMonitor.monitorWallets(topWallets);

      this.cachedData = monitoredWallets;
      this.lastUpdate = new Date();

      console.log('Wallet data refreshed successfully');
      return this.cachedData;
    } catch (error) {
      console.error('Error refreshing wallet data:', error);
      throw error;
    }
  }

  /**
   * Get cached wallet data
   */
  getWalletData(): WalletData[] {
    return this.cachedData;
  }

  /**
   * Get specific wallet data
   */
  getWalletByAddress(address: string): WalletData | undefined {
    return this.cachedData.find(w => w.address === address);
  }

  /**
   * Get dashboard statistics
   */
  getDashboardStats(): DashboardStats {
    const totalWallets = this.cachedData.length;

    // Count by activity type
    const confirmedSales = this.cachedData.filter(
      w => w.activityType === 'confirmed_sale'
    ).length;

    const suspectedSales = this.cachedData.filter(
      w => w.activityType === 'suspected_sale'
    ).length;

    const transferred = this.cachedData.filter(
      w => w.activityType === 'transferred'
    ).length;

    const holding = this.cachedData.filter(
      w => w.activityType === 'holding'
    ).length;

    // Legacy field (confirmed + suspected sales)
    const walletsWithSales = confirmedSales + suspectedSales;

    // Total activity counts
    const totalDexSwaps = this.cachedData.reduce(
      (sum, w) => sum + w.activityDetails.dexSwaps, 0
    );

    const totalCexDeposits = this.cachedData.reduce(
      (sum, w) => sum + w.activityDetails.cexDeposits, 0
    );

    const averageChange = this.cachedData.length > 0
      ? this.cachedData.reduce((sum, w) => sum + w.changePercentage, 0) / this.cachedData.length
      : 0;

    return {
      totalWallets,
      confirmedSales,
      suspectedSales,
      transferred,
      holding,
      walletsWithSales,
      totalDexSwaps,
      totalCexDeposits,
      averageChange,
      lastRefresh: this.lastUpdate?.toISOString() || ''
    };
  }

  /**
   * Get wallets sorted by change percentage
   */
  getWalletsSortedByChange(ascending: boolean = true): WalletData[] {
    return [...this.cachedData].sort((a, b) =>
      ascending
        ? a.changePercentage - b.changePercentage
        : b.changePercentage - a.changePercentage
    );
  }

  /**
   * Get wallets by status
   */
  getWalletsByStatus(status: WalletData['status']): WalletData[] {
    return this.cachedData.filter(w => w.status === status);
  }

  /**
   * Check if data is stale (older than specified minutes)
   */
  isDataStale(minutes: number = 10): boolean {
    if (!this.lastUpdate) return true;

    const now = new Date();
    const diffMs = now.getTime() - this.lastUpdate.getTime();
    const diffMinutes = diffMs / (1000 * 60);

    return diffMinutes > minutes;
  }

  /**
   * Get time since last update in minutes
   */
  getMinutesSinceUpdate(): number {
    if (!this.lastUpdate) return Infinity;

    const now = new Date();
    const diffMs = now.getTime() - this.lastUpdate.getTime();
    return diffMs / (1000 * 60);
  }
}

export default WalletTracker;
