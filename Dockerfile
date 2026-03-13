# 多阶段构建：构建阶段 + 运行阶段
FROM node:20-alpine AS builder

WORKDIR /app

# 复制 package 文件
COPY package*.json ./

# 安装依赖（包括 devDependencies，因为需要 hardhat 编译）
RUN npm install && npm cache clean --force

# 复制项目文件
COPY . .

# 编译合约
RUN npx hardhat compile

# 运行阶段
FROM node:20-alpine

WORKDIR /app

# 安装必要的工具
RUN apk add --no-cache git python3 make g++

# 复制依赖和编译后的文件
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/hardhat.config.js ./
COPY --from=builder /app/contracts ./contracts
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/test ./test
COPY --from=builder /app/artifacts ./artifacts
COPY --from=builder /app/cache ./cache

# 创建部署目录
RUN mkdir -p deployments

# 暴露 Hardhat 节点端口
EXPOSE 8545

# 设置环境变量
ENV HARDHAT_NETWORK=hardhat
ENV NODE_ENV=development

# 生成 .env 文件（如果不存在）
RUN if [ -f .env.example ] && [ ! -f .env ]; then cp .env.example .env; fi

# 启动脚本：先部署合约，然后启动节点
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENTRYPOINT ["docker-entrypoint.sh"]
