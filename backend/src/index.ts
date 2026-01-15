import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import * as cron from 'node-cron';
import * as dotenv from 'dotenv';
import { WalletTracker } from './services/walletTracker';
import { createWalletRoutes } from './routes/wallets';

// Load environment variables
dotenv.config();

// Configuration
const PORT = process.env.PORT || 3001;
const EXCEL_FILE_PATH = process.env.EXCEL_FILE_PATH || '../../history.xlsx';
const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
const TOKEN_MINT_ADDRESS = process.env.TOKEN_MINT_ADDRESS; // Optional
const TOP_WALLET_COUNT = parseInt(process.env.TOP_WALLET_COUNT || '30');
const AUTO_REFRESH_INTERVAL = process.env.AUTO_REFRESH_INTERVAL || '*/10 * * * *'; // Every 10 minutes

// Initialize Express app
const app: Express = express();

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Wallet Tracker
const walletTracker = new WalletTracker(
  EXCEL_FILE_PATH,
  SOLANA_RPC_URL,
  TOKEN_MINT_ADDRESS,
  TOP_WALLET_COUNT
);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/wallets', createWalletRoutes(walletTracker));

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: Function) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Setup auto-refresh cron job
function setupAutoRefresh() {
  console.log(`Setting up auto-refresh with interval: ${AUTO_REFRESH_INTERVAL}`);

  cron.schedule(AUTO_REFRESH_INTERVAL, async () => {
    try {
      console.log('Auto-refresh triggered at', new Date().toISOString());
      await walletTracker.refreshWalletData();
      console.log('Auto-refresh completed successfully');
    } catch (error) {
      console.error('Auto-refresh failed:', error);
    }
  });

  console.log('Auto-refresh scheduled successfully');
}

// Start server
async function startServer() {
  try {
    console.log('Starting ME Token Wallet Monitor...');
    console.log(`Configuration:
  - Port: ${PORT}
  - Excel File: ${EXCEL_FILE_PATH}
  - Solana RPC: ${SOLANA_RPC_URL}
  - Token Mint: ${TOKEN_MINT_ADDRESS || 'Not specified (will monitor SOL)'}
  - Top Wallets: ${TOP_WALLET_COUNT}
  - Auto-refresh: ${AUTO_REFRESH_INTERVAL}
    `);

    // Initialize wallet tracker
    await walletTracker.initialize();

    // Setup auto-refresh
    setupAutoRefresh();

    // Start listening
    app.listen(PORT, () => {
      console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📊 Dashboard Stats: http://localhost:${PORT}/api/wallets/stats`);
      console.log(`💰 Wallet List: http://localhost:${PORT}/api/wallets\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nGracefully shutting down...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nGracefully shutting down...');
  process.exit(0);
});

// Start the application
startServer();
