const hre = require("hardhat");

async function main() {
    const contractAddress = "0xF9483bb8D3e39CF5dCA79C87438e701caeB5B55D";
    const userAddress = "0xa7AF482745bf0896Be84b0Bc5Dec0F946c8717f9";

    const contract = await hre.ethers.getContractAt("NovaSprintLotteryFHE", contractAddress);

    // Get next round ID
    const nextRoundId = await contract.nextRoundId();
    console.log("Next Round ID:", nextRoundId.toString());
    console.log("Current Round ID should be:", (nextRoundId - 1n).toString());

    // Check Round 1
    console.log("\n=== Checking Round 1 ===");
    try {
        const roundInfo1 = await contract.getRoundInfo(1);
        console.log("Round 1 label:", roundInfo1[0]);
        console.log("Round 1 state:", roundInfo1[4]);
        console.log("Round 1 startTime:", roundInfo1[1].toString());
        console.log("Round 1 lockTime:", roundInfo1[2].toString());
        console.log("Round 1 drawTime:", roundInfo1[3].toString());
        console.log("Round 1 participant counts:", roundInfo1[7].map(n => n.toString()));
    } catch (e) {
        console.log("Round 1 error:", e.message);
    }

    // Check from contract owner perspective
    console.log("\n=== Checking Participants List ===");
    try {
        const participants1 = await contract.getParticipants(1);
        console.log("Round 1 total participants:", participants1.length);
        console.log("Participants:", participants1);

        // Check if user is in participants list
        const isParticipant = participants1.some(addr =>
            addr.toLowerCase() === userAddress.toLowerCase()
        );
        console.log("User is in participants list:", isParticipant);
    } catch (e) {
        console.log("Error getting participants:", e.message);
    }
}

main().catch(console.error);
