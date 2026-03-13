const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🧪 Testing Uniswap V2 - Create Pair...\n");

  // Load deployed addresses
  const addressesPath = path.join(__dirname, "..", "addresses.json");
  if (!fs.existsSync(addressesPath)) {
    console.error("❌ addresses.json not found. Please deploy contracts first.");
    return;
  }

  const addresses = JSON.parse(fs.readFileSync(addressesPath, "utf8"));
  console.log("📍 Using addresses:", addresses);

  const [signer] = await hre.ethers.getSigners();
  console.log("🔑 Signer address:", signer.address);

  // Get contracts
  const factory = await hre.ethers.getContractAt("UniswapV2Factory", addresses.factory);
  const usdt = await hre.ethers.getContractAt("MockUSDT", addresses.usdt);
  const sol = await hre.ethers.getContractAt("MockSOL", addresses.sol);

  console.log("\n1️⃣  Checking if pair exists...");
  const pairAddress = await factory.getPair(addresses.usdt, addresses.sol);

  if (pairAddress !== hre.ethers.ZeroAddress) {
    console.log("✅ Pair already exists:", pairAddress);
    console.log("📋 Pair address saved.");
    return;
  }

  console.log("2️⃣  Creating USDT/SOL pair...");
  const tx = await factory.createPair(addresses.usdt, addresses.sol);
  console.log("📝 Transaction hash:", tx.hash);

  console.log("⏳ Waiting for confirmation...");
  await tx.wait();

  const newPairAddress = await factory.getPair(addresses.usdt, addresses.sol);
  console.log("✅ Pair created successfully!");
  console.log("📍 Pair address:", newPairAddress);

  // Update addresses.json with pair address
  addresses.pairUSDT_SOL = newPairAddress;
  fs.writeFileSync(addressesPath, JSON.stringify(addresses, null, 2));
  console.log("📝 Pair address saved to addresses.json");

  // Get pair length
  const pairCount = await factory.allPairsLength();
  console.log(`\n📊 Total pairs in factory: ${pairCount.toString()}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
