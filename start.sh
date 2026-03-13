#!/bin/bash

echo "🚀 启动 Uniswap V2 Subgraph 完整开发环境"
echo "============================================"
echo ""

# 1. 启动 Hardhat 和部署 Uniswap V2 合约
echo "1️⃣  启动 Hardhat 节点并部署 Uniswap V2 合约..."
make up
if [ $? -ne 0 ]; then
  echo "❌ 启动 Hardhat 失败"
  exit 1
fi

# 等待合约部署完成
echo "⏳ 等待合约部署（15秒）..."
sleep 15

# 检查合约是否部署成功 (检查两个可能的位置)
if ! docker exec contract-hardhat cat /app/deployments/addresses.json > /dev/null 2>&1 && \
   ! docker exec contract-hardhat cat /app/addresses.json > /dev/null 2>&1; then
  echo "❌ 合约部署失败"
  exit 1
fi

# 复制地址文件到项目根目录（如果需要）
if docker exec contract-hardhat test -f /app/deployments/addresses.json; then
  docker cp contract-hardhat:/app/deployments/addresses.json ./addresses.json 2>/dev/null || true
fi

echo "✅ Uniswap V2 合约部署成功"
echo ""

# 2. 启动 Graph Node
echo "2️⃣  启动 Graph Node 服务..."
make graph-up
if [ $? -ne 0 ]; then
  echo "❌ 启动 Graph Node 失败"
  exit 1
fi

echo "✅ Graph Node 已启动"
echo ""

# 3. 等待 Graph Node 完全启动
echo "⏳ 等待 Graph Node 就绪（15秒）..."
sleep 15

# 4. 部署 Subgraph
echo "3️⃣  部署 Subgraph..."
make graph-deploy
if [ $? -ne 0 ]; then
  echo "❌ 部署 Subgraph 失败"
  exit 1
fi

echo ""
echo "⏳ 等待 Subgraph 开始同步（10秒）..."
sleep 10

# 5. 检查 Subgraph 状态
echo "4️⃣  检查 Subgraph 同步状态..."
BLOCK_NUMBER=$(curl -s http://localhost:8000/subgraphs/name/uniswap-v2-subgraph \
  -H "Content-Type: application/json" \
  -d '{"query": "{ _meta { block { number } } }"}' \
  | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['_meta']['block']['number'])" 2>/dev/null)

if [ -n "$BLOCK_NUMBER" ] && [ "$BLOCK_NUMBER" != "0" ]; then
  echo "✅ Subgraph 正在同步 (当前区块: $BLOCK_NUMBER)"
else
  echo "⚠️  Subgraph 可能还在同步中，请稍等片刻"
fi

echo ""
echo "============================================"
echo "🎉 环境启动完成！"
echo ""
echo "📊 服务端点:"
echo "   - Hardhat 节点: http://localhost:8545"
echo "   - GraphQL API:   http://localhost:8000/subgraphs/name/uniswap-v2-subgraph"
echo "   - Graph Node:    http://localhost:8020"
echo ""
echo "🧪 快速测试:"
echo "   make test-create-pair   # 创建交易对"
echo "   make test-add-liquidity # 添加流动性"
echo "   make test-swap          # 测试交换"
echo "   make query-subgraph     # 查询 Subgraph 数据"
echo ""
echo "📝 查看日志:"
echo "   make logs              # Hardhat 日志"
echo "   make graph-logs        # Graph Node 日志"
echo ""
echo "🛑 停止服务:"
echo "   ./stop.sh"
echo ""
