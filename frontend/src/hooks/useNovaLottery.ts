import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { NovaSprintLotteryABI } from '../abi/NovaSprintLottery';

// Deployed on Sepolia
const CONTRACT_ADDRESS = '0x5029d74878B7a87AD8D719a01ba9C2207e800d45';

export function useNovaLottery() {
    const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();

    const { isLoading: isConfirming, isSuccess: isConfirmed } =
        useWaitForTransactionReceipt({ hash });

    // Read current round ID from contract
    const { data: nextRoundId } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: NovaSprintLotteryABI,
        functionName: 'nextRoundId',
    });

    // Get the latest active round (nextRoundId - 1)
    const currentRoundId = nextRoundId ? Number(nextRoundId) - 1 : 2;

    // Read Round Info for the current round
    const { data: roundInfo, refetch: refetchRound } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: NovaSprintLotteryABI,
        functionName: 'getRoundInfo',
        args: [BigInt(currentRoundId)],
    });

    const buyTicket = async (tier: number, price: bigint) => {
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: NovaSprintLotteryABI,
            functionName: 'buyTicket',
            args: [BigInt(currentRoundId), tier],
            value: price,
        });
    };

    return {
        roundInfo,
        currentRoundId,
        buyTicket,
        isPending,
        isConfirming,
        isConfirmed,
        hash,
        writeError,
        refetchRound
    };
}
