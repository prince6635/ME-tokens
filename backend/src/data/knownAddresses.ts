/**
 * Known addresses for identifying DEX and CEX interactions
 */

// DEX Program IDs - these are used to identify swap transactions
export const DEX_PROGRAM_IDS = new Set([
  // Raydium
  '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8',
  'routeUGWgWzqBWFcrCfv8tritsqukccJPu3q5GPP3xS',

  // Orca
  'whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc',
  '9W959DqEETiGZocYWCQPaJ6sBmUzgfxXfqGeTEdp3aQP',

  // Jupiter
  'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4',
  'JUP2jxvXaqu7NQY1GmNF4m1vodw12LVXYxbFL2uJvfo',
  'JUP3c2Uh3WA4Ng34oL37RZnN4kbsduavWzD7MrVQNw1o',

  // Meteora
  'LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo',

  // Phoenix
  'PhoeNiXZ8ByJGLkxNfZRnkUfjvmuYqLR89jjFHGqdXY'
]);

// Known CEX deposit addresses
// Note: These are hot wallet addresses commonly used by exchanges
export const CEX_ADDRESSES = new Set([
  // Binance
  '5tzFkiKscXHK5ZXCGbXZxdw7gTjjD1mBwuoFbhUvuAi9',
  'FinQwzqxD4uQMwG5c3nGMFp8q8YjU7xzpDGo8tUtYvTJ',
  'BXXt8GgCJxHZXEHjhGcDTdKh6ufqBi5Xc6sBgTZ1KJoi',
  '2ojv9BAiHUrvsm9gxDe7fJSzbNZSJcxZvf8dqmWGHG8S',

  // OKX
  'FWKKvq7JiMqZNK9w7WVRh5g1m7PpJ8K8YUQ4TxcGHxGv',
  '5VCwKtCXgCJ6kit5FybXjvriW3xELsFDhYrPSqtJNmcD',

  // Coinbase
  'GJRs4FwHtemZ5ZE9x3FNvJ8TMwitKTh21yxdRPqn7npE',
  'H8sMJSCQxfKiFTCfDR3DUMLPwcRbM61LGFJ8N4dK3WjS',

  // Kraken
  'BzQrdWE59wxkZKfTtEDdTcXjqmvgWSgG7XYWxdpzDN2p',

  // Gate.io
  'BVNo8ftg2LkkssnWT4ZWdtoFaevnfD6ExYeramwM27pe',

  // HTX (Huobi)
  'DJ7qx3MwPRFTxZQgfVL8Rx6YxXmKW8cXVmgJqVqvM5Zc',

  // Bybit
  '5VCwKtCXgCJ6kit5FybXjvriW3xELsFDhYrPSqtJNmcD'
]);

// Stablecoin mint addresses (for detecting swaps to stablecoins)
export const STABLECOIN_MINTS = new Set([
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', // USDC
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', // USDT
  'USDH1SM1ojwWUga67PGrgFWUHibbjqMvuMaDkRJTgkX'  // USDH
]);

/**
 * Check if an address is a DEX program
 */
export function isDexProgram(address: string): boolean {
  return DEX_PROGRAM_IDS.has(address);
}

/**
 * Check if an address is a known CEX
 */
export function isCexAddress(address: string): boolean {
  return CEX_ADDRESSES.has(address);
}

/**
 * Check if a mint address is a stablecoin
 */
export function isStablecoin(mintAddress: string): boolean {
  return STABLECOIN_MINTS.has(mintAddress);
}

/**
 * Get the name of a known address (for display purposes)
 */
export function getAddressLabel(address: string): string | null {
  // This could be expanded to return specific exchange names
  if (isCexAddress(address)) {
    // Simple heuristic based on common patterns
    if (address.startsWith('Fin') || address.startsWith('BX') || address.startsWith('5tzF')) {
      return 'Binance';
    }
    if (address.startsWith('FWK') || address.startsWith('5VC')) {
      return 'OKX';
    }
    if (address.startsWith('GJR') || address.startsWith('H8s')) {
      return 'Coinbase';
    }
    if (address.startsWith('Bz')) {
      return 'Kraken';
    }
    return 'CEX';
  }
  return null;
}
