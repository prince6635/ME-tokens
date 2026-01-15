import { Connection, PublicKey, LAMPORTS_PER_SOL, ParsedTransactionWithMeta } from '@solana/web3.js';
import { WalletData, WalletDistribution } from '../types/wallet';
import { isDexProgram, isCexAddress, getAddressLabel } from '../data/knownAddresses';

export class SolanaMonitor {
  private connection: Connection;
  private tokenMintAddress?: string;

  constructor(rpcUrl: string = 'https://api.mainnet-beta.solana.com', tokenMintAddress?: string) {
    this.connection = new Connection(rpcUrl, 'confirmed');
    this.tokenMintAddress = tokenMintAddress;
  }

  /**
   * Get SOL balance for a wallet address
   */
  async getSolBalance(address: string): Promise<number> {
    try {
      const publicKey = new PublicKey(address);
      const balance = await this.connection.getBalance(publicKey);
      return balance / LAMPORTS_PER_SOL;
    } catch (error) {
      console.error(`Error fetching balance for ${address}:`, error);
      return 0;
    }
  }

  /**
   * Get token balance for a wallet address
   * If tokenMintAddress is provided, get specific token balance
   */
  async getTokenBalance(address: string, tokenMintAddress?: string): Promise<number> {
    try {
      const mint = tokenMintAddress || this.tokenMintAddress;

      if (!mint) {
        // If no token mint specified, return SOL balance
        return await this.getSolBalance(address);
      }

      const publicKey = new PublicKey(address);
      const mintKey = new PublicKey(mint);

      // Get token accounts
      const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
        publicKey,
        { mint: mintKey }
      );

      if (tokenAccounts.value.length === 0) {
        return 0;
      }

      // Sum up all token account balances
      const totalBalance = tokenAccounts.value.reduce((sum, account) => {
        const balance = account.account.data.parsed.info.tokenAmount.uiAmount || 0;
        return sum + balance;
      }, 0);

      return totalBalance;
    } catch (error) {
      console.error(`Error fetching token balance for ${address}:`, error);
      return 0;
    }
  }

  /**
   * Monitor a list of wallets and return their current status
   */
  async monitorWallets(
    wallets: WalletDistribution[],
    tokenMintAddress?: string
  ): Promise<WalletData[]> {
    const results: WalletData[] = [];

    // Process wallets in batches to avoid rate limiting
    // Reduced batch size and transaction count to minimize API calls
    const batchSize = 2;
    for (let i = 0; i < wallets.length; i += batchSize) {
      const batch = wallets.slice(i, i + batchSize);

      const batchResults = await Promise.all(
        batch.map(async (wallet) => {
          const currentBalance = await this.getTokenBalance(
            wallet.address,
            tokenMintAddress
          );

          const changePercentage = this.calculateChangePercentage(
            wallet.amount,
            currentBalance
          );

          // Analyze recent activity to determine transaction types
          // Pass the distribution timestamp to exclude the initial distribution transaction
          // Reduced from 20 to 5 transactions to minimize API calls
          const activity = await this.analyzeRecentActivity(
            wallet.address,
            5,
            wallet.timestamp
          );

          // Determine status based on both change percentage and activity type
          const status = this.determineStatus(changePercentage, activity.activityType);

          return {
            ...wallet,
            currentBalance,
            changePercentage,
            lastUpdated: new Date().toISOString(),
            status,
            activityType: activity.activityType,
            activityDetails: {
              dexSwaps: activity.dexSwaps,
              cexDeposits: activity.cexDeposits,
              transfers: activity.transfers,
              lastActivityTime: activity.lastActivityTime
            }
          };
        })
      );

      results.push(...batchResults);

      // Add delay between batches to respect rate limits
      if (i + batchSize < wallets.length) {
        await this.delay(1000);
      }
    }

    return results;
  }

  /**
   * Calculate percentage change between initial and current balance
   */
  private calculateChangePercentage(initial: number, current: number): number {
    if (initial === 0) return 0;
    return ((current - initial) / initial) * 100;
  }

  /**
   * Determine wallet status based on balance change and activity type
   */
  private determineStatus(
    changePercentage: number,
    activityType: 'confirmed_sale' | 'suspected_sale' | 'transferred' | 'holding'
  ): WalletData['status'] {
    // If only transferred (no actual sale), mark as holding regardless of balance
    if (activityType === 'transferred' && changePercentage <= -90) {
      return 'holding'; // Just transferred, not sold
    }
    
    // For confirmed or suspected sales, use balance change to determine severity
    if (changePercentage <= -90) {
      return 'sold_all';
    } else if (changePercentage <= -50) {
      return 'sold_major';
    } else if (changePercentage < -10) {
      return 'sold_partial';
    } else {
      return 'holding';
    }
  }

  /**
   * Delay helper function
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get recent transactions for a wallet (for more detailed analysis)
   */
  async getRecentTransactions(address: string, limit: number = 10) {
    try {
      const publicKey = new PublicKey(address);
      const signatures = await this.connection.getSignaturesForAddress(
        publicKey,
        { limit }
      );

      return signatures.map(sig => ({
        signature: sig.signature,
        blockTime: sig.blockTime,
        err: sig.err
      }));
    } catch (error) {
      console.error(`Error fetching transactions for ${address}:`, error);
      return [];
    }
  }

  /**
   * Analyze recent wallet activity to determine transaction types
   * @param address Wallet address to analyze
   * @param limit Number of recent transactions to check
   * @param distributionTimestamp Timestamp of initial token distribution (to exclude it)
   */
  async analyzeRecentActivity(
    address: string,
    limit: number = 20,
    distributionTimestamp?: string
  ): Promise<{
    activityType: 'confirmed_sale' | 'suspected_sale' | 'transferred' | 'holding';
    dexSwaps: number;
    cexDeposits: number;
    transfers: number;
    lastActivityTime: string | null;
  }> {
    try {
      const publicKey = new PublicKey(address);

      // Convert distribution timestamp to unix time for comparison
      // If timestamp is already a Unix timestamp (number or string number), parse it directly
      // Otherwise, parse it as an ISO date string
      let distributionTime: number | null = null;
      if (distributionTimestamp) {
        const parsed = parseInt(distributionTimestamp);
        if (!isNaN(parsed)) {
          // It's a Unix timestamp (in seconds)
          distributionTime = parsed;
        } else {
          // It's an ISO date string
          distributionTime = Math.floor(new Date(distributionTimestamp).getTime() / 1000);
        }
      }

      // Get recent transaction signatures
      const signatures = await this.connection.getSignaturesForAddress(
        publicKey,
        { limit }
      );

      if (signatures.length === 0) {
        return {
          activityType: 'holding',
          dexSwaps: 0,
          cexDeposits: 0,
          transfers: 0,
          lastActivityTime: null
        };
      }

      let dexSwaps = 0;
      let cexDeposits = 0;
      let transfers = 0;
      let lastActivityTime: string | null = null;

      // Analyze each transaction (in batches to avoid rate limits)
      for (let i = 0; i < Math.min(signatures.length, limit); i++) {
        try {
          const sigBlockTime = signatures[i].blockTime;

          // Skip transactions that are from the initial distribution
          // (transactions at or before distribution time)
          if (distributionTime && sigBlockTime && sigBlockTime <= distributionTime) {
            continue;
          }

          const tx = await this.connection.getParsedTransaction(
            signatures[i].signature,
            {
              maxSupportedTransactionVersion: 0
            }
          );

          if (!tx || tx.meta?.err) continue;

          // Update last activity time
          if (signatures[i].blockTime && !lastActivityTime) {
            lastActivityTime = new Date(signatures[i].blockTime! * 1000).toISOString();
          }

          // Check if transaction involves DEX (swap)
          const hasDexProgram = tx.transaction.message.accountKeys.some(
            key => isDexProgram(key.pubkey.toString())
          );

          if (hasDexProgram) {
            dexSwaps++;
            continue;
          }

          // Check if transaction is a transfer to CEX
          const hasCexTransfer = tx.transaction.message.accountKeys.some(
            key => isCexAddress(key.pubkey.toString())
          );

          if (hasCexTransfer) {
            // Verify it's actually a transfer (not just interaction)
            const hasTransferInstruction = tx.meta?.preTokenBalances &&
                                          tx.meta?.postTokenBalances &&
                                          tx.meta.preTokenBalances.length !== tx.meta.postTokenBalances.length;

            if (hasTransferInstruction) {
              cexDeposits++;
              continue;
            }
          }

          // Otherwise, it's likely a regular transfer
          transfers++;

        } catch (txError) {
          // Skip transactions that fail to parse
          console.error(`Error parsing transaction ${signatures[i].signature}:`, txError);
          continue;
        }

        // Add delay between transaction fetches to respect rate limits
        if (i < signatures.length - 1) {
          await this.delay(300);
        }
      }

      // Determine activity type based on analysis
      let activityType: 'confirmed_sale' | 'suspected_sale' | 'transferred' | 'holding';

      if (dexSwaps > 0) {
        activityType = 'confirmed_sale';  // Has DEX swaps = confirmed sale
      } else if (cexDeposits > 0) {
        activityType = 'suspected_sale';  // Transferred to CEX = suspected sale
      } else if (transfers > 0) {
        activityType = 'transferred';  // Only regular transfers
      } else {
        activityType = 'holding';  // No significant activity
      }

      return {
        activityType,
        dexSwaps,
        cexDeposits,
        transfers,
        lastActivityTime
      };

    } catch (error) {
      console.error(`Error analyzing activity for ${address}:`, error);
      return {
        activityType: 'holding',
        dexSwaps: 0,
        cexDeposits: 0,
        transfers: 0,
        lastActivityTime: null
      };
    }
  }
}

export default SolanaMonitor;
