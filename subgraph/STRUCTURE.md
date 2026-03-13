# Subgraph 目录结构说明

## ✅ 应该提交到 Git 的文件

### 核心配置文件
- `subgraph/schema.graphql` - GraphQL Schema 定义
- `subgraph/subgraph.yaml` - Subgraph 配置文件
- `subgraph/package.json` - NPM 依赖配置

### 源代码
- `subgraph/src/keeper.ts` - 事件处理器代码

### ABI 文件
- `subgraph/abis/Keeper.json` - Keeper 合约的 ABI

## ❌ 不应该提交的文件（已在 .gitignore 中）

### 构建输出
- `subgraph/build/` - 编译生成的 WASM 和配置文件
  - 每次 `graph build` 时重新生成
  - 包含：Keeper.wasm, schema.graphql, subgraph.yaml 等

### 生成的类型定义
- `subgraph/generated/` - AssemblyScript 类型定义
  - 每次 `graph codegen` 时重新生成
  - 包含：Keeper.ts, schema.ts 等

### 依赖文件
- `subgraph/node_modules/` - NPM 依赖包
- `subgraph/package-lock.json` - 依赖锁定文件

## 📝 完整的 .gitignore 配置

```gitignore
# Subgraph generated files
subgraph/build/
subgraph/generated/
subgraph/node_modules/
subgraph/package-lock.json
```

## 🔄 工作流程

1. **修改源代码**：编辑 `src/keeper.ts`, `schema.graphql`, 或 `subgraph.yaml`
2. **生成类型**：运行 `npm run codegen` 或 `make graph-deploy`（自动生成）
3. **构建**：运行 `npm run build` 或 `make graph-deploy`（自动构建）
4. **部署**：运行 `make graph-deploy`

生成的文件（`build/` 和 `generated/`）不需要提交到 Git，因为每个人在部署时都会重新生成。

## 📦 部署时需要的文件

当重新部署 Subgraph 时，只需要：
1. 源代码文件（`src/`）
2. 配置文件（`schema.graphql`, `subgraph.yaml`, `package.json`）
3. ABI 文件（`abis/Keeper.json`）

然后运行 `make graph-deploy` 会自动：
1. 安装依赖（`npm install`）
2. 生成类型（`graph codegen`）
3. 构建子图（`graph build`）
4. 部署到 Graph Node（`graph deploy`）
