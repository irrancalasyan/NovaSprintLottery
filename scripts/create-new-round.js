const hre = require("hardhat");

async function main() {
    const contractAddress = "0xF9483bb8D3e39CF5dCA79C87438e701caeB5B55D";
    const contract = await hre.ethers.getContractAt("NovaSprintLotteryFHE", contractAddress);
    
    // Create new round with 1 hour lock time
    const ticketPrices = [
        hre.ethers.parseEther("0.01"),  // GOLD
        hre.ethers.parseEther("0.005"), // SILVER  
        hre.ethers.parseEther("0.001")  // BRONZE
    ];
    
    const lockDelay = 3600; // 1 hour
    const drawDelay = 600;  // 10 minutes after lock
    
    console.log("Creating new round...");
    const tx = await contract.createRound(
        "Test Round - FHE Lottery",
        ticketPrices,
        lockDelay,
        drawDelay
    );
    
    console.log("Transaction hash:", tx.hash);
    console.log("Waiting for confirmation...");
    
    const receipt = await tx.wait();
    console.log("✅ Round created successfully!");
    console.log("Gas used:", receipt.gasUsed.toString());
    
    // Get new round ID
    const nextRoundId = await contract.nextRoundId();
    console.log("New round ID:", (nextRoundId - 1n).toString());
}

main().catch(console.error);
