const hre = require("hardhat");

async function main() {
  const signers = await hre.ethers.getSigners();

  console.log("\n📋 Available Accounts:\n");
  console.log("Index".padEnd(10), "Address".padEnd(45), "Balance (ETH)");
  console.log("─".repeat(80));

  for (let i = 0; i < signers.length; i++) {
    const address = await signers[i].getAddress();
    const balance = await hre.ethers.provider.getBalance(address);
    const balanceEth = hre.ethers.formatEther(balance);

    console.log(
      i.toString().padEnd(10),
      address.padEnd(45),
      balanceEth
    );
  }
  console.log();
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
