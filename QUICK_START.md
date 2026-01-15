# 快速启动指南

## 开始使用（3 步）

### 1. 配置后端

```bash
cd backend

# 创建 .env 文件
cp .env.example .env

# 编辑 .env，设置你的 TOKEN_MINT_ADDRESS
# TOKEN_MINT_ADDRESS=<你的-ME-token-地址>

# 安装依赖并启动
npm install
npm run dev
```

后端将在 http://localhost:3001 启动

### 2. 配置前端

```bash
cd frontend

# 创建 .env 文件（可选，使用默认配置即可）
cp .env.example .env

# 安装依赖并启动
npm install
npm run dev
```

前端将在 http://localhost:5173 启动

### 3. 访问应用

打开浏览器访问：http://localhost:5173

## 重要提示

### history.xlsx 文件格式

你的 `history.xlsx` 文件应该包含以下列：

- **钱包地址列**：包含 "address"、"wallet" 或 "to" 关键字的列名
- **金额列**：包含 "amount"、"balance"、"quantity" 或 "token" 关键字的列名
- **时间戳列**（可选）：包含 "time"、"date" 或 "timestamp" 关键字的列名
- **来源钱包列**（可选）：包含 "from" 或 "source" 关键字的列名

示例格式：

| Wallet Address | Amount | Timestamp |
|---------------|--------|-----------|
| 7xKXt...MZL | 1000000 | 2024-01-15 10:00:00 |
| 8yLYu...NAN | 950000 | 2024-01-15 10:00:01 |
| ... | ... | ... |

### Token Mint Address

如果你要监控特定的 SPL token（而不是 SOL），需要在 `backend/.env` 中设置：

```env
TOKEN_MINT_ADDRESS=你的token的mint地址
```

可以从以下途径获取：
- SolScan: https://solscan.io/
- Solana Explorer: https://explorer.solana.com/

### 使用免费 RPC 的限制

默认使用 Solana 公共 RPC，可能会遇到速率限制。如果需要更频繁的更新，建议使用：

- **Helius**: https://helius.dev/
- **QuickNode**: https://quicknode.com/
- **Alchemy**: https://alchemy.com/

然后在 `backend/.env` 中更新：
```env
SOLANA_RPC_URL=https://your-rpc-url.com
```

## 监控策略

### 何时考虑卖出？

1. **警告出现**：当超过 30% 的大户开始卖出时，Dashboard 会显示红色警告
2. **Average Change 为负**：平均余额变化为负数，说明整体在抛售
3. **Major Sales 增加**：使用过滤器查看 "Major Sales"，如果数量快速增加，说明大户在加速出货
4. **手动验证**：点击具体钱包地址复制后，在 Solscan 上查看其详细交易记录

### 刷新频率建议

- **自动刷新**：默认每 10 分钟（可在 backend/.env 中调整）
- **关键时刻**：代币解锁后的前几小时，建议每 5 分钟手动刷新
- **正常时期**：每 30 分钟到 1 小时检查一次即可

## 常见问题

### Q: 前端显示 "Error: Failed to fetch wallets"
A: 确认后端服务正在运行，检查 `frontend/.env` 中的 API 地址是否正确

### Q: 后端启动失败 "Error parsing Excel file"
A: 检查 `history.xlsx` 文件是否存在，路径是否正确

### Q: 所有钱包余额显示为 0
A: 可能是：
1. TOKEN_MINT_ADDRESS 设置错误
2. 钱包地址无效
3. RPC 请求被限制（考虑使用付费 RPC）

### Q: 自动刷新不工作
A: 检查 `backend/.env` 中的 AUTO_REFRESH_INTERVAL 设置，确保格式正确（cron 格式）

## 下一步

- 查看 [README.md](README.md) 了解完整文档
- 根据需要调整自动刷新间隔
- 设置通知提醒（未来功能）
- 添加更多自定义筛选条件
