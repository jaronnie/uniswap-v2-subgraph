# Keeper 合约测试脚本

本目录包含用于测试 Keeper 合约和 Subgraph 的脚本。

## 📋 脚本列表

### 1. `deploy.js` - 部署 Keeper 合约
部署 Keeper 合约到本地 Hardhat 网络。

```bash
docker exec ginbase-hardhat npx hardhat run scripts/deploy.js --network localhost
```

### 2. `check-contract.js` - 检查合约配置
查看 Keeper 合约的 signer、recipient 配置和权限状态。

```bash
docker exec ginbase-hardhat npx hardhat run scripts/check-contract.js --network localhost
```

### 3. `test-all-events.js` - 完整测试套件
运行所有 Keeper 合约功能的完整测试，包括:
- 授予 RELAYER_ROLE
- 创建托管 (EscrowCreated)
- 释放托管 (EscrowReleased)
- 取消托管 (EscrowCancelled)
- 解决争议 (DisputeResolved)

```bash
docker exec ginbase-hardhat npx hardhat run scripts/test-all-events.js --network localhost
```

### 4. `test-keeper-escrow.js` - 测试创建托管
单独测试创建托管事件。

```bash
docker exec ginbase-hardhat npx hardhat run scripts/test-keeper-escrow.js --network localhost
```

### 5. `query-subgraph.js` - 查询 Subgraph
查询 Subgraph 以验证事件是否被正确索引。

```bash
node scripts/query-subgraph.js
```

### 6. `show-accounts.js` - 显示账户
显示所有可用账户和余额。

```bash
docker exec ginbase-hardhat npm run accounts
```

## 🚀 快速开始

### 步骤 1: 确保服务运行

```bash
# 启动 Hardhat 和 Keeper 合约
make up

# 启动 Graph Node
make graph-up

# 部署 Subgraph
make graph-deploy
```

### 步骤 2: 运行测试

```bash
# 测试所有事件类型
docker exec ginbase-hardhat npx hardhat run scripts/test-all-events.js --network localhost

# 或只测试创建托管
docker exec ginbase-hardhat npx hardhat run scripts/test-keeper-escrow.js --network localhost
```

### 步骤 3: 查询结果

```bash
# 使用查询脚本
node scripts/query-subgraph.js

# 或使用 Makefile
make graph-test

# 或直接使用 curl
curl -X POST http://localhost:8000/subgraphs/name/ginbase-order-subgraph \
  -H "Content-Type: application/json" \
  -d '{"query": "{ escrowCreateds { id tradeId seller buyer amount } }"}'
```

## 🔑 Keeper 合约配置

### 部署参数
- **Signer**: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` (部署者账户)
- **Recipient**: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` (部署者账户)

### 账户角色

| 账户 | 地址 | 私钥 | 角色 | 说明 |
|-----|------|-----|------|------|
| Deployer | 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 | 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 | Admin, Signer | 部署合约、签名验证、管理角色 |
| Seller | 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 | 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d | Relayer | 执行 release/cancel/disputeResolve |
| Buyer | 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC | 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a | - | 创建托管交易 |

## 📊 事件类型

### EscrowCreated
当买家创建新的托管时触发。
- **参数**: tradeId, token, amount, seller, buyer, sellerFee, buyerFee
- **签名要求**: 需要 Signer (deployer) 的签名
- **调用者**: 买家账户

### EscrowReleased
当托管资金释放给买家时触发。
- **权限**: 只有 RELAYER_ROLE 可以调用
- **参数**: tradeId
- **调用者**: Relayer (seller)

### EscrowCancelled
当托管取消并退还给卖家时触发。
- **权限**: 只有 RELAYER_ROLE 可以调用
- **参数**: tradeId
- **调用者**: Relayer (seller)

### DisputeResolved
当争议解决并按比例分配资金时触发。
- **权限**: 只有 RELAYER_ROLE 可以调用
- **参数**: tradeId, buyerPercent (0-100)
- **调用者**: Relayer (seller)

### RoleGranted
当角色授予账户时触发。
- **权限**: 只有 DEFAULT_ADMIN_ROLE 可以调用
- **参数**: role, account
- **调用者**: Admin (deployer)

## 🔐 工作流程示例

### 1. 创建托管流程

```javascript
// 1. 准备订单参数
const tradeId = keccak256("trade-123");
const seller = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const buyer = "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
const amount = parseEther("1.0");

// 2. Signer (deployer) 对订单哈希签名
const messageHash = solidityPackedKeccak256(
  ["bytes32", "address", "address", "uint256"],
  [tradeId, seller, buyer, amount]
);
const signature = await deployer.signMessage(ethers.getBytes(messageHash));

// 3. 买家调用 escrow 函数
await keeper.escrow(
  tradeId,
  ETH_ADDRESS,
  seller,
  buyer,
  amount,
  sellerFee,
  buyerFee,
  signature,
  { value: amount }
);
```

### 2. 释放托管流程

```javascript
// Relayer (seller) 调用 release 函数
await keeper.connect(relayer).release(tradeId);
```

### 3. 解决争议流程

```javascript
// Relayer (seller) 调用 resolveDispute 函数
await keeper.connect(relayer).resolveDispute(tradeId, 60); // 买家获得 60%
```

## 📝 注意事项

1. **签名验证**: 创建托管必须使用 Signer (deployer) 对订单哈希进行签名
2. **角色权限**: release、cancel 和 disputeResolve 需要 RELAYER_ROLE
3. **等待时间**: 每个交易后建议等待 3-5 秒让 Subgraph 索引
4. **ETH 地址**: 0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE 表示原生 ETH
5. **启动顺序**: 必须先启动 Hardhat，等稳定后再启动 Graph Node

## 🐛 故障排除

### Subgraph 没有索引数据

**可能原因**:
- Graph Node 还在同步中（需要等待）
- 启动顺序不正确
- "Provider went backwards" 错误

**解决方案**:
```bash
# 检查 Graph Node 日志
make graph-logs

# 检查 Subgraph 同步状态
curl -X POST http://localhost:8000/subgraphs/name/ginbase-order-subgraph \
  -H "Content-Type: application/json" \
  -d '{"query": "{ _meta { block { number } } }"}'

# 如果一直卡在 block 0，重启所有服务
make down && make graph-down
make up && make graph-up && make graph-deploy
```

### 合约调用失败

```bash
# 查看合约配置
docker exec ginbase-hardhat npx hardhat run scripts/check-contract.js --network localhost

# 查看合约地址
cat addresses.json

# 检查账户余额
docker exec -it ginbase-hardhat npm run accounts
```

### 签名验证失败

确保：
1. 使用正确的 Signer 账户签名 (deployer: 0xf39Fd...)
2. 签名的消息哈希包含所有正确的参数
3. 签名使用 `ethers.getBytes(messageHash)` 转换

### 角色权限错误

检查并授予权限：
```javascript
const RELAYER_ROLE = keccak256("RELAYER_ROLE");
const hasRole = await keeper.hasRole(RELAYER_ROLE, relayerAddress);

if (!hasRole) {
  await keeper.grantRole(RELAYER_ROLE, relayerAddress);
}
```

## 📖 相关文档

- [The Graph 文档](https://thegraph.com/docs/en/)
- [Hardhat 文档](https://hardhat.org/docs)
- [OpenZeppelin AccessControl](https://docs.openzeppelin.com/contracts/access-control)
- [项目总结](../SUMMARY.md)
