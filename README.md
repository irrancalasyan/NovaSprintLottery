# Nova Sprint Lottery 🎲

> A privacy-preserving decentralized lottery system powered by Zama's Fully Homomorphic Encryption (FHE) technology on Ethereum Sepolia testnet.

[![Live Demo](https://img.shields.io/badge/Live-Demo-blue)](https://novasprintlottery-biao8u0sg-songsus-projects.vercel.app)
[![Contract](https://img.shields.io/badge/Contract-Sepolia-green)](https://sepolia.etherscan.io/address/0x83255358f92672c4D246E6eCb772713e3B6E4b11)
[![License](https://img.shields.io/badge/License-MIT-yellow)]()

## 🎯 Overview

Nova Sprint Lottery is an innovative blockchain-based lottery platform that combines **Fully Homomorphic Encryption (FHE)** with smart contracts to create a truly fair, transparent, and privacy-preserving gaming experience. Unlike traditional lotteries where numbers are publicly visible, Nova Sprint Lottery encrypts each player's lucky number on-chain, ensuring complete privacy until the draw reveals the winners.

### Key Features

- 🔐 **Privacy-First Design**: Your lucky numbers remain encrypted using FHE technology
- 🎰 **Three-Tier Prize System**: Gold, Silver, and Bronze tiers with different ticket prices and prize pools
- 🏆 **15 Winners Per Tier**: Each tier randomly selects 15 winning numbers from all encrypted entries
- 💎 **Independent Prize Pools**: Each tier maintains its own prize pool funded by ticket sales
- ⚡ **Automatic Round Progression**: Rounds automatically transition through Active → Locked → Settled states
- 🔄 **Fair Random Number Generation**: Uses Zama's FHE-based randomness for provably fair draws
- 📱 **Real-time Transaction Notifications**: Track your ticket purchases and prize claims with live updates

---

## 📖 How to Play

### Step 1: Connect Your Wallet

Visit the [live demo](https://novasprintlottery-biao8u0sg-songsus-projects.vercel.app) and connect your Ethereum wallet. Make sure you're on the **Sepolia testnet** and have some test ETH.

### Step 2: Choose Your Tier

Select from three available tiers:

| Tier | Ticket Price | Prize Pool Share | Winners |
|------|-------------|------------------|---------|
| 🥇 **GOLD** | 0.005 ETH | Higher risk, higher reward | 15 |
| 🥈 **SILVER** | 0.002 ETH | Balanced risk/reward | 15 |
| 🥉 **BRONZE** | 0.001 ETH | Lower risk, steady returns | 15 |

### Step 3: Purchase Your Ticket

1. Click on your chosen tier (Gold, Silver, or Bronze)
2. Click "Purchase Ticket"
3. The system will:
   - Generate a random lucky number for you (e.g., #490404)
   - Encrypt it using FHE technology
   - Submit it to the blockchain
4. Approve the transaction in your wallet
5. Wait for confirmation and receive your encrypted ticket

### Step 4: Wait for the Draw

Each round follows this lifecycle:

```
┌─────────┐     Lock Time     ┌────────┐     Draw Time     ┌─────────┐
│ Active  │ ─────────────────>│ Locked │ ────────────────>│ Settled │
│ Buy     │  (No more tickets)│ Wait   │  (15 winners)    │ Claim   │
└─────────┘                   └────────┘                  └─────────┘
```

- **Active Phase**: Purchase tickets for your preferred tier
- **Locked Phase**: No more ticket sales, waiting for draw time
- **Settled Phase**: 15 winning numbers are revealed per tier

### Step 5: Check Results & Claim Prize

1. Navigate to "My Tickets" page
2. Check if your encrypted number matches a winning number
3. If you won:
   - Click "Claim Prize"
   - Receive your share of the prize pool (Prize Pool / 15)
4. Each tier's prize pool is split equally among 15 winners

---

## 🔬 Technical Architecture

### Technology Stack

#### Smart Contracts
- **Solidity**: Smart contract development
- **Zama fhEVM**: Fully Homomorphic Encryption for private number storage
- **Hardhat**: Development environment and testing framework
- **OpenZeppelin**: Secure contract libraries

#### Frontend
- **React 19**: Modern UI framework
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool
- **Wagmi v2**: React hooks for Web3
- **fhevmjs**: FHE encryption SDK for client-side encryption
- **Ant Design 5.0**: Enterprise-level UI components
- **TailwindCSS**: Utility-first CSS framework
- **Framer Motion**: Smooth animations

#### Deployment
- **Vercel**: Frontend hosting with automatic deployments
- **Ethereum Sepolia**: Testnet for contract deployment

---

## 🔐 Fully Homomorphic Encryption (FHE) Deep Dive

### What is FHE?

Fully Homomorphic Encryption is a revolutionary cryptographic technique that allows computations to be performed on **encrypted data without decrypting it**. In traditional encryption, you must decrypt data before processing it, which exposes sensitive information. FHE eliminates this vulnerability.

### Why FHE for Lotteries?

Traditional blockchain lotteries face a critical problem:

❌ **Problem**: All data on blockchain is public
❌ **Traditional Approach**: Use commit-reveal schemes (complex, vulnerable to timing attacks)
❌ **Result**: Players can see others' numbers, potential manipulation

✅ **Nova Sprint Solution**: FHE encrypts lucky numbers on-chain
✅ **Privacy**: Your number stays encrypted until the draw
✅ **Security**: Nobody, not even the contract, can see numbers before reveal
✅ **Fairness**: All 15 winners are selected from encrypted pool simultaneously

### FHE Workflow in Nova Sprint

```
┌─────────────┐      1. Generate      ┌──────────────┐
│   Player    │ ──────────────────────>│ Lucky Number │
│  (Client)   │      Random Number     │   (490404)   │
└─────────────┘                        └──────────────┘
       │                                       │
       │ 2. Encrypt                            │
       │    with FHE                           │
       ▼                                       ▼
┌──────────────────────────────────────────────────────┐
│           FHE Encryption (Client-Side)                │
│  Input: 490404                                        │
│  Output: Encrypted Handle + Proof                    │
│  - Handle: euint32 encrypted value                   │
│  - Proof: Zero-knowledge proof of correct encryption │
└──────────────────────────────────────────────────────┘
       │
       │ 3. Submit to Blockchain
       ▼
┌──────────────────────────────────────────────────────┐
│        Smart Contract (NovaSprintLotteryFHE)         │
│  - Stores encrypted lucky number on-chain            │
│  - Nobody can decrypt until draw time                │
│  - Maintains encrypted ticket registry               │
└──────────────────────────────────────────────────────┘
       │
       │ 4. Draw Time (Automatic)
       ▼
┌──────────────────────────────────────────────────────┐
│              FHE-Based Random Selection               │
│  - Generate 15 random encrypted numbers               │
│  - Compare with all encrypted tickets                 │
│  - Reveal only winning numbers                        │
│  - Maintain privacy for non-winners                   │
└──────────────────────────────────────────────────────┘
       │
       │ 5. Winners Revealed
       ▼
┌─────────────┐                        ┌──────────────┐
│   Winners   │ <───────────────────── │ Decrypted    │
│ Claim Prize │      15 Numbers        │ Winning Nos. │
└─────────────┘       Revealed         └──────────────┘
```

### FHE Implementation Details

#### Client-Side Encryption (fhevmjs)

```typescript
// 1. Generate random lucky number (1 to 999,999)
const luckyNumber = Math.floor(Math.random() * 999999) + 1;

// 2. Initialize FHE instance with contract public key
const fheInstance = await createInstance({
  chainId: 11155111, // Sepolia
  networkUrl: "https://ethereum-sepolia-rpc.publicnode.com",
  gatewayUrl: "https://gateway.sepolia.zama.ai"
});

// 3. Encrypt the lucky number
const encryptedNumber = await fheInstance.encrypt32(luckyNumber);

// 4. Generate zero-knowledge proof
const proof = encryptedNumber.proof;

// 5. Submit to contract
await contract.buyTicket(roundId, tier, encryptedNumber.handle, proof);
```

#### Smart Contract Storage (Solidity + TFHE)

```solidity
// Import Zama's FHE library
import "fhevm/lib/TFHE.sol";

// Encrypted lucky number storage
mapping(uint256 => mapping(address => euint32)) private encryptedLuckyNumbers;

// Store encrypted number on-chain
function buyTicket(
    uint256 roundId,
    uint8 tier,
    bytes calldata encryptedNumber,
    bytes calldata proof
) external payable {
    // Verify and store encrypted number
    euint32 encrypted = TFHE.asEuint32(encryptedNumber);
    encryptedLuckyNumbers[roundId][msg.sender] = encrypted;

    // FHE operations on encrypted data
    // Nobody can see the actual number!
}
```

#### On-Chain Random Number Generation

```solidity
// Generate 15 random winning numbers using FHE
function generateWinningNumbers(uint256 roundId, uint8 tier)
    internal
    returns (euint32[15] memory)
{
    euint32[15] memory winners;

    for (uint i = 0; i < 15; i++) {
        // Use FHE random number generation
        euint32 randomSeed = TFHE.randEuint32();

        // Modulo to get number in range [1, 999999]
        winners[i] = TFHE.rem(randomSeed, 999999);
        winners[i] = TFHE.add(winners[i], 1);
    }

    return winners;
}
```

#### Winner Verification (Privacy-Preserving)

```solidity
// Check if player's encrypted number matches any winning number
function claimPrize(uint256 roundId) external {
    euint32 playerNumber = encryptedLuckyNumbers[roundId][msg.sender];

    // Compare encrypted numbers using FHE operations
    ebool isWinner = TFHE.eq(playerNumber, winningNumbers[0]);
    for (uint i = 1; i < 15; i++) {
        ebool match = TFHE.eq(playerNumber, winningNumbers[i]);
        isWinner = TFHE.or(isWinner, match);
    }

    // Decrypt the boolean result
    bool won = TFHE.decrypt(isWinner);
    require(won, "Not a winner");

    // Transfer prize
    // ...
}
```

---

## 📊 Game Mechanics

### Prize Pool Distribution

Each tier operates independently with its own prize pool:

```
Prize Pool = Total Ticket Sales for that Tier
Prize Per Winner = Prize Pool / 15

Example (Bronze Tier):
- 100 players buy Bronze tickets at 0.001 ETH each
- Prize Pool = 100 × 0.001 = 0.1 ETH
- 15 winners are selected
- Each winner receives = 0.1 / 15 = 0.00666 ETH
```

### Round Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Active: createRound()
    Active --> Locked: lockTime reached
    Locked --> Settled: drawTime reached + settleRound()
    Settled --> [*]: All prizes claimed
    Active --> Cancelled: cancelRound() (admin only)
    Locked --> Cancelled: cancelRound() (admin only)
```

#### Phase Details

1. **Active Phase**
   - Duration: From round creation until `lockTime`
   - Players can purchase tickets
   - Lucky numbers are encrypted and stored
   - Prize pools accumulate with each ticket sale

2. **Locked Phase**
   - Duration: From `lockTime` to `drawTime`
   - No more ticket purchases allowed
   - All participants wait for the draw
   - Prize pools are finalized

3. **Settled Phase**
   - Triggered: After `drawTime` when anyone calls `settleRound()`
   - 15 winning numbers are randomly selected per tier
   - Winners can claim their share of the prize pool
   - Non-winners can view the results

4. **Cancelled Phase** (Rare)
   - Only possible in Active/Locked phases
   - Admin can cancel if needed
   - All participants receive full refunds
   - Prize pools roll over to next round

### Fairness Guarantees

✅ **Cryptographic Randomness**: Uses Zama's FHE-based random number generation
✅ **Transparent Process**: All transactions are on-chain and verifiable
✅ **No Operator Advantage**: Contract owner cannot see or manipulate numbers
✅ **Instant Settlement**: Winners determined in single transaction
✅ **Automatic Payouts**: Prize claims are programmatic and immediate

---

## 🛠️ Development

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MetaMask or compatible Web3 wallet
- Sepolia testnet ETH ([Get from faucet](https://sepoliafaucet.com/))

### Smart Contract Setup

```bash
# Install dependencies
npm install

# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Deploy to Sepolia
SEPOLIA_RPC_URL="https://ethereum-sepolia-rpc.publicnode.com" \
PRIVATE_KEY="your_private_key" \
STAKE_TOKEN="0x7ABDC2FF0966359e327Ef8f749fBB659eE2ba59C" \
npx hardhat run scripts/deploy-fhe.cjs --network sepolia
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Deploy to Vercel
vercel --prod
```

### Environment Variables

Create a `.env` file in the root directory:

```env
# Blockchain
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
PRIVATE_KEY=your_private_key_here

# Contract Addresses
STAKE_TOKEN=0x7ABDC2FF0966359e327Ef8f749fBB659eE2ba59C
NOVA_LOTTERY_FHE=0x83255358f92672c4D246E6eCb772713e3B6E4b11

# Frontend (frontend/.env.local)
VITE_CONTRACT_ADDRESS=0x83255358f92672c4D246E6eCb772713e3B6E4b11
VITE_CHAIN_ID=11155111
```

---

## 📁 Project Structure

```
NovaSprintLottery/
├── contracts/
│   ├── NovaSprintLotteryFHE.sol    # Main lottery contract with FHE
│   └── interfaces/
│       └── IERC20.sol               # ERC20 token interface
├── scripts/
│   ├── deploy-fhe.cjs               # Deployment script
│   └── seed-rounds.cjs              # Create test rounds
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.tsx           # Page layout wrapper
│   │   │   ├── TxNotifications.tsx  # Transaction notifications
│   │   │   └── ui/
│   │   │       └── NeonButton.tsx   # Styled button component
│   │   ├── hooks/
│   │   │   ├── useNovaLotteryFHE.ts        # Main contract hook
│   │   │   └── useTransactionNotifications.ts  # Notification system
│   │   ├── pages/
│   │   │   ├── Home.tsx             # Ticket purchase page
│   │   │   ├── MyTickets.tsx        # User tickets & claims
│   │   │   └── Docs.tsx             # Documentation
│   │   ├── utils/
│   │   │   └── fhe.ts               # FHE encryption utilities
│   │   ├── abi/
│   │   │   └── NovaSprintLotteryFHE.ts  # Contract ABI
│   │   └── config/
│   │       └── wagmi.ts             # Web3 configuration
│   ├── public/
│   └── package.json
├── hardhat.config.cjs
├── package.json
└── README.md
```

---

## 🔗 Smart Contract Functions

### User Functions

#### `buyTicket(uint256 roundId, uint8 tier, bytes encryptedNumber, bytes proof)`
Purchase a lottery ticket with an encrypted lucky number.

**Parameters:**
- `roundId`: The current active round ID
- `tier`: Tier selection (0=Gold, 1=Silver, 2=Bronze)
- `encryptedNumber`: FHE-encrypted lucky number (euint32)
- `proof`: Zero-knowledge proof of correct encryption

**Requirements:**
- Round must be in Active state
- Correct ticket price must be sent
- Each address can only buy one ticket per round

#### `claimPrize(uint256 roundId)`
Claim your prize if your number matches a winning number.

**Parameters:**
- `roundId`: The settled round ID

**Requirements:**
- Round must be in Settled state
- Your encrypted number must match one of the 15 winning numbers
- Prize can only be claimed once per round

#### `claimRefund(uint256 roundId)`
Get a refund if the round was cancelled.

**Parameters:**
- `roundId`: The cancelled round ID

**Requirements:**
- Round must be in Cancelled state
- You must have purchased a ticket

### View Functions

#### `getRoundInfo(uint256 roundId)`
Get comprehensive round information.

**Returns:**
```solidity
struct RoundInfo {
    string label;                    // Round name
    uint256 startTime;               // Round creation timestamp
    uint256 lockTime;                // Ticket sales end time
    uint256 drawTime;                // Draw execution time
    RoundState state;                // Active/Locked/Settled/Cancelled
    uint256[3] ticketPrices;        // [Gold, Silver, Bronze] prices
    uint256[3] prizePools;          // Current prize pools per tier
    uint256[3] participantCounts;   // Number of participants per tier
    bool[3] numbersRevealed;        // Whether winning numbers are revealed
}
```

#### `getMyTicketInfo(uint256 roundId)`
Get your ticket information for a specific round.

**Returns:**
```solidity
(
    bool hasTicket,      // Whether you have a ticket
    uint8 tier,          // Your chosen tier
    bool claimed         // Whether you claimed prize/refund
)
```

#### `getWinningNumbers(uint256 roundId, uint8 tier)`
Get the 15 winning numbers for a specific tier (only available after settlement).

**Returns:**
- `uint32[15]`: Array of 15 winning lucky numbers

---

## 🔒 Security Considerations

### FHE Security Guarantees

✅ **Quantum-Resistant**: FHE schemes are designed to resist quantum computing attacks
✅ **Post-Quantum Cryptography**: Future-proof encryption
✅ **Zero-Knowledge Proofs**: Client-side encryption verified without exposing data
✅ **No Trusted Setup**: No need for trusted third parties

### Smart Contract Security

✅ **ReentrancyGuard**: Prevents reentrancy attacks on prize claims
✅ **Ownable**: Admin functions protected
✅ **Input Validation**: All user inputs are validated
✅ **State Machine**: Strict state transitions prevent invalid operations
✅ **Overflow Protection**: Solidity 0.8+ built-in overflow checks

### Audit Status

⚠️ **Note**: This is a demonstration project deployed on Sepolia testnet. It has not undergone a professional security audit. **DO NOT use on mainnet with real funds without proper auditing.**

---

## 📈 Future Enhancements

### Roadmap

- [ ] **Multi-Chain Support**: Deploy on multiple EVM chains
- [ ] **NFT Tickets**: Convert tickets to NFTs for tradability
- [ ] **Jackpot Mechanism**: Cumulative jackpot for rare combinations
- [ ] **Subscription Model**: Recurring automatic ticket purchases
- [ ] **DAO Governance**: Community-driven parameter adjustments
- [ ] **Mobile App**: Native iOS/Android applications
- [ ] **Analytics Dashboard**: Historical data and statistics

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Zama**: For the groundbreaking FHE technology (fhEVM)
- **Ethereum Foundation**: For the robust blockchain infrastructure
- **OpenZeppelin**: For secure smart contract libraries
- **Vercel**: For seamless frontend deployment

---

## 📞 Support & Contact

- **Live Demo**: https://novasprintlottery-biao8u0sg-songsus-projects.vercel.app
- **Contract**: [0x83255358f92672c4D246E6eCb772713e3B6E4b11](https://sepolia.etherscan.io/address/0x83255358f92672c4D246E6eCb772713e3B6E4b11)
- **Documentation**: [Zama fhEVM Docs](https://docs.zama.ai/fhevm)

---

## ⚡ Quick Start

**Want to try it now?**

1. Get Sepolia ETH from [faucet](https://sepoliafaucet.com/)
2. Visit [Nova Sprint Lottery](https://novasprintlottery-biao8u0sg-songsus-projects.vercel.app)
3. Connect your wallet
4. Choose a tier (Bronze is cheapest at 0.001 ETH)
5. Purchase a ticket and watch your encrypted lucky number get generated
6. Wait for the draw and claim your prize if you win!

**Good luck! 🍀**
