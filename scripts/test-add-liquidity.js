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

  // Check current balances
  const usdtBalance = await usdt.balanceOf(signer.address);
  const solBalance = await sol.balanceOf(signer.address);
  console.log("\n💰 Your balances:");
  console.log("   USDT:", hre.ethers.formatUnits(usdtBalance, 6));
  console.log("   SOL:", hre.ethers.formatUnits(solBalance, 18));

  // Check current reserves in pair
  const currentReserves = await pair.getReserves();
  console.log("\n📊 Current pair reserves:");
  console.log("   Reserve0:", currentReserves[0].toString());
  console.log("   Reserve1:", currentReserves[1].toString());

  // Get token0 and token1 from the pair (Uniswap V2 sorts tokens by address)
  const token0Address = await pair.token0();
  const token1Address = await pair.token1();
  console.log("\n📊 Pair tokens:");
  console.log("   token0:", token0Address);
  console.log("   token1:", token1Address);

  // Determine which token is which
  const isUsdtToken0 = token0Address.toLowerCase() === addresses.usdt.toLowerCase();
  const token0Contract = isUsdtToken0 ? usdt : sol;
  const token1Contract = isUsdtToken0 ? sol : usdt;
  const token0Decimals = isUsdtToken0 ? 6 : 18;
  const token1Decimals = isUsdtToken0 ? 18 : 6;

  const token0Amount = hre.ethers.parseUnits(isUsdtToken0 ? "10000" : "1000", token0Decimals);
  const token1Amount = hre.ethers.parseUnits(isUsdtToken0 ? "1000" : "10000", token1Decimals);

  console.log("\n1️⃣  Transferring token0 to pair...");
  console.log(`   Amount: ${isUsdtToken0 ? "10,000 USDT" : "1,000 SOL"}`);
  const tx1 = await token0Contract.transfer(addresses.pairUSDT_SOL, token0Amount);
  console.log("📝 Transfer tx:", tx1.hash);
  await tx1.wait();
  console.log("✅ Token0 transferred");

  console.log("\n2️⃣  Transferring token1 to pair...");
  console.log(`   Amount: ${isUsdtToken0 ? "1,000 SOL" : "10,000 USDT"}`);
  const tx2 = await token1Contract.transfer(addresses.pairUSDT_SOL, token1Amount);
  console.log("📝 Transfer tx:", tx2.hash);
  await tx2.wait();
  console.log("✅ Token1 transferred");

  console.log("\n3️⃣  Minting LP tokens...");
  const tx3 = await pair.mint(signer.address);
  console.log("📝 Mint tx:", tx3.hash);

  console.log("⏳ Waiting for confirmation...");
  await tx3.wait();
  console.log("✅ Liquidity added successfully!");

  // Get pair info
  const reserves = await pair.getReserves();
  const totalSupply = await pair.totalSupply();

  console.log("\n📊 Pair Info:");
  console.log(`   Reserve0 (${isUsdtToken0 ? "USDT" : "SOL"}):`, hre.ethers.formatUnits(reserves[0], isUsdtToken0 ? 6 : 18));
  console.log(`   Reserve1 (${isUsdtToken0 ? "SOL" : "USDT"}):`, hre.ethers.formatUnits(reserves[1], isUsdtToken0 ? 18 : 6));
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
