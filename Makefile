.PHONY: help build up down restart logs clean test compile accounts graph-up graph-down graph-logs graph-deploy graph-redeploy graph-test test-create-pair test-add-liquidity test-swap query-subgraph query-reserves

help:
	@echo "🚀 Uniswap V2 Subgraph - Makefile Commands"
	@echo ""
	@echo "Usage: make [target]"
	@echo ""
	@echo "Quick Start/Stop:"
	@echo "  ./start.sh    - One-click start (Hardhat + Graph Node + Subgraph)"
	@echo "  ./stop.sh     - Stop all services"
	@echo "  ./stop.sh --clean - Stop and clean all data"
	@echo ""
	@echo "Available Targets:"
	@echo "  build        - Build Docker images"
	@echo "  up           - Start containers (detached)"
	@echo "  down         - Stop and remove containers"
	@echo "  restart      - Restart containers"
	@echo "  logs         - View container logs"
	@echo "  clean        - Clean containers and images"
	@echo "  test         - Run contract tests"
	@echo "  compile      - Compile contracts"
	@echo "  accounts     - Show available accounts"
	@echo "  shell        - Enter container shell"
	@echo ""
	@echo "The Graph Subgraph:"
	@echo "  graph-up       - Start Graph Node service"
	@echo "  graph-down     - Stop Graph Node service"
	@echo "  graph-logs     - View Graph Node logs"
	@echo "  graph-deploy   - Deploy subgraph (first time)"
	@echo "  graph-redeploy - Redeploy subgraph (after code changes)"
	@echo "  graph-test     - Test GraphQL queries"
	@echo ""
	@echo "Test Scripts:"
	@echo "  test-create-pair   - Create a trading pair"
	@echo "  test-add-liquidity - Add liquidity to pair"
	@echo "  test-swap          - Execute token swap"
	@echo "  query-subgraph     - Query subgraph data"
	@echo "  query-reserves     - Query pair reserves directly"
	@echo ""
	@echo "Examples:"
	@echo "  ./start.sh           # Start complete environment"
	@echo "  make test-create-pair # Create USDT/SOL pair"
	@echo "  make test-add-liquidity # Add liquidity"
	@echo "  make test-swap       # Test token swap"
	@echo "  make query-reserves  # Query pair reserves"
	@echo "  make query-subgraph  # Query indexed data"
	@echo "  ./stop.sh            # Stop all services"
	@echo ""

build:
	@echo "🔨 Building Docker image..."
	docker-compose build
	@echo "✅ Build complete"

up:
	@echo "🚀 Starting containers..."
	docker-compose up -d --remove-orphans
	@echo "✅ Containers started"
	@echo "📡 Hardhat node: http://localhost:8545"
	@echo "📄 View logs: make logs"

down:
	@echo "🛑 Stopping containers..."
	docker-compose down
	@echo "✅ Containers stopped"

restart:
	@echo "🔄 Restarting containers..."
	docker-compose restart
	@echo "✅ Containers restarted"

logs:
	docker-compose logs -f hardhat

clean:
	@echo "🧹 Cleaning containers and images..."
	docker-compose down -v
	docker rmi uniswap-v2-contracts 2>/dev/null || true
	@echo "✅ Clean complete"

test:
	@echo "🧪 Running tests..."
	docker exec -it contract-hardhat npm test

compile:
	@echo "🔨 Compiling contracts..."
	docker exec -it contract-hardhat npm run compile

accounts:
	@echo "📋 Available accounts:"
	docker exec -it contract-hardhat npm run accounts

shell:
	@echo "🐚 Entering container shell..."
	docker exec -it contract-hardhat sh

# Initialize project (first time use)
init:
	@echo "🚀 Initializing project..."
	@echo "1️⃣  Building image..."
	docker-compose build
	@echo "2️⃣  Starting containers..."
	docker-compose up -d --remove-orphans
	@echo "3️⃣  Waiting for contract deployment..."
	@sleep 10
	@echo "4️⃣  Checking deployment status..."
	docker-compose logs hardhat | grep "✅ Deployment completed"
	@echo ""
	@echo "✅ Initialization complete!"
	@echo "📄 Contract addresses: cat addresses.json"

# The Graph related commands
graph-up:
	@echo "🚀 Starting Graph Node service..."
	docker-compose -f docker-compose.graph.yml up -d
	@echo "⏳ Waiting for Graph Node to start..."
	@sleep 15
	@echo "✅ Graph Node started"
	@echo "📊 GraphQL endpoint: http://localhost:8000"
	@echo "🔧 Graph Node API: http://localhost:8020"

graph-down:
	@echo "🛑 Stopping Graph Node service..."
	docker-compose -f docker-compose.graph.yml down
	@echo "✅ Graph Node stopped"

