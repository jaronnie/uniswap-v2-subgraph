# 🚀 Uniswap V2 Subgraph - 快速开始指南

一个完整的 Uniswap V2 本地开发环境，包含 Hardhat 节点、Uniswap V2 合约和 Graph Node Subgraph。

## 一键启动和停止

项目提供了便捷的脚本来管理整个开发环境。

### 启动完整环境

```bash
./start.sh
```

这个脚本会自动：
1. ✅ 启动 Hardhat 节点并部署 Uniswap V2 合约（Factory + Pair）
2. ✅ 启动 Graph Node 服务
3. ✅ 部署 Uniswap V2 Subgraph
4. ✅ 等待所有服务就绪
5. ✅ 显示服务端点和快速测试命令

启动完成后，你可以立即运行测试：

```bash
make test-create-pair    # 创建交易对
make test-add-liquidity  # 添加流动性
make test-swap           # 测试代币交换
make query-subgraph      # 查询 Subgraph 数据
```

### 停止所有服务

```bash
./stop.sh              # 停止服务
./stop.sh --clean      # 停止服务并清理所有数据
```

## 📝 手动步骤（如果需要）

如果你想手动控制每个步骤：

### 1. 启动 Hardhat 和 Uniswap V2 合约

```bash
make up
```

### 2. 启动 Graph Node

```bash
make graph-up
```

### 3. 部署 Subgraph

```bash
make graph-deploy
```

### 4. 测试

```bash
# 创建交易对（例如 USDT/USDC）
make test-create-pair

# 添加流动性
make test-add-liquidity

# 执行代币交换
make test-swap

# 查询 Subgraph 数据
make query-subgraph
```

## 🔧 服务端点

启动后，以下服务可用：

- **Hardhat 节点**: http://localhost:8545
- **GraphQL API**: http://localhost:8000/subgraphs/name/uniswap-v2-subgraph
- **Graph Node API**: http://localhost:8020

## 📊 常用命令

### 查看日志

```bash
make logs              # Hardhat 日志
make graph-logs        # Graph Node 日志
```

### 修改代码后重新部署

```bash
# 修改合约或 Subgraph 代码后

make graph-redeploy   # 重新部署 Subgraph
```

### 快速测试

```bash
make test-create-pair    # 创建交易对
make test-add-liquidity  # 添加流动性
make test-swap           # 执行代币交换
make query-subgraph      # 查询索引数据
make graph-test          # GraphQL 查询测试
```

## 🐛 故障排除

### 端口已被占用

```bash
# 检查是否有其他服务在使用端口
lsof -i :8545    # Hardhat
lsof -i :8000    # GraphQL
lsof -i :8020    # Graph Node API

# 停止服务后重试
./stop.sh && ./start.sh
```

### Subgraph 没有索引数据

```bash
# 检查同步状态
curl -X POST http://localhost:8000/subgraphs/name/uniswap-v2-subgraph \
  -H "Content-Type: application/json" \
  -d '{"query": "{ _meta { block { number } } }"}'

# 如果一直卡在 block 0，完全重启
./stop.sh
./start.sh
```

### 交易对没有数据

```bash
# 确保已创建交易对并添加流动性
make test-create-pair
make test-add-liquidity

# 等待几秒后查询
make query-subgraph
```

### 容器启动失败

```bash
# 清理并重新构建
make down
make graph-down
docker-compose build
./start.sh
```

## 📖 更多文档

- [scripts/README.md](scripts/README.md) - 测试脚本详细说明
- [subgraph/](subgraph/) - Subgraph 源码目录

## 💡 提示

- 首次运行需要构建 Docker 镜像，可能需要几分钟
- 确保你的 Docker 有足够的资源（建议至少 4GB RAM）
- 启动顺序很重要：必须先启动 Hardhat，再启动 Graph Node
- 使用 `./stop.sh --clean` 可以完全清理环境，适合重新开始
- Uniswap V2 包含两个核心合约：Factory（创建交易对）和 Pair（管理流动性）
- 每次创建新的交易对后，Subgraph 会自动开始索引该交易对的事件
