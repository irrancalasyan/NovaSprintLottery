const { ethers } = require('hardhat');

async function main() {
    const contractAddress = '0xF9483bb8D3e39CF5dCA79C87438e701caeB5B55D';
    const userAddress = '0xa7AF482745bf0896Be84b0Bc5Dec0F946c8717f9';
    
    const contract = await ethers.getContractAt('NovaSprintLotteryFHE', contractAddress);
    
    // Get current round ID
    const nextRoundId = await contract.nextRoundId();
    const currentRoundId = nextRoundId - 1n;
    console.log('Current Round ID:', currentRoundId.toString());
    
    // Check ticket info for this user
    const ticketInfo = await contract.getMyTicketInfo(currentRoundId);
    console.log('\nTicket Info for', userAddress);
    console.log('Has Ticket:', ticketInfo[0]);
    console.log('Tier:', ticketInfo[1]);
    console.log('Claimed:', ticketInfo[2]);
    
    // Get round info
    const roundInfo = await contract.getRoundInfo(currentRoundId);
    console.log('\nRound Info:');
    console.log('Label:', roundInfo[0]);
    console.log('State:', roundInfo[4]);
}

main().catch(console.error);
