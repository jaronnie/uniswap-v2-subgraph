#!/bin/bash

echo "🛑 停止 Uniswap V2 Subgraph 开发环境"
echo "============================================"
echo ""

# 检查是否需要清理数据
CLEAN_DATA=false
if [ "$1" == "--clean" ]; then
  CLEAN_DATA=true
fi

# 1. 停止 Graph Node
echo "1️⃣  停止 Graph Node 服务..."
make graph-down 2>/dev/null || true
echo "✅ Graph Node 已停止"
echo ""

# 2. 停止 Hardhat
echo "2️⃣  停止 Hardhat 节点..."
make down 2>/dev/null || true
echo "✅ Hardhat 节点已停止"
echo ""

# 3. 清理数据（如果指定了 --clean）
if [ "$CLEAN_DATA" = true ]; then
  echo "3️⃣  清理数据和卷..."
  docker-compose down -v 2>/dev/null || true
  docker-compose -f docker-compose.graph.yml down -v 2>/dev/null || true
  echo "✅ 数据已清理"
  echo ""

  echo "4️⃣  清理生成的文件..."
  rm -rf subgraph/build/
  rm -rf subgraph/generated/
  rm -rf subgraph/node_modules/
  rm -f subgraph/package-lock.json
  echo "✅ 生成的文件已清理"
  echo ""
fi

echo "============================================"
echo "✅ 所有服务已停止"
echo ""
echo "🚀 重新启动:"
echo "   ./start.sh"
echo ""
