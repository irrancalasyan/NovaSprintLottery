const hre = require("hardhat");

async function main() {
  console.log("Deploying NovaSprintLottery contract to Sepolia...");

  const NovaSprintLottery = await hre.ethers.getContractFactory("NovaSprintLottery");
  const contract = await NovaSprintLottery.deploy();

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("✅ NovaSprintLottery deployed to:", address);
  console.log("\n📋 Update frontend/src/constants/contracts.ts with this address:");
  console.log(`export const NOVA_SPRINT_LOTTERY_ADDRESS = "${address}" as \`0x\${string}\`;`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
