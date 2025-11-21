import { Layout } from '../components/Layout';
import { useNovaLotteryFHE, parseRoundInfo } from '../hooks/useNovaLotteryFHE';
import { formatEther } from 'viem';
import { motion } from 'framer-motion';
import { Ticket, Trophy, Clock, Sparkles } from 'lucide-react';
import { NeonButton } from '../components/ui/NeonButton';
import { useAccount } from 'wagmi';
import { useTransactionNotifications } from '../hooks/useTransactionNotifications';
import { TxNotifications } from '../components/TxNotifications';

export default function MyTickets() {
    const { address } = useAccount();
    const {
        roundInfo,
        currentRoundId,
        myTicketInfo,
        luckyNumber,
        claimPrize,
        isPending,
        isConfirming,
        refetchRound,
        refetchMyTicket,
    } = useNovaLotteryFHE();

    const parsed = parseRoundInfo(roundInfo);

    const { notifications, trackTransaction, removeNotification, notifyError } = useTransactionNotifications();

    // Debug logging
    console.log('🎫 MyTickets Debug:', {
        currentRoundId,
        myTicketInfo,
        luckyNumber,
        parsed
    });

    const tiers = [
        { id: 0, name: 'GOLD', color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400' },
        { id: 1, name: 'SILVER', color: 'text-gray-300', bg: 'bg-gray-300/10', border: 'border-gray-300' },
        { id: 2, name: 'BRONZE', color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400' },
    ];

    const hasTicket = myTicketInfo && myTicketInfo[0];
    const tierIndex = hasTicket ? myTicketInfo[1] : 0;
    const isClaimed = hasTicket ? myTicketInfo[2] : false;
    const tier = tiers[tierIndex];

    const prizePerWinner = parsed && parsed.prizePools[tierIndex]
        ? parsed.prizePools[tierIndex] / 15n
        : 0n;

    const handleClaim = async () => {
        try {
            const txHash = await claimPrize();
            if (txHash) {
                trackTransaction(txHash, {
                    pendingMessage: 'Claiming prize...',
                    successMessage: 'Prize sent to your wallet',
                    errorMessage: 'Claim failed, please try again',
                    onSuccess: () => {
                        refetchRound();
                        refetchMyTicket?.();
                    }
                });
            }
        } catch (error) {
            notifyError(error instanceof Error ? error.message : 'Claim failed');
        }
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Page Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center space-y-4"
                >
                    <h1 className="text-5xl font-black tracking-tighter neon-text">
                        MY TICKETS
                    </h1>
                    <p className="text-gray-400">
                        View your lottery tickets and claim prizes
                    </p>
                </motion.div>

                {/* Current Round Info */}
                {parsed && (
                    <div className="glass-panel p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="text-sm text-gray-400">Current Round</p>
                                <p className="text-2xl font-bold text-cyan-400">#{currentRoundId}: {parsed.label}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-400">Round Status</p>
                                <p className="text-xl font-bold">
                                    {parsed.state === 0 && <span className="text-green-400">Active</span>}
                                    {parsed.state === 1 && <span className="text-yellow-400">Locked</span>}
                                    {parsed.state === 2 && <span className="text-blue-400">Settled</span>}
                                    {parsed.state === 3 && <span className="text-red-400">Cancelled</span>}
                                </p>
                            </div>
                        </div>

                        {/* Debug Info */}
                        <div className="border-t border-white/10 pt-4 text-xs space-y-1">
                            <p className="text-cyan-400">🔍 Debug Information:</p>
                            <p className="text-gray-500">Connected Wallet: {address || 'Not connected'}</p>
                            <p className="text-gray-500">Round ID: {currentRoundId}, Has Ticket: {myTicketInfo?.[0] ? 'Yes' : 'No'}, Lucky Number: {luckyNumber || 'N/A'}</p>
                            {myTicketInfo && (
                                <p className="text-gray-500">Ticket Data: exists={String(myTicketInfo[0])}, tier={myTicketInfo[1]}, claimed={String(myTicketInfo[2])}</p>
                            )}
                        </div>
                    </div>
                )}

                {/* My Ticket Card */}
                {hasTicket ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`glass-panel p-8 border-2 ${tier.border}`}
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <Ticket className="w-8 h-8 text-cyan-400" />
                            <h2 className="text-3xl font-bold">Your Active Ticket</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            {/* Tier */}
                            <div className={`${tier.bg} p-6 rounded-xl border ${tier.border}`}>
                                <p className="text-sm text-gray-400 mb-2">Tier</p>
                                <p className={`text-2xl font-bold ${tier.color}`}>{tier.name}</p>
                            </div>

                            {/* Lucky Number */}
                            <div className="glass-panel p-6 rounded-xl border border-cyan-500/30">
                                <p className="text-sm text-gray-400 mb-2">Lucky Number</p>
                                <p className="text-2xl font-bold text-cyan-400">
                                    {luckyNumber ? `#${luckyNumber.toString().padStart(6, '0')}` : '🔒 Encrypted'}
                                </p>
                            </div>

                            {/* Potential Prize */}
                            <div className="glass-panel p-6 rounded-xl border border-green-500/30">
                                <p className="text-sm text-gray-400 mb-2">Prize Per Winner</p>
                                <p className="text-2xl font-bold text-green-400">
                                    {formatEther(prizePerWinner)} ETH
                                </p>
                            </div>
                        </div>

                        {/* Claim Section */}
                        <div className="border-t border-white/10 pt-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Trophy className="w-6 h-6 text-yellow-400" />
                                    <div>
                                        <p className="font-bold text-lg">
                                            {isClaimed ? 'Prize Claimed' : 'Status'}
                                        </p>
                                        <p className="text-sm text-gray-400">
                                            {isClaimed
                                                ? 'You have already claimed your prize'
                                                : parsed?.state === 2
                                                    ? 'Check if you won and claim your prize'
                                                    : 'Waiting for draw results'
                                            }
                                        </p>
                                    </div>
                                </div>

                                {!isClaimed && parsed?.state === 2 && parsed?.numbersRevealed[tierIndex] && (
                                    <NeonButton
                                        onClick={handleClaim}
                                        disabled={isPending || isConfirming}
                                        className="min-w-[180px]"
                                    >
                                        {isPending || isConfirming ? 'Claiming...' : 'Claim Prize'}
                                    </NeonButton>
                                )}
                            </div>
                        </div>

                        {/* Status Badge */}
                        <div className="mt-6 flex justify-end">
                            {isClaimed && (
                                <div className="px-4 py-2 rounded-full bg-green-500/20 border border-green-500/50">
                                    <p className="text-sm font-bold text-green-400">✓ Claimed</p>
                                </div>
                            )}
                            {!isClaimed && parsed?.state === 2 && (
                                <div className="px-4 py-2 rounded-full bg-yellow-500/20 border border-yellow-500/50">
                                    <p className="text-sm font-bold text-yellow-400">⏳ Pending Claim</p>
                                </div>
                            )}
                            {!isClaimed && parsed?.state === 0 && (
                                <div className="px-4 py-2 rounded-full bg-cyan-500/20 border border-cyan-500/50">
                                    <p className="text-sm font-bold text-cyan-400">🎫 Active</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-panel p-16 text-center"
                    >
                        <Sparkles className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-gray-400 mb-2">No Active Tickets</h3>
                        <p className="text-gray-500 mb-6">
                            You don't have any tickets for the current round
                        </p>
                        <NeonButton onClick={() => window.location.href = '/'}>
                            Purchase Ticket
                        </NeonButton>
                    </motion.div>
                )}

                {/* How to Claim */}
                <div className="glass-panel p-8">
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Clock className="w-6 h-6 text-cyan-400" />
                        How to Claim Your Prize
                    </h3>
                    <div className="space-y-4 text-gray-300">
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                                <span className="text-cyan-400 font-bold">1</span>
                            </div>
                            <div>
                                <p className="font-semibold">Wait for Draw</p>
                                <p className="text-sm text-gray-400">
                                    After the lock time, 15 winning numbers will be drawn for your tier
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                                <span className="text-cyan-400 font-bold">2</span>
                            </div>
                            <div>
                                <p className="font-semibold">Check Results</p>
                                <p className="text-sm text-gray-400">
                                    Winning numbers will be revealed using FHE decryption
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                                <span className="text-cyan-400 font-bold">3</span>
                            </div>
                            <div>
                                <p className="font-semibold">Claim Prize</p>
                                <p className="text-sm text-gray-400">
                                    If your number matches, click "Claim Prize" to receive your share
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <TxNotifications notifications={notifications} onDismiss={removeNotification} />
        </Layout>
    );
}
