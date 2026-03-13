const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🧪 Testing Uniswap V2 - Add Liquidity...\n");

  // Load deployed addresses
  const addressesPath = path.join(__dirname, "..", "addresses.json");
  if (!fs.existsSync(addressesPath)) {
    console.error("❌ addresses.json not found. Please deploy contracts first.");
    return;
  }

  const addresses = JSON.parse(fs.readFileSync(addressesPath, "utf8"));
  console.log("📍 Using addresses:", addresses);

  if (!addresses.pairUSDT_SOL) {
    console.error("❌ Pair not found. Please create pair first.");
    return;
  }

  const [signer] = await hre.ethers.getSigners();
  console.log("🔑 Signer address:", signer.address);

  // Get contracts
  const pair = await hre.ethers.getContractAt("UniswapV2Pair", addresses.pairUSDT_SOL);
  const usdt = await hre.ethers.getContractAt("MockUSDT", addresses.usdt);
  const sol = await hre.ethers.getContractAt("MockSOL", addresses.sol);

  const usdtAmount = hre.ethers.parseUnits("10000", 6); // 10,000 USDT (6 decimals)
  const solAmount = hre.ethers.parseUnits("1000", 18); // 1,000 SOL (18 decimals)

  console.log("\n1️⃣  Approving USDT...");
  const tx1 = await usdt.approve(addresses.pairUSDT_SOL, usdtAmount);
  console.log("📝 Approval tx:", tx1.hash);
  await tx1.wait();
  console.log("✅ USDT approved");

  console.log("2️⃣  Approving SOL...");
  const tx2 = await sol.approve(addresses.pairUSDT_SOL, solAmount);
  console.log("📝 Approval tx:", tx2.hash);
  await tx2.wait();
  console.log("✅ SOL approved");

  console.log("3️⃣  Adding liquidity...");
  const tx3 = await pair.mint(signer.address);
  console.log("📝 Mint tx:", tx3.hash);

  console.log("⏳ Waiting for confirmation...");
  await tx3.wait();
  console.log("✅ Liquidity added successfully!");

  // Get pair info
  const reserves = await pair.getReserves();
  const totalSupply = await pair.totalSupply();

  console.log("\n📊 Pair Info:");
  console.log("   Reserve0 (USDT):", hre.ethers.formatUnits(reserves[0], 6));
  console.log("   Reserve1 (SOL):", hre.ethers.formatUnits(reserves[1], 18));
  console.log("   Total Supply:", hre.ethers.formatUnits(totalSupply, 18));

  // Get LP token balance
  const lpBalance = await pair.balanceOf(signer.address);
  console.log("   Your LP tokens:", hre.ethers.formatUnits(lpBalance, 18));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
