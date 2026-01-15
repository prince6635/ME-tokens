# Magic Eden Token Wallet Monitor

实时监控 Magic Eden token 解锁时分发给前 30 个最大钱包的动向，帮助你判断最佳出货时机。

## 功能特点

- 📊 监控前 30 个按金额排序的大户钱包
- 🔄 混合监控模式：自动定时刷新 + 手动刷新
- 🎯 实时检测钱包卖出行为
- 📈 可视化展示余额变化
- 🚨 智能预警：当多个大户开始卖出时发出警告
- 🔍 支持钱包搜索和过滤

## 系统架构

```
ME-tokens/
├── backend/          # Node.js + Express 后端
│   ├── src/
│   │   ├── services/ # Excel 解析、Solana 监控、钱包追踪
│   │   ├── routes/   # API 路由
│   │   └── index.ts  # 主入口
│   └── package.json
├── frontend/         # React + TypeScript + Tailwind 前端
│   ├── src/
│   │   ├── components/  # Dashboard, WalletList, WalletCard
│   │   ├── hooks/       # useWalletMonitor
│   │   └── types/       # TypeScript 类型定义
│   └── package.json
└── history.xlsx      # 钱包分发记录
```

## 快速开始

### 前置要求

- Node.js 18+
- npm 或 yarn
- history.xlsx 文件（包含钱包分发记录）

### 1. 后端设置

```bash
cd backend

# 复制环境变量文件
cp .env.example .env

# 编辑 .env 文件，配置你的设置
# 特别是 TOKEN_MINT_ADDRESS（你要监控的 token 地址）

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

后端将在 `http://localhost:3001` 启动

### 2. 前端设置

```bash
cd frontend

# 复制环境变量文件
cp .env.example .env

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端将在 `http://localhost:5173` 启动

### 3. 访问应用

打开浏览器访问 `http://localhost:5173`

## 配置说明

### 后端配置 (backend/.env)

```env
# 服务器端口
PORT=3001

# Excel 文件路径
EXCEL_FILE_PATH=../../history.xlsx

# Solana RPC 地址
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com

# Token Mint 地址（你要监控的 token）
TOKEN_MINT_ADDRESS=<your-token-mint-address>

# 监控的钱包数量
TOP_WALLET_COUNT=30

# 自动刷新间隔（cron 格式）
AUTO_REFRESH_INTERVAL=*/10 * * * *  # 每 10 分钟
```

### 前端配置 (frontend/.env)

```env
# 后端 API 地址
VITE_API_BASE_URL=http://localhost:3001
```

## API 文档

### 获取所有钱包
```
GET /api/wallets
```

### 获取统计数据
```
GET /api/wallets/stats
```

### 手动刷新数据
```
POST /api/wallets/refresh
```

### 按状态过滤钱包
```
GET /api/wallets/filter/status/:status
```
状态选项: `holding`, `sold_partial`, `sold_major`, `sold_all`

## 钱包状态说明

- **Holding**: 持有中（余额变化 < -10%）
- **Partial Sale**: 部分卖出（余额下降 10-50%）
- **Major Sale**: 大量卖出（余额下降 50-90%）
- **Sold All**: 全部卖出（余额下降 > 90%）

## 使用建议

1. **出货信号**：当 30% 以上的大户开始卖出时，系统会显示警告
2. **趋势观察**：关注"Average Change"指标，负数越大说明抛压越大
3. **手动刷新**：在关键时刻使用"Refresh Now"按钮获取最新数据
4. **状态过滤**：使用过滤功能快速查看正在卖出的钱包

## 部署到生产环境

### 后端部署

```bash
cd backend
npm run build
npm start
```

### 前端部署

```bash
cd frontend
npm run build
# 将 dist 目录部署到你的 web 服务器
```

## 故障排查

### 后端无法读取 Excel 文件
- 确认 `history.xlsx` 文件存在
- 检查 `.env` 中的 `EXCEL_FILE_PATH` 路径是否正确

### Solana RPC 请求失败
- 使用免费的公共 RPC 可能有速率限制
- 考虑使用 Alchemy、QuickNode 等付费 RPC 服务

### 前端无法连接后端
- 确认后端服务正在运行
- 检查 `VITE_API_BASE_URL` 配置是否正确
- 检查 CORS 设置

## 技术栈

### 后端
- Node.js + Express
- TypeScript
- @solana/web3.js（区块链交互）
- xlsx（Excel 解析）
- node-cron（定时任务）

### 前端
- React 19
- TypeScript
- Tailwind CSS v4
- Axios（HTTP 请求）
- date-fns（日期处理）

## License

MIT
