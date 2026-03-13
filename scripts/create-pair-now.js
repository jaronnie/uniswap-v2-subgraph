const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const addressesPath = path.join(__dirname, "..", "addresses.json");
  const addresses = JSON.parse(fs.readFileSync(addressesPath, "utf8"));

  const factory = await hre.ethers.getContractAt("UniswapV2Factory", addresses.factory);
  const [signer] = await hre.ethers.getSigners();

  console.log("Factory address:", addresses.factory);
  console.log("USDT address:", addresses.usdt);
  console.log("SOL address:", addresses.sol);

  const pairAddress = await factory.getPair(addresses.usdt, addresses.sol);
  if (pairAddress !== hre.ethers.ZeroAddress) {
    console.log("Pair already exists:", pairAddress);
    return;
  }

  console.log("Creating pair...");
  const tx = await factory.createPair(addresses.usdt, addresses.sol);
  await tx.wait();
  const newPairAddress = await factory.getPair(addresses.usdt, addresses.sol);
  console.log("Pair created:", newPairAddress);

  addresses.pairUSDT_SOL = newPairAddress;
  fs.writeFileSync(addressesPath, JSON.stringify(addresses, null, 2));
  console.log("Updated addresses.json");
}

main().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
