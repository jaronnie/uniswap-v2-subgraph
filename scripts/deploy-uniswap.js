const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🚀 Starting Uniswap V2 deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deploying with account:", deployer.address);
  console.log("💰 Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString(), "Wei\n");

  // 部署参数
  const feeToSetter = deployer.address; // 使用部署者作为 feeToSetter

  console.log("1️⃣  Deploying Mock USDT...");
  const MockUSDT = await hre.ethers.getContractFactory("MockUSDT");
  const usdt = await MockUSDT.deploy();
  await usdt.waitForDeployment();
  const usdtAddress = await usdt.getAddress();
  console.log("✅ MockUSDT deployed to:", usdtAddress);

  console.log("2️⃣  Deploying Mock USDC...");
  const MockUSDC = await hre.ethers.getContractFactory("MockUSDC");
  const usdc = await MockUSDC.deploy();
  await usdc.waitForDeployment();
  const usdcAddress = await usdc.getAddress();
  console.log("✅ MockUSDC deployed to:", usdcAddress);

  console.log("3️⃣  Deploying Mock SOL...");
  const MockSOL = await hre.ethers.getContractFactory("MockSOL");
  const sol = await MockSOL.deploy();
  await sol.waitForDeployment();
  const solAddress = await sol.getAddress();
  console.log("✅ MockSOL deployed to:", solAddress);

  console.log("4️⃣  Deploying UniswapV2Factory...");
  console.log("   FeeToSetter:", feeToSetter);

  const UniswapV2Factory = await hre.ethers.getContractFactory("UniswapV2Factory");
  const factory = await UniswapV2Factory.deploy(feeToSetter);
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log("✅ UniswapV2Factory deployed to:", factoryAddress);

  // 保存部署信息到文件
  const deployment = {
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      MockUSDT: {
        address: usdtAddress,
        transactionHash: usdt.deploymentTransaction().hash
      },
      MockUSDC: {
        address: usdcAddress,
        transactionHash: usdc.deploymentTransaction().hash
      },
      MockSOL: {
        address: solAddress,
        transactionHash: sol.deploymentTransaction().hash
      },
      UniswapV2Factory: {
        address: factoryAddress,
        transactionHash: factory.deploymentTransaction().hash,
        args: {
          feeToSetter: feeToSetter
        }
      }
    }
  };

  // 保存到部署文件
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const deploymentFile = path.join(deploymentsDir, `${hre.network.name}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deployment, null, 2));
  console.log("\n📝 Deployment info saved to:", deploymentFile);

  // 生成合约地址文件（供其他代码读取）
  // Save to both root and deployments directory for persistence
  const addressesFileRoot = path.join(__dirname, "..", "addresses.json");
  const addressesFileDeployment = path.join(deploymentsDir, "addresses.json");
  const addressesContent = JSON.stringify({
    factory: factoryAddress,
    usdt: usdtAddress,
    usdc: usdcAddress,
    sol: solAddress,
    network: {
      name: hre.network.name,
      chainId: (await hre.ethers.provider.getNetwork()).chainId.toString()
    }
  }, null, 2);

  fs.writeFileSync(addressesFileRoot, addressesContent);
  console.log("📝 Contract addresses saved to:", addressesFileRoot);

  fs.writeFileSync(addressesFileDeployment, addressesContent);
  console.log("📝 Contract addresses also saved to:", addressesFileDeployment);

  console.log("\n✅ Deployment completed!\n");
  console.log("📋 Summary:");
  console.log("   - Network:", hre.network.name);
  console.log("   - MockUSDT:", usdtAddress);
  console.log("   - MockUSDC:", usdcAddress);
  console.log("   - MockSOL:", solAddress);
  console.log("   - UniswapV2Factory:", factoryAddress);
  console.log("   - FeeToSetter:", feeToSetter);
  console.log("   - Chain ID:", deployment.chainId);
  console.log();
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
