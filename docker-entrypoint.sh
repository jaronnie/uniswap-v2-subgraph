#!/bin/sh
set -e

echo "🚀 Starting Hardhat Development Environment..."
echo "============================================================"

# 等待一段时间确保 Hardhat 节点准备就绪
sleep 2

# 在后台启动 Hardhat 节点
echo "📡 Starting Hardhat node..."
npx hardhat node --hostname 0.0.0.0 --port 8545 &
HARDHAT_PID=$!

# 等待节点启动
echo "⏳ Waiting for node to be ready..."
sleep 5

# 部署合约
echo "🔨 Deploying contracts..."
npx hardhat run scripts/deploy-uniswap.js --network localhost

echo "============================================================"
echo "✅ Uniswap V2 Contracts deployed successfully!"
echo "📡 Hardhat node is running on http://localhost:8545"
echo "📄 Contract addresses saved to addresses.json"
echo ""
echo "🔍 To view accounts:"
echo "   docker exec -it <container> npm run accounts"
echo ""
echo "============================================================"
echo "🎉 Ready for Uniswap V2 development! Press Ctrl+C to stop."
echo "============================================================"

# 保持容器运行
wait $HARDHAT_PID
