import { Router, Request, Response } from 'express';
import { WalletTracker } from '../services/walletTracker';

export function createWalletRoutes(walletTracker: WalletTracker): Router {
  const router = Router();

  /**
   * GET /api/wallets
   * Get all monitored wallets
   */
  router.get('/', async (req: Request, res: Response) => {
    try {
      const wallets = walletTracker.getWalletData();

      res.json({
        success: true,
        data: wallets
      });
    } catch (error) {
      console.error('Error fetching wallets:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch wallet data'
      });
    }
  });

  /**
   * GET /api/wallets/stats
   * Get dashboard statistics
   */
  router.get('/stats', async (req: Request, res: Response) => {
    try {
      const stats = walletTracker.getDashboardStats();

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch statistics'
      });
    }
  });

  /**
   * GET /api/wallets/:address
   * Get specific wallet by address
   */
  router.get('/:address', async (req: Request, res: Response) => {
    try {
      const { address } = req.params;
      const wallet = walletTracker.getWalletByAddress(address);

      if (!wallet) {
        return res.status(404).json({
          success: false,
          error: 'Wallet not found'
        });
      }

      res.json({
        success: true,
        data: wallet
      });
    } catch (error) {
      console.error('Error fetching wallet:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch wallet data'
      });
    }
  });

  /**
   * POST /api/wallets/refresh
   * Manually trigger refresh of wallet data
   */
  router.post('/refresh', async (req: Request, res: Response) => {
    try {
      console.log('Manual refresh triggered');
      const wallets = await walletTracker.refreshWalletData();

      res.json({
        success: true,
        data: {
          message: 'Wallet data refreshed successfully',
          wallets
        }
      });
    } catch (error) {
      console.error('Error refreshing wallets:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to refresh wallet data'
      });
    }
  });

  /**
   * GET /api/wallets/filter/status/:status
   * Get wallets by status
   */
  router.get('/filter/status/:status', async (req: Request, res: Response) => {
    try {
      const { status } = req.params;

      if (!['holding', 'sold_partial', 'sold_major', 'sold_all'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid status parameter'
        });
      }

      const wallets = walletTracker.getWalletsByStatus(
        status as 'holding' | 'sold_partial' | 'sold_major' | 'sold_all'
      );

      res.json({
        success: true,
        data: wallets
      });
    } catch (error) {
      console.error('Error filtering wallets:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to filter wallet data'
      });
    }
  });

  return router;
}
