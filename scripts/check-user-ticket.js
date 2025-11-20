const hre = require("hardhat");

async function main() {
    const contractAddress = "0xF9483bb8D3e39CF5dCA79C87438e701caeB5B55D";
    const userAddress = "0xa7AF482745bf0896Be84b0Bc5Dec0F946c8717f9";
    
    const contract = await hre.ethers.getContractAt("NovaSprintLotteryFHE", contractAddress);
    
    // Get next round ID
    const nextRoundId = await contract.nextRoundId();
    console.log("Next Round ID:", nextRoundId.toString());
    console.log("Current Round ID should be:", (nextRoundId - 1n).toString());
    
    // Check round 0
    console.log("\n=== Checking Round 0 ===");
    try {
        const roundInfo0 = await contract.getRoundInfo(0);
        console.log("Round 0 label:", roundInfo0[0]);
        console.log("Round 0 state:", roundInfo0[4]);
    } catch (e) {
        console.log("Round 0 error:", e.message);
    }
    
    // Impersonate user and check their ticket
    console.log("\n=== Checking User Tickets for", userAddress, "===");
    const impersonated = await hre.ethers.getImpersonatedSigner(userAddress);
    const contractAsUser = contract.connect(impersonated);
    
    // Check round 0
    try {
        const ticket0 = await contractAsUser.getMyTicketInfo(0);
        console.log("Round 0 - exists:", ticket0[0], "tier:", ticket0[1], "claimed:", ticket0[2]);
    } catch (e) {
        console.log("Round 0 ticket error:", e.message);
    }
}

main().catch(console.error);
