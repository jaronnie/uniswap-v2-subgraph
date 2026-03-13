const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🔍 Querying Pair Reserves\n");

  // Load deployed addresses
  const addressesPath = path.join(__dirname, "..", "addresses.json");
  if (!fs.existsSync(addressesPath)) {
    console.error("❌ addresses.json not found. Please deploy contracts first.");
    return;
  }

  const addresses = JSON.parse(fs.readFileSync(addressesPath, "utf8"));

  if (!addresses.pairUSDT_SOL) {
    console.error("❌ Pair not found. Please create pair first.");
    return;
  }

  console.log("📍 Pair address:", addresses.pairUSDT_SOL);

  // Get pair contract
  const pair = await hre.ethers.getContractAt("UniswapV2Pair", addresses.pairUSDT_SOL);

  // Get token addresses
  const token0Address = await pair.token0();
  const token1Address = await pair.token1();

  // Get token symbols
  let token0Symbol, token1Symbol;
  try {
    const token0 = await hre.ethers.getContractAt("MockUSDT", token0Address);
    token0Symbol = await token0.symbol();
  } catch {
    const token0 = await hre.ethers.getContractAt("MockSOL", token0Address);
    token0Symbol = await token0.symbol();
  }

  try {
    const token1 = await hre.ethers.getContractAt("MockUSDT", token1Address);
    token1Symbol = await token1.symbol();
  } catch {
    const token1 = await hre.ethers.getContractAt("MockSOL", token1Address);
    token1Symbol = await token1.symbol();
  }

  // Get reserves
  const reserves = await pair.getReserves();
  const reserve0 = reserves[0];
  const reserve1 = reserves[1];

  // Get total supply of LP tokens
  const totalSupply = await pair.totalSupply();

  // Get your LP token balance
  const [signer] = await hre.ethers.getSigners();
  const lpBalance = await pair.balanceOf(signer.address);

  // Determine decimals based on token
  const token0Decimals = token0Symbol === "USDT" ? 6 : 18;
  const token1Decimals = token1Symbol === "USDT" ? 6 : 18;

  console.log("\n📊 Pair Reserves:");
  console.log(`   ${token0Symbol} (token0):`, hre.ethers.formatUnits(reserve0, token0Decimals));
  console.log(`   ${token1Symbol} (token1):`, hre.ethers.formatUnits(reserve1, token1Decimals));

  console.log("\n💧 LP Tokens:");
  console.log("   Total Supply:", hre.ethers.formatUnits(totalSupply, 18));
  console.log("   Your Balance:", hre.ethers.formatUnits(lpBalance, 18));
  console.log(`   Your Share: ${(lpBalance * 100n / totalSupply).toString()}%`);

  // Calculate ownership percentage of reserves
  const userReserve0 = reserve0 * lpBalance / totalSupply;
  const userReserve1 = reserve1 * lpBalance / totalSupply;

  console.log("\n💰 Your Share of Reserves:");
  console.log(`   ${token0Symbol}:`, hre.ethers.formatUnits(userReserve0, token0Decimals));
  console.log(`   ${token1Symbol}:`, hre.ethers.formatUnits(userReserve1, token1Decimals));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
