import type { WalletData } from '../types/wallet';
import { formatDistanceToNow } from 'date-fns';

interface WalletCardProps {
  wallet: WalletData;
  rank: number;
}

export function WalletCard({ wallet, rank }: WalletCardProps) {
  const getStatusConfig = (wallet: WalletData) => {
    // If only transferred (not sold), show different status
    if (wallet.activityType === 'transferred' && wallet.changePercentage <= -90) {
      return {
        label: 'Transferred',
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-800',
        borderColor: 'border-blue-200'
      };
    }

    // For actual sales, use status
    switch (wallet.status) {
      case 'holding':
        return {
          label: wallet.activityType === 'holding' ? 'Holding' : 'Active',
          bgColor: 'bg-green-100',
          textColor: 'text-green-800',
          borderColor: 'border-green-200'
        };
      case 'sold_partial':
        return {
          label: wallet.activityType === 'confirmed_sale' ? 'Sold (Partial)' : 'Partial Sale',
          bgColor: 'bg-yellow-100',
          textColor: 'text-yellow-800',
          borderColor: 'border-yellow-200'
        };
      case 'sold_major':
        return {
          label: wallet.activityType === 'confirmed_sale' ? 'Sold (Major)' : 'Major Sale',
          bgColor: 'bg-orange-100',
          textColor: 'text-orange-800',
          borderColor: 'border-orange-200'
        };
      case 'sold_all':
        return {
          label: wallet.activityType === 'confirmed_sale' ? 'Sold All' : 'All Gone',
          bgColor: 'bg-red-100',
          textColor: 'text-red-800',
          borderColor: 'border-red-200'
        };
    }
  };

  const statusConfig = getStatusConfig(wallet);

  const formatAddress = (address: string) => {
    if (address.length <= 12) return address;
    return `${address.slice(0, 6)}...${address.slice(-6)}`;
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2
    }).format(num);
  };

  const formatLastUpdate = () => {
    try {
      return formatDistanceToNow(new Date(wallet.lastUpdated), { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  const changeColor = wallet.changePercentage >= 0
    ? 'text-green-600'
    : 'text-red-600';

  return (
    <div className={`bg-white rounded-lg shadow-md border-2 ${statusConfig.borderColor} p-5 hover:shadow-lg transition-shadow`}>
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-gray-100 rounded-full w-10 h-10 flex items-center justify-center font-bold text-gray-700">
            #{rank}
          </div>
          <div>
            <div className="font-mono text-sm text-gray-600">
              {formatAddress(wallet.address)}
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(wallet.address)}
              className="text-xs text-blue-600 hover:text-blue-800 mt-1"
            >
              Copy Address
            </button>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusConfig.bgColor} ${statusConfig.textColor}`}>
          {statusConfig.label}
        </span>
      </div>

      {/* Balances */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-xs text-gray-500 mb-1">Initial Amount</div>
          <div className="text-lg font-bold text-gray-800">
            {formatNumber(wallet.amount)}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1">Current Balance</div>
          <div className="text-lg font-bold text-gray-800">
            {formatNumber(wallet.currentBalance)}
          </div>
        </div>
      </div>

      {/* Change Percentage */}
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Change</span>
          <span className={`text-xl font-bold ${changeColor}`}>
            {wallet.changePercentage >= 0 ? '+' : ''}
            {wallet.changePercentage.toFixed(2)}%
          </span>
        </div>
        <div className="mt-2 bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full ${wallet.changePercentage >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
            style={{
              width: `${Math.min(Math.abs(wallet.changePercentage), 100)}%`,
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </div>

      {/* Activity Type Indicator */}
      <div className="mb-3">
        {wallet.activityType === 'confirmed_sale' && (
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700 bg-red-50 px-3 py-2 rounded border border-red-200">
            <span className="text-lg">🔴</span>
            <span>Confirmed Sale (DEX)</span>
          </div>
        )}
        {wallet.activityType === 'suspected_sale' && (
          <div className="flex items-center gap-2 text-sm font-semibold text-orange-700 bg-orange-50 px-3 py-2 rounded border border-orange-200">
            <span className="text-lg">🟡</span>
            <span>Suspected Sale (CEX Deposit)</span>
          </div>
        )}
        {wallet.activityType === 'transferred' && (
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-2 rounded border border-blue-200">
            <span className="text-lg">🔵</span>
            <span>Transferred (Not Sold)</span>
          </div>
        )}
        {wallet.activityType === 'holding' && wallet.changePercentage < -10 && (
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 bg-gray-50 px-3 py-2 rounded border border-gray-200">
            <span className="text-lg">⚪</span>
            <span>Balance Decreased (Unknown Activity)</span>
          </div>
        )}
      </div>

      {/* Activity Details */}
      {(wallet.activityDetails.dexSwaps > 0 || wallet.activityDetails.cexDeposits > 0 || wallet.activityDetails.transfers > 0) && (
        <div className="mb-3 text-xs">
          <div className="flex flex-wrap gap-2">
            {wallet.activityDetails.dexSwaps > 0 && (
              <span className="px-2 py-1 bg-red-50 text-red-700 rounded border border-red-200">
                {wallet.activityDetails.dexSwaps} DEX swap{wallet.activityDetails.dexSwaps > 1 ? 's' : ''}
              </span>
            )}
            {wallet.activityDetails.cexDeposits > 0 && (
              <span className="px-2 py-1 bg-orange-50 text-orange-700 rounded border border-orange-200">
                {wallet.activityDetails.cexDeposits} CEX deposit{wallet.activityDetails.cexDeposits > 1 ? 's' : ''}
              </span>
            )}
            {wallet.activityDetails.transfers > 0 && (
              <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded border border-blue-200">
                {wallet.activityDetails.transfers} transfer{wallet.activityDetails.transfers > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-xs text-gray-500 pt-3 border-t border-gray-200">
        Last updated {formatLastUpdate()}
      </div>
    </div>
  );
}
