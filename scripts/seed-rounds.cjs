const hre = require("hardhat");

async function main() {
  console.log("🎲 Seeding NovaSprintLottery with test data...\n");

  const contractAddress = "0x5029d74878B7a87AD8D719a01ba9C2207e800d45";
  const contract = await hre.ethers.getContractAt("NovaSprintLottery", contractAddress);

  const [owner] = await hre.ethers.getSigners();
  console.log("Using account:", owner.address);
  console.log("Contract:", contractAddress, "\n");

  // Get current timestamp
  const currentBlock = await hre.ethers.provider.getBlock('latest');
  const now = currentBlock.timestamp;

  // Create multiple rounds with different timings (within 7 day limit)
  const rounds = [
    {
      label: "Quick Win Round",
      ticketPrice: hre.ethers.parseEther("0.001"),
      lockDelay: 6 * 24 * 60 * 60, // 6 days
      drawDelay: 6 * 60 * 60, // 6 hours after lock
      usePendingRollover: false
    },
    {
      label: "Weekend Jackpot",
      ticketPrice: hre.ethers.parseEther("0.002"),
      lockDelay: 5 * 24 * 60 * 60, // 5 days
      drawDelay: 12 * 60 * 60, // 12 hours after lock
      usePendingRollover: false
    },
    {
      label: "Mega Prize",
      ticketPrice: hre.ethers.parseEther("0.005"),
      lockDelay: 7 * 24 * 60 * 60, // 7 days (max)
      drawDelay: 6 * 24 * 60 * 60, // 6 days after lock
      usePendingRollover: false
    }
  ];

  console.log("📝 Creating rounds...\n");

  for (let i = 0; i < rounds.length; i++) {
    const round = rounds[i];
    console.log(`Creating Round ${i}: ${round.label}`);
    console.log(`  Ticket Price: ${hre.ethers.formatEther(round.ticketPrice)} ETH`);
    console.log(`  Lock Delay: ${round.lockDelay / (24 * 60 * 60)} days`);
    console.log(`  Draw Delay: ${round.drawDelay / (24 * 60 * 60)} days after lock`);

    try {
      const tx = await contract.createRound(
        round.label,
        round.ticketPrice,
        round.lockDelay,
        round.drawDelay,
        round.usePendingRollover
      );
      await tx.wait();

      const lockTime = now + round.lockDelay;
      const drawTime = lockTime + round.drawDelay;

      console.log(`  ✅ Round ${i} created`);
      console.log(`  Lock Time: ${new Date(lockTime * 1000).toISOString()}`);
      console.log(`  Draw Time: ${new Date(drawTime * 1000).toISOString()}`);
      console.log();
    } catch (error) {
      console.log(`  ❌ Failed to create round ${i}:`, error.message);
      console.log();
    }
  }

  // Buy one ticket for each round to make it interesting
  console.log("🎫 Buying test tickets...\n");

  const testTickets = [
    { roundId: 1, tier: 0, name: "GOLD", price: rounds[0].ticketPrice },
    { roundId: 2, tier: 1, name: "SILVER", price: rounds[1].ticketPrice },
    { roundId: 3, tier: 2, name: "BRONZE", price: rounds[2].ticketPrice },
  ];

  for (let i = 0; i < testTickets.length; i++) {
    const ticket = testTickets[i];
    try {
      console.log(`Buying ${ticket.name} ticket for Round ${ticket.roundId}...`);
      const tx = await contract.buyTicket(ticket.roundId, ticket.tier, {
        value: ticket.price
      });
      await tx.wait();
      console.log(`  ✅ Ticket purchased (${ticket.name})`);
    } catch (error) {
      console.log(`  ❌ Failed to buy ticket:`, error.message);
    }
  }

  console.log("\n📊 Checking all rounds info...\n");
  for (let i = 1; i <= rounds.length; i++) {
    try {
      const roundInfo = await contract.getRoundInfo(i);
      console.log(`Round ${i} Details:`);
      console.log(`  Label: ${roundInfo[0]}`);
      console.log(`  Ticket Price: ${hre.ethers.formatEther(roundInfo[1])} ETH`);
      console.log(`  Prize Pool: ${hre.ethers.formatEther(roundInfo[7])} ETH`);
      console.log(`  Participants: GOLD=${roundInfo[9][0].toString()}, SILVER=${roundInfo[9][1].toString()}, BRONZE=${roundInfo[9][2].toString()}`);
      console.log(`  Total: ${Number(roundInfo[9][0]) + Number(roundInfo[9][1]) + Number(roundInfo[9][2])} tickets`);
      console.log();
    } catch (error) {
      console.log(`❌ Failed to fetch round ${i} info:`, error.message);
      console.log();
    }
  }

  console.log("✅ Seeding complete!");
  console.log("\n📋 Summary:");
  console.log(`  - Created ${rounds.length} rounds with lock times ranging from 5-7 days`);
  console.log(`  - Purchased ${testTickets.length} test tickets`);
  console.log(`  - Rounds will lock/draw at different times`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
