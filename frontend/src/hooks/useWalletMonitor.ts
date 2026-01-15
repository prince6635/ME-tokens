import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import type { WalletData, DashboardStats, ApiResponse } from '../types/wallet';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
const AUTO_REFRESH_INTERVAL = 60000; // 1 minute

export function useWalletMonitor() {
  const [wallets, setWallets] = useState<WalletData[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalWallets: 0,
    confirmedSales: 0,
    suspectedSales: 0,
    transferred: 0,
    holding: 0,
    walletsWithSales: 0,
    totalDexSwaps: 0,
    totalCexDeposits: 0,
    averageChange: 0,
    lastRefresh: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch wallet data from API
   */
  const fetchWallets = useCallback(async () => {
    try {
      const response = await axios.get<ApiResponse<WalletData[]>>(
        `${API_BASE_URL}/api/wallets`
      );

      if (response.data.success) {
        setWallets(response.data.data);
        setError(null);
      } else {
        throw new Error(response.data.error || 'Failed to fetch wallets');
      }
    } catch (err) {
      console.error('Error fetching wallets:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch wallets');
    }
  }, []);

  /**
   * Fetch dashboard statistics from API
   */
  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get<ApiResponse<DashboardStats>>(
        `${API_BASE_URL}/api/wallets/stats`
      );

      if (response.data.success) {
        setStats(response.data.data);
        setError(null);
      } else {
        throw new Error(response.data.error || 'Failed to fetch stats');
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch stats');
    }
  }, []);

  /**
   * Load all data
   */
  const loadData = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([fetchWallets(), fetchStats()]);
    setIsLoading(false);
  }, [fetchWallets, fetchStats]);

  /**
   * Manual refresh (triggers backend refresh)
   */
  const refreshData = useCallback(async () => {
    setIsRefreshing(true);
    setError(null);

    try {
      // Trigger backend refresh
      const response = await axios.post<ApiResponse<{ wallets: WalletData[] }>>(
        `${API_BASE_URL}/api/wallets/refresh`
      );

      if (response.data.success) {
        setWallets(response.data.data.wallets);
        // Also fetch updated stats
        await fetchStats();
      } else {
        throw new Error(response.data.error || 'Failed to refresh data');
      }
    } catch (err) {
      console.error('Error refreshing data:', err);
      setError(err instanceof Error ? err.message : 'Failed to refresh data');
    } finally {
      setIsRefreshing(false);
    }
  }, [fetchStats]);

  /**
   * Initial load
   */
  useEffect(() => {
    loadData();
  }, [loadData]);

  /**
   * Auto-refresh interval
   */
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('Auto-refreshing data...');
      fetchWallets();
      fetchStats();
    }, AUTO_REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, [fetchWallets, fetchStats]);

  return {
    wallets,
    stats,
    isLoading,
    isRefreshing,
    error,
    refreshData,
    reloadData: loadData
  };
}
