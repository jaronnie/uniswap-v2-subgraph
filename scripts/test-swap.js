const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🧪 Testing Uniswap V2 - Swap...\n");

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

  const swapAmount = hre.ethers.parseUnits("100", 6); // 100 USDT

  console.log("\n1️⃣  Approving USDT for swap...");
  const tx1 = await usdt.approve(addresses.pairUSDT_SOL, swapAmount);
  console.log("📝 Approval tx:", tx1.hash);
  await tx1.wait();
  console.log("✅ USDT approved");

  console.log("2️⃣  Getting token addresses...");
  const token0Address = await pair.token0();
  const token1Address = await pair.token1();
  console.log("   Token0:", token0Address);
  console.log("   Token1:", token1Address);

  // Determine which token is which
  const isToken0USDT = token0Address.toLowerCase() === addresses.usdt.toLowerCase();

  console.log("3️⃣  Executing swap: 100 USDT → SOL...");
  let tx2;
  if (isToken0USDT) {
    // USDT is token0, we want to swap token0 for token1
    // amount0Out = 0, amount1Out = >0, to = signer
    // For swapping token0 to token1: amount0In > 0, amount1In = 0
    // So we call swap with (0, amountOut, to, data)
    // But we need to transfer tokens first
    await usdt.transfer(addresses.pairUSDT_SOL, swapAmount);
    const reserves = await pair.getReserves();
    const amount0Out = 0n;
    const amount1Out = calculateAmountOut(swapAmount, reserves[0], reserves[1]);
    tx2 = await pair.swap(amount0Out, amount1Out, signer.address, "0x");
  } else {
    // USDT is token1, we want to swap token1 for token0
    await usdt.transfer(addresses.pairUSDT_SOL, swapAmount);
    const reserves = await pair.getReserves();
    const amount0Out = calculateAmountOut(swapAmount, reserves[1], reserves[0]);
    const amount1Out = 0n;
    tx2 = await pair.swap(amount0Out, amount1Out, signer.address, "0x");
  }

  console.log("📝 Swap tx:", tx2.hash);

  console.log("⏳ Waiting for confirmation...");
  await tx2.wait();
  console.log("✅ Swap executed successfully!");

  // Get new reserves
  const newReserves = await pair.getReserves();
  console.log("\n📊 New Reserves:");
  console.log("   Reserve0 (USDT):", hre.ethers.formatUnits(newReserves[0], 6));
  console.log("   Reserve1 (SOL):", hre.ethers.formatUnits(newReserves[1], 18));

  // Get user balances
  const usdtBalance = await usdt.balanceOf(signer.address);
  const solBalance = await sol.balanceOf(signer.address);
  console.log("\n💰 Your Balances:");
  console.log("   USDT:", hre.ethers.formatUnits(usdtBalance, 6));
  console.log("   SOL:", hre.ethers.formatUnits(solBalance, 18));
}

// Simple amount out calculation (without fees for simplicity)
function calculateAmountOut(amountIn, reserveIn, reserveOut) {
  if (reserveIn === 0n || reserveOut === 0n) return 0n;
  const amountInWithFee = amountIn * 997n;
  const numerator = amountInWithFee * reserveOut;
  const denominator = reserveIn * 1000n + amountInWithFee;
  return numerator / denominator;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
