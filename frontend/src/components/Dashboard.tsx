import type { DashboardStats } from '../types/wallet';
import { formatDistanceToNow } from 'date-fns';

interface DashboardProps {
  stats: DashboardStats;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function Dashboard({ stats, onRefresh, isRefreshing }: DashboardProps) {
  const formatLastRefresh = () => {
    if (!stats.lastRefresh) return 'Never';
    try {
      return formatDistanceToNow(new Date(stats.lastRefresh), { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  // Calculate warning levels
  const confirmedPercentage = stats.totalWallets > 0
    ? (stats.confirmedSales / stats.totalWallets) * 100
    : 0;

  const totalSalesPercentage = stats.totalWallets > 0
    ? ((stats.confirmedSales + stats.suspectedSales) / stats.totalWallets) * 100
    : 0;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          Magic Eden Token Monitor
        </h1>
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            isRefreshing
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isRefreshing ? 'Refreshing...' : 'Refresh Now'}
        </button>
      </div>

      {/* First Row: 4 cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        {/* Total Wallets */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-4 text-white">
          <div className="text-sm font-medium opacity-90">Total Wallets</div>
          <div className="text-3xl font-bold mt-2">{stats.totalWallets}</div>
        </div>

        {/* Confirmed Sales */}
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-4 text-white">
          <div className="text-sm font-medium opacity-90">🔴 Confirmed Sales</div>
          <div className="text-3xl font-bold mt-2">{stats.confirmedSales}</div>
          <div className="text-sm mt-1 opacity-90">
            {stats.totalDexSwaps} DEX swaps
          </div>
        </div>

        {/* Suspected Sales */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg p-4 text-white">
          <div className="text-sm font-medium opacity-90">🟡 Suspected Sales</div>
          <div className="text-3xl font-bold mt-2">{stats.suspectedSales}</div>
          <div className="text-sm mt-1 opacity-90">
            {stats.totalCexDeposits} CEX deposits
          </div>
        </div>

        {/* Holding */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-4 text-white">
          <div className="text-sm font-medium opacity-90">🟢 Holding</div>
          <div className="text-3xl font-bold mt-2">{stats.holding}</div>
          <div className="text-sm mt-1 opacity-90">
            No sales detected
          </div>
        </div>
      </div>

      {/* Second Row: 2 cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Transferred */}
        <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-lg p-4 text-white">
          <div className="text-sm font-medium opacity-90">🔵 Transferred</div>
          <div className="text-3xl font-bold mt-2">{stats.transferred}</div>
          <div className="text-sm mt-1 opacity-90">
            Regular wallet transfers
          </div>
        </div>

        {/* Average Change */}
        <div className={`rounded-lg p-4 text-white ${
          stats.averageChange >= 0
            ? 'bg-gradient-to-br from-green-500 to-green-600'
            : 'bg-gradient-to-br from-purple-500 to-purple-600'
        }`}>
          <div className="text-sm font-medium opacity-90">Average Change</div>
          <div className="text-3xl font-bold mt-2">
            {stats.averageChange >= 0 ? '+' : ''}
            {stats.averageChange.toFixed(2)}%
          </div>
          <div className="text-sm mt-1 opacity-90">
            Last updated {formatLastRefresh()}
          </div>
        </div>
      </div>

      {/* Warning Banner for High Confirmed Sales */}
      {confirmedPercentage > 30 && (
        <div className="mt-4 bg-red-100 border-2 border-red-400 text-red-800 px-4 py-3 rounded-lg">
          <div className="flex items-center">
            <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>
              <span className="font-bold text-lg">⚠️ HIGH SELL PRESSURE</span>
              <p className="mt-1">
                {confirmedPercentage.toFixed(1)}% of top wallets have confirmed sales on DEX.
                This is a strong signal that major holders are actively selling.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Warning Banner for Suspected Sales */}
      {(confirmedPercentage <= 30) && totalSalesPercentage > 50 && (
        <div className="mt-4 bg-orange-100 border-2 border-orange-400 text-orange-800 px-4 py-3 rounded-lg">
          <div className="flex items-center">
            <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>
              <span className="font-bold text-lg">⚠️ MODERATE WARNING</span>
              <p className="mt-1">
                {totalSalesPercentage.toFixed(1)}% of wallets show selling activity (confirmed + suspected).
                Many holders have deposited to exchanges - they may be preparing to sell.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
