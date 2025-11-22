// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title Nova Sprint Lottery (V2)
 * @notice 无加密权重的极速多档彩票。每轮包含报名、锁定、开奖三个阶段，
 *         可配置奖池滚存 / 动态赔率，当期无人中奖时奖池自动累积到下一轮。
 */
contract NovaSprintLottery {
    uint8 public constant GOLD = 0;
    uint8 public constant SILVER = 1;
    uint8 public constant BRONZE = 2;
    uint8 public constant PUSH_TIER = 3;
    uint8 public constant TIER_COUNT = 3;

    enum RoundState {
        Scheduled,
        Active,
        Locked,
        Settled,
        Cancelled
    }

    struct Entry {
        bool exists;
        uint8 tier;
        bool claimed;
    }

    struct Round {
        bool exists;
        string label;
        uint256 ticketPrice;
        uint64 startTime;
        uint64 lockTime;
        uint64 drawTime;
        RoundState state;
        uint8 winningTier;
        uint256 prizePool;
        uint256 rolloverShare;
        uint256[TIER_COUNT] entrants;
        address[] participantList;
        mapping(address => Entry) entryByUser;
    }

    address public owner;
    uint256 public nextRoundId;
    uint256 public pendingRollover;
    mapping(uint256 => Round) private rounds;

    uint64 public constant MIN_LOCK_DELAY = 5 minutes;
    uint64 public constant MAX_LOCK_DELAY = 7 days;
    uint64 public constant MIN_DRAW_DELAY = 5 minutes;
    uint64 public constant MAX_DRAW_DELAY = 7 days;

    event RoundCreated(
        uint256 indexed roundId,
        string label,
        uint64 lockTime,
        uint64 drawTime,
        uint256 ticketPrice,
        uint256 rolloverInjected
    );
    event RoundLocked(uint256 indexed roundId);
    event RoundSettled(uint256 indexed roundId, uint8 winningTier);
    event RoundCancelled(uint256 indexed roundId);
    event TicketPurchased(uint256 indexed roundId, address indexed player, uint8 tier);
    event PrizeClaimed(uint256 indexed roundId, address indexed player, uint256 amount);
    event RefundClaimed(uint256 indexed roundId, address indexed player, uint256 amount);

    error NotOwner();
    error RoundMissing();
    error RoundNotActive();
    error RoundNotSettled();
    error InvalidTier();
    error AlreadyParticipating();
    error AlreadyClaimed();
    error InvalidPrice();
    error InvalidTiming();

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    function createRound(
        string calldata label,
        uint256 ticketPrice,
        uint64 lockDelay,
        uint64 drawDelay,
        bool usePendingRollover
    ) external onlyOwner returns (uint256 roundId) {
        if (ticketPrice == 0) revert InvalidPrice();
        if (lockDelay < MIN_LOCK_DELAY || lockDelay > MAX_LOCK_DELAY) revert InvalidTiming();
        if (drawDelay < MIN_DRAW_DELAY || drawDelay > MAX_DRAW_DELAY) revert InvalidTiming();

        roundId = nextRoundId++;
        Round storage round = rounds[roundId];
        round.exists = true;
        round.label = label;
        round.ticketPrice = ticketPrice;
        round.startTime = uint64(block.timestamp);
        round.lockTime = uint64(block.timestamp + lockDelay);
        round.drawTime = uint64(round.lockTime + drawDelay);
        round.state = RoundState.Active;
        round.winningTier = PUSH_TIER;

        if (usePendingRollover && pendingRollover > 0) {
            round.prizePool = pendingRollover;
            round.rolloverShare = pendingRollover;
            pendingRollover = 0;
        }

        emit RoundCreated(roundId, label, round.lockTime, round.drawTime, ticketPrice, round.rolloverShare);
    }

    function buyTicket(uint256 roundId, uint8 tier) external payable {
        Round storage round = rounds[roundId];
        if (!round.exists) revert RoundMissing();
        if (round.state != RoundState.Active) revert RoundNotActive();
        if (block.timestamp >= round.lockTime) revert RoundNotActive();
        if (tier >= TIER_COUNT) revert InvalidTier();
        if (msg.value != round.ticketPrice) revert InvalidPrice();

        Entry storage entry = round.entryByUser[msg.sender];
        if (entry.exists && !entry.claimed) revert AlreadyParticipating();

        entry.exists = true;
        entry.claimed = false;
        entry.tier = tier;

        round.entrants[tier] += 1;
        round.participantList.push(msg.sender);
        round.prizePool += msg.value;

        emit TicketPurchased(roundId, msg.sender, tier);
    }

    function lockRound(uint256 roundId) external {
        Round storage round = rounds[roundId];
        if (!round.exists) revert RoundMissing();
        if (round.state != RoundState.Active) revert RoundNotActive();
        if (block.timestamp < round.lockTime) revert InvalidTiming();
        round.state = RoundState.Locked;
        emit RoundLocked(roundId);
    }

    function cancelRound(uint256 roundId) external onlyOwner {
        Round storage round = rounds[roundId];
        if (!round.exists) revert RoundMissing();
        require(round.state == RoundState.Active || round.state == RoundState.Locked, "cannot cancel");
        round.state = RoundState.Cancelled;
        pendingRollover += round.prizePool;
        emit RoundCancelled(roundId);
    }

    function settleRound(uint256 roundId) external {
        Round storage round = rounds[roundId];
        if (!round.exists) revert RoundMissing();
        require(round.state == RoundState.Locked || round.state == RoundState.Active, "invalid state");
        if (block.timestamp < round.drawTime) revert InvalidTiming();

        round.state = RoundState.Settled;
        uint8 winningTier = _drawWinningTier(roundId);
        round.winningTier = winningTier;

        if (winningTier == PUSH_TIER) {
            pendingRollover += round.prizePool;
        }

        emit RoundSettled(roundId, winningTier);
    }

    function claimPrize(uint256 roundId) external {
        Round storage round = rounds[roundId];
        if (!round.exists) revert RoundMissing();
        if (round.state != RoundState.Settled) revert RoundNotSettled();
        if (round.winningTier >= TIER_COUNT) revert RoundNotSettled();

        Entry storage entry = round.entryByUser[msg.sender];
        if (!entry.exists || entry.tier != round.winningTier) revert InvalidTier();
        if (entry.claimed) revert AlreadyClaimed();

        uint256 winnerCount = round.entrants[round.winningTier];
        require(winnerCount > 0, "no winners");

        uint256 payout = round.prizePool / winnerCount;
        entry.claimed = true;

        (bool sent, ) = payable(msg.sender).call{ value: payout }("");
        require(sent, "transfer failed");

        emit PrizeClaimed(roundId, msg.sender, payout);
    }

    function claimRefund(uint256 roundId) external {
        Round storage round = rounds[roundId];
        if (!round.exists) revert RoundMissing();

        bool refundable = (round.state == RoundState.Cancelled) ||
            (round.state == RoundState.Settled && round.winningTier == PUSH_TIER);
        require(refundable, "refund not available");

        Entry storage entry = round.entryByUser[msg.sender];
        if (!entry.exists || entry.claimed) revert AlreadyClaimed();

        entry.claimed = true;
        (bool sent, ) = payable(msg.sender).call{ value: round.ticketPrice }("");
        require(sent, "refund failed");

        emit RefundClaimed(roundId, msg.sender, round.ticketPrice);
    }

    function getRoundInfo(uint256 roundId)
        external
        view
        returns (
            string memory label,
            uint256 ticketPrice,
            uint64 startTime,
            uint64 lockTime,
            uint64 drawTime,
            RoundState state,
            uint8 winningTier,
            uint256 prizePool,
            uint256 rolloverShare,
            uint256[TIER_COUNT] memory entrants
        )
    {
        Round storage round = rounds[roundId];
        if (!round.exists) revert RoundMissing();
        return (
            round.label,
            round.ticketPrice,
            round.startTime,
            round.lockTime,
            round.drawTime,
            round.state,
            round.winningTier,
            round.prizePool,
            round.rolloverShare,
            round.entrants
        );
    }

    function getParticipants(uint256 roundId) external view returns (address[] memory) {
        Round storage round = rounds[roundId];
        if (!round.exists) revert RoundMissing();
        return round.participantList;
    }

    function _drawWinningTier(uint256 roundId) private view returns (uint8) {
        Round storage round = rounds[roundId];
        uint256 entropy = uint256(
            keccak256(
                abi.encodePacked(
                    blockhash(block.number - 1),
                    block.timestamp,
                    round.prizePool,
                    round.entrants[0],
                    round.entrants[1],
                    round.entrants[2]
                )
            )
        );
        uint8 candidate = uint8(entropy % TIER_COUNT);
        if (round.entrants[candidate] == 0) {
            return PUSH_TIER;
        }
        return candidate;
    }
}
