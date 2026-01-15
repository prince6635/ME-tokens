import { useState } from 'react';
import type { WalletData } from '../types/wallet';
import { WalletCard } from './WalletCard';

interface WalletListProps {
  wallets: WalletData[];
}

type SortOption = 'rank' | 'change' | 'initial' | 'current';
type FilterOption = 'all' | 'holding' | 'sold_partial' | 'sold_major' | 'sold_all';

export function WalletList({ wallets }: WalletListProps) {
  const [sortBy, setSortBy] = useState<SortOption>('rank');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter wallets
  const filteredWallets = wallets.filter(wallet => {
    // Status filter
    if (filterBy !== 'all' && wallet.status !== filterBy) {
      return false;
    }

    // Search filter
    if (searchQuery && !wallet.address.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    return true;
  });

  // Sort wallets
  const sortedWallets = [...filteredWallets].sort((a, b) => {
    switch (sortBy) {
      case 'rank':
        return b.amount - a.amount; // Original order by initial amount
      case 'change':
        return a.changePercentage - b.changePercentage; // Ascending (most sold first)
      case 'initial':
        return b.amount - a.amount;
      case 'current':
        return b.currentBalance - a.currentBalance;
      default:
        return 0;
    }
  });

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Top 30 Wallets</h2>

      {/* Controls */}
      <div className="mb-6 space-y-4">
        {/* Search */}
        <div>
          <input
            type="text"
            placeholder="Search by wallet address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Sort and Filter */}
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="rank">Rank (Initial Amount)</option>
              <option value="change">Change %</option>
              <option value="initial">Initial Amount</option>
              <option value="current">Current Balance</option>
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter By Status
            </label>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value as FilterOption)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Wallets</option>
              <option value="holding">Holding Only</option>
              <option value="sold_partial">Partial Sales</option>
              <option value="sold_major">Major Sales</option>
              <option value="sold_all">Sold All</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {sortedWallets.length} of {wallets.length} wallets
      </div>

      {/* Wallet Grid */}
      {sortedWallets.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No wallets found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedWallets.map((wallet) => (
            <WalletCard
              key={wallet.address}
              wallet={wallet}
              rank={wallets.findIndex(w => w.address === wallet.address) + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
