const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying NovaSprintLotteryFHE contract...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH\n");

  // Deploy the FHE lottery contract
  const NovaSprintLotteryFHE = await hre.ethers.getContractFactory("NovaSprintLotteryFHE");
  const lottery = await NovaSprintLotteryFHE.deploy();

  await lottery.waitForDeployment();
  const contractAddress = await lottery.getAddress();

  console.log("✅ NovaSprintLotteryFHE deployed to:", contractAddress);
  console.log();

  // Create test round with three different tier prices
  console.log("📝 Creating test round...");

  const goldPrice = hre.ethers.parseEther("0.005");   // 0.005 ETH
  const silverPrice = hre.ethers.parseEther("0.002"); // 0.002 ETH
  const bronzePrice = hre.ethers.parseEther("0.001"); // 0.001 ETH

  const lockDelay = 6 * 24 * 60 * 60; // 6 days
  const drawDelay = 6 * 60 * 60;       // 6 hours after lock

  const tx = await lottery.createRound(
    "FHE Privacy Lottery",
    [goldPrice, silverPrice, bronzePrice],
    lockDelay,
    drawDelay
  );

  await tx.wait();

  console.log("✅ Round created successfully!");
  console.log();

  // Get round info
  const roundInfo = await lottery.getRoundInfo(0);
  console.log("📊 Round Details:");
  console.log(`  Label: ${roundInfo[0]}`);
  console.log(`  Lock Time: ${new Date(Number(roundInfo[2]) * 1000).toISOString()}`);
  console.log(`  Draw Time: ${new Date(Number(roundInfo[3]) * 1000).toISOString()}`);
  console.log();
  console.log("  Tier Prices:");
  console.log(`    GOLD:   ${hre.ethers.formatEther(roundInfo[5][0])} ETH`);
  console.log(`    SILVER: ${hre.ethers.formatEther(roundInfo[5][1])} ETH`);
  console.log(`    BRONZE: ${hre.ethers.formatEther(roundInfo[5][2])} ETH`);
  console.log();

  // Print deployment summary
  console.log("━".repeat(60));
  console.log("📋 DEPLOYMENT SUMMARY");
  console.log("━".repeat(60));
  console.log(`Contract Address: ${contractAddress}`);
  console.log(`Network: ${hre.network.name}`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Round ID: 0`);
  console.log();
  console.log("🔐 FHE Features:");
  console.log("  ✓ Encrypted lucky numbers (euint32)");
  console.log("  ✓ 15 winning numbers per tier");
  console.log("  ✓ Independent prize pools");
  console.log("  ✓ Privacy-preserving winner verification");
  console.log();
  console.log("📝 Next Steps:");
  console.log(`  1. Update CONTRACT_ADDRESS in frontend/src/hooks/useNovaLotteryFHE.ts`);
  console.log(`  2. Replace route in App.tsx: import HomeFHE from './pages/HomeFHE'`);
  console.log(`  3. npm run dev in frontend/`);
  console.log("━".repeat(60));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
