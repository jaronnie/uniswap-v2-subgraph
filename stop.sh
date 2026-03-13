#!/bin/bash

echo "🛑 停止 Uniswap V2 Subgraph 开发环境"
echo "============================================"
echo ""

# 检查是否需要清理数据
CLEAN_DATA=false
if [ "$1" == "--clean" ]; then
  CLEAN_DATA=true
fi

# 显示当前运行的容器
echo "📊 当前运行的容器:"
docker-compose ps
docker-compose -f docker-compose.graph.yml ps 2>/dev/null || true
echo ""

# 1. 停止 Graph Node 服务
echo "1️⃣  停止 Graph Node 服务..."
docker-compose -f docker-compose.graph.yml down

# 2. 停止 Hardhat 节点
echo "2️⃣  停止 Hardhat 节点..."
docker-compose down

# 3. 停止所有相关容器（双重确认）
echo "3️⃣  确认停止所有相关容器..."
docker stop uniswap-v2-graph-node uniswap-v2-graph-postgres uniswap-v2-graph-ipfs contract-hardhat 2>/dev/null || true
docker rm uniswap-v2-graph-node uniswap-v2-graph-postgres uniswap-v2-graph-ipfs contract-hardhat 2>/dev/null || true
echo "✅ 所有容器已停止"
echo ""

# 4. 清理数据（如果指定了 --clean）
if [ "$CLEAN_DATA" = true ]; then
  echo "4️⃣  清理数据和卷..."
  docker-compose down -v 2>/dev/null || true
  docker-compose -f docker-compose.graph.yml down -v 2>/dev/null || true

  # 清理 volumes
  docker volume rm uniswap-v2-subgraph_deployments 2>/dev/null || true
  docker volume rm uniswap-v2-subgraph_graph-postgres-data 2>/dev/null || true
  docker volume rm uniswap-v2-subgraph_graph-ipfs-data 2>/dev/null || true

  echo "✅ 数据已清理"
  echo ""

  echo "5️⃣  清理生成的文件..."
  rm -rf subgraph/build/
  rm -rf subgraph/generated/
  rm -rf subgraph/node_modules/
  rm -f subgraph/package-lock.json
  echo "✅ 生成的文件已清理"
  echo ""

  echo "6️⃣  清理 Docker 镜像..."
  docker rmi ginbase-contracts 2>/dev/null || true
  docker rmi ginbase-graph-cli 2>/dev/null || true
  echo "✅ 镜像已清理"
  echo ""
fi

# 验证所有容器已停止
echo "7️⃣  验证容器状态..."
RUNNING_CONTAINERS=$(docker ps --filter "name=uniswap-v2\|contract-hardhat" --format "{{.Names}}" 2>/dev/null)
if [ -z "$RUNNING_CONTAINERS" ]; then
  echo "✅ 所有容器已成功停止"
else
  echo "⚠️  仍有容器在运行:"
  echo "$RUNNING_CONTAINERS"
fi
echo ""

echo "============================================"
echo "✅ 所有服务已停止"
echo ""
echo "🚀 重新启动:"
echo "   ./start.sh"
echo ""
echo "🧹 完全清理（包括数据）:"
echo "   ./stop.sh --clean"
echo ""