graph-logs:
	docker-compose -f docker-compose.graph.yml logs -f graph-node

graph-deploy:
	@echo "🚀 Deploying subgraph to local Graph Node (using Docker)..."
	@echo "1️⃣  Copying contract ABIs..."
	@docker exec contract-hardhat cat /app/artifacts/contracts/UniswapV2Factory.sol/UniswapV2Factory.json > subgraph/abis/UniswapV2Factory.json 2>/dev/null || echo "⚠️  Please start Hardhat and compile contracts first"
	@docker exec contract-hardhat cat /app/artifacts/contracts/UniswapV2Pair.sol/UniswapV2Pair.json > subgraph/abis/UniswapV2Pair.json 2>/dev/null || echo "⚠️  Please start Hardhat and compile contracts first"
	@echo "2️⃣  Building Graph CLI image..."
	@docker-compose -f docker-compose.graph.yml build graph-cli
	@echo "3️⃣  Installing subgraph dependencies..."
	@docker-compose -f docker-compose.graph.yml run --rm graph-cli npm install
	@echo "4️⃣  Generating AssemblyScript types..."
	@docker-compose -f docker-compose.graph.yml run --rm graph-cli graph codegen
	@echo "5️⃣  Building subgraph..."
	@docker-compose -f docker-compose.graph.yml run --rm graph-cli graph build
	@echo "6️⃣  Creating subgraph..."
	@docker-compose -f docker-compose.graph.yml run --rm graph-cli graph create --node http://graph-node:8020 uniswap-v2-subgraph || echo "⚠️  Subgraph may already exist"
	@echo "7️⃣  Deploying subgraph..."
	@docker-compose -f docker-compose.graph.yml run --rm graph-cli graph deploy --node http://graph-node:8020 --ipfs http://graph-ipfs:5001 --version-label v0.0.1 uniswap-v2-subgraph
	@echo ""
	@echo "✅ Subgraph deployment complete!"
	@echo "📊 GraphQL endpoint: http://localhost:8000/subgraphs/name/uniswap-v2-subgraph/graphql"
	@echo "📖 View subgraph: http://localhost:8000/subgraphs/name/uniswap-v2-subgraph"

# Quick redeploy (assumes already built and installed)
graph-redeploy:
	@echo "🔄 Redeploying subgraph..."
	@echo "1️⃣  Copying contract ABIs..."
	@docker exec contract-hardhat cat /app/artifacts/contracts/UniswapV2Factory.sol/UniswapV2Factory.json > subgraph/abis/UniswapV2Factory.json
	@docker exec contract-hardhat cat /app/artifacts/contracts/UniswapV2Pair.sol/UniswapV2Pair.json > subgraph/abis/UniswapV2Pair.json
	@echo "2️⃣  Generating code and building..."
	@docker-compose -f docker-compose.graph.yml run --rm graph-cli bash -c "graph codegen && graph build"
	@echo "3️⃣  Deploying..."
	@docker-compose -f docker-compose.graph.yml run --rm graph-cli graph deploy --node http://graph-node:8020 --ipfs http://graph-ipfs:5001 --version-label v0.0.$$(shell date +%s) uniswap-v2-subgraph
	@echo ""
	@echo "✅ Redeployment complete!"

# Test GraphQL queries
graph-test:
	@echo "🧪 Testing GraphQL queries..."
	@echo "Querying pairs:"
	@curl -s -X POST http://localhost:8000/subgraphs/name/uniswap-v2-subgraph -H "Content-Type: application/json" -d '{"query":"{ pairs(first: 5) { id token0 { symbol } token1 { symbol } } }"}' | python3 -m json.tool 2>/dev/null || curl -s -X POST http://localhost:8000/subgraphs/name/uniswap-v2-subgraph -H "Content-Type: application/json" -d '{"query":"{ pairs(first: 5) { id token0 { symbol } token1 { symbol } } }"}'
	@echo ""

# Test scripts
test-create-pair:
	@echo "💱 Creating trading pair..."
	@docker exec contract-hardhat npx hardhat run scripts/test-create-pair.js --network localhost

test-add-liquidity:
	@echo "💧 Adding liquidity..."
	@docker exec contract-hardhat npx hardhat run scripts/test-add-liquidity.js --network localhost

test-swap:
	@echo "🔄 Testing swap..."
	@docker exec contract-hardhat npx hardhat run scripts/test-swap.js --network localhost

query-subgraph:
	@echo "🔍 Querying subgraph data..."
	@node scripts/query-subgraph.js

query-reserves:
	@echo "🔍 Querying pair reserves..."
	@docker exec contract-hardhat npx hardhat run scripts/query-reserves.js --network localhost
