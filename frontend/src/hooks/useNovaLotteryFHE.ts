import { useState, useEffect } from 'react';
import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from 'wagmi';
import { NovaSprintLotteryFHEABI } from '../abi/NovaSprintLotteryFHE';
import { generateLuckyNumber, encryptLuckyNumber } from '../utils/fhe';

const CONTRACT_ADDRESS = '0x83255358f92672c4D246E6eCb772713e3B6E4b11';

export function useNovaLotteryFHE() {
    const { address } = useAccount();
    const [isEncrypting, setIsEncrypting] = useState(false);
    const [luckyNumber, setLuckyNumber] = useState<number | null>(null);

    const { writeContractAsync, data: hash, isPending: isWritePending, error: writeError, reset } = useWriteContract();

    const { isLoading: isConfirming, isSuccess: isConfirmed } =
        useWaitForTransactionReceipt({ hash });

    // More accurate isPending state
    const isPending = isWritePending || Boolean(hash && !isConfirmed && !isConfirming);

    // Read current round ID
    const { data: nextRoundId } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: NovaSprintLotteryFHEABI,
        functionName: 'nextRoundId',
    });

    const currentRoundId = nextRoundId ? Number(nextRoundId) - 1 : 0;

    // Read Round Info
    const { data: roundInfo, refetch: refetchRound } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: NovaSprintLotteryFHEABI,
        functionName: 'getRoundInfo',
        args: [BigInt(currentRoundId)],
    });

    // Read my ticket info
    const { data: myTicketInfo, refetch: refetchMyTicket } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: NovaSprintLotteryFHEABI,
        functionName: 'getMyTicketInfo',
        args: [BigInt(currentRoundId)],
        account: address,
    });

    // Auto refetch when transaction is confirmed
    useEffect(() => {
        if (isConfirmed) {
            console.log('✅ Transaction confirmed, refreshing data...');
            refetchRound();
            refetchMyTicket();
            setIsEncrypting(false); // Reset encrypting state
        }
    }, [isConfirmed, refetchRound, refetchMyTicket]);

    // Reset encrypting state when there's a write error
    useEffect(() => {
        if (writeError) {
            setIsEncrypting(false);
        }
    }, [writeError]);

    // Read winning numbers for a tier
    const getWinningNumbers = async (tier: number) => {
        // This will throw if not revealed yet
        try {
            const { data } = await useReadContract({
                address: CONTRACT_ADDRESS,
                abi: NovaSprintLotteryFHEABI,
                functionName: 'getWinningNumbers',
                args: [BigInt(currentRoundId), tier as 0 | 1 | 2],
            });
            return data;
        } catch (error) {
            console.error('Winning numbers not revealed yet:', error);
            return null;
        }
    };

    // Buy ticket with FHE encrypted lucky number
    const buyTicket = async (tier: 0 | 1 | 2, price: bigint) => {
        if (!address) {
            throw new Error('Wallet not connected');
        }

        reset();
        setIsEncrypting(true);

        try {
            const number = generateLuckyNumber();
            setLuckyNumber(number);
            console.log('🎲 Generated lucky number:', number);

            const encrypted = await encryptLuckyNumber({
                luckyNumber: number,
                contractAddress: CONTRACT_ADDRESS,
                userAddress: address
            });

            setIsEncrypting(false);
            console.log('📝 Submitting encrypted ticket to contract...');

            const txHash = await writeContractAsync({
                address: CONTRACT_ADDRESS,
                abi: NovaSprintLotteryFHEABI,
                functionName: 'buyTicket',
                args: [BigInt(currentRoundId), tier, encrypted.handle, encrypted.proof],
                value: price,
            });

            return txHash;
        } catch (error) {
            console.error('❌ Error buying ticket:', error);
            setIsEncrypting(false);
            reset();
            throw error;
        }
    };

    // Claim prize
    const claimPrize = async () => {
        try {
            const txHash = await writeContractAsync({
                address: CONTRACT_ADDRESS,
                abi: NovaSprintLotteryFHEABI,
                functionName: 'claimPrize',
                args: [BigInt(currentRoundId)],
            });
            return txHash;
        } catch (error) {
            console.error('❌ Error claiming prize:', error);
            throw error;
        }
    };

    return {
        // Round info
        roundInfo,
        currentRoundId,

        // Ticket info
        myTicketInfo,
        luckyNumber, // User's generated lucky number (for display only)

        // Actions
        buyTicket,
        claimPrize,
        getWinningNumbers,

        // Status
        isPending,
        isConfirming,
        isConfirmed,
        isEncrypting, // FHE encryption in progress
        hash, // Transaction hash for tracking
        writeError, // Error from write contract
        refetchRound,
        refetchMyTicket,
    };
}

// Helper to parse round info
export function parseRoundInfo(roundInfo: any) {
    if (!roundInfo) return null;

    return {
        label: roundInfo[0] as string,
        startTime: Number(roundInfo[1]),
        lockTime: Number(roundInfo[2]),
        drawTime: Number(roundInfo[3]),
        state: Number(roundInfo[4]) as 0 | 1 | 2 | 3, // Active|Locked|Settled|Cancelled
        ticketPrices: roundInfo[5] as [bigint, bigint, bigint],
        prizePools: roundInfo[6] as [bigint, bigint, bigint],
        participantCounts: roundInfo[7] as [bigint, bigint, bigint],
        numbersRevealed: roundInfo[8] as [boolean, boolean, boolean],
    };
}
