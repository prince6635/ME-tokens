import * as XLSX from 'xlsx';
import * as path from 'path';
import { WalletDistribution } from '../types/wallet';

export class ExcelParser {
  private filePath: string;

  constructor(filePath: string = '../../history.xlsx') {
    this.filePath = path.resolve(__dirname, filePath);
  }

  /**
   * Parse the Excel file and extract wallet distribution data
   */
  parseWalletData(): WalletDistribution[] {
    try {
      // Read the Excel file
      const workbook = XLSX.readFile(this.filePath);

      // Get the first worksheet
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // Convert to JSON
      const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

      if (rawData.length === 0) {
        throw new Error('Excel file is empty');
      }

      // Auto-detect column names (flexible mapping)
      const firstRow = rawData[0];
      const columnMapping = this.detectColumns(firstRow);

      // Parse each row
      const walletData: WalletDistribution[] = rawData.map((row) => {
        const address = row[columnMapping.address];
        // ME token has 6 decimals, so divide by 1,000,000 to get actual token amount
        const rawAmount = parseFloat(row[columnMapping.amount]) || 0;
        const amount = rawAmount / 1_000_000;
        const timestamp = columnMapping.timestamp ? row[columnMapping.timestamp] : undefined;
        const fromWallet = columnMapping.fromWallet ? row[columnMapping.fromWallet] : undefined;

        return {
          address,
          amount,
          timestamp,
          fromWallet
        };
      }).filter(w => w.address && w.amount > 0); // Filter out invalid entries

      return walletData;
    } catch (error) {
      console.error('Error parsing Excel file:', error);
      throw error;
    }
  }

  /**
   * Auto-detect column names from the first row
   */
  private detectColumns(firstRow: any): {
    address: string;
    amount: string;
    timestamp?: string;
    fromWallet?: string;
  } {
    const keys = Object.keys(firstRow);

    // Detect address column
    const addressColumn = keys.find(k =>
      k.toLowerCase().includes('address') ||
      k.toLowerCase().includes('wallet') ||
      k.toLowerCase().includes('to')
    ) || keys[0];

    // Detect amount column
    const amountColumn = keys.find(k =>
      k.toLowerCase().includes('amount') ||
      k.toLowerCase().includes('balance') ||
      k.toLowerCase().includes('quantity') ||
      k.toLowerCase().includes('token')
    ) || keys[1];

    // Detect timestamp column (optional)
    const timestampColumn = keys.find(k =>
      k.toLowerCase().includes('time') ||
      k.toLowerCase().includes('date') ||
      k.toLowerCase().includes('timestamp')
    );

    // Detect from wallet column (optional)
    const fromWalletColumn = keys.find(k =>
      k.toLowerCase().includes('from') ||
      k.toLowerCase().includes('source')
    );

    return {
      address: addressColumn,
      amount: amountColumn,
      timestamp: timestampColumn,
      fromWallet: fromWalletColumn
    };
  }

  /**
   * Get top N wallets by amount
   */
  getTopWallets(count: number = 30): WalletDistribution[] {
    const allWallets = this.parseWalletData();

    // Sort by amount in descending order
    return allWallets
      .sort((a, b) => b.amount - a.amount)
      .slice(0, count);
  }
}

export default ExcelParser;
