import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { NeonButton } from '../components/ui/NeonButton';
import { useNovaLotteryFHE, parseRoundInfo } from '../hooks/useNovaLotteryFHE';
import { formatEther } from 'viem';
import { motion } from 'framer-motion';
import { useTransactionNotifications } from '../hooks/useTransactionNotifications';
import { TxNotifications } from '../components/TxNotifications';

export default function Home() {
    const {
        roundInfo: rawRoundInfo,
        currentRoundId,
        buyTicket,
        isPending,
        isConfirming,
        isEncrypting,
        hash,
        writeError,
        refetchRound,
        refetchMyTicket
    } = useNovaLotteryFHE();
    const roundInfo = parseRoundInfo(rawRoundInfo);
    const [selectedTier, setSelectedTier] = useState<number | null>(null);
    const [timeRemaining, setTimeRemaining] = useState<string>('Loading...');
    const { notifications, trackTransaction, removeNotification, notifyError } = useTransactionNotifications();

    // Calculate time remaining
    useEffect(() => {
        if (!roundInfo) return;

        const lockTime = roundInfo.lockTime;

        const updateTimer = () => {
            const now = Math.floor(Date.now() / 1000);
            const diff = lockTime - now;

            if (diff <= 0) {
                setTimeRemaining('Locked');
                return;
            }

            const days = Math.floor(diff / 86400);
            const hours = Math.floor((diff % 86400) / 3600);
            const minutes = Math.floor((diff % 3600) / 60);
            const seconds = diff % 60;

            if (days > 0) {
                setTimeRemaining(`${days}d ${hours}h ${minutes}m`);
            } else if (hours > 0) {
                setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
            } else {
                setTimeRemaining(`${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
            }
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [roundInfo]);

    // Track transaction status
    useEffect(() => {
        if (hash) {
            trackTransaction(hash, {
                pendingMessage: 'Purchasing ticket...',
                successMessage: 'Ticket purchased! Your lucky number is encrypted',
                errorMessage: 'Purchase failed, please try again',
                onSuccess: () => {
                    console.log('🎉 Ticket purchased successfully! Refreshing data...');
                    refetchRound();
                    refetchMyTicket();
                }
            });
        }
    }, [hash, trackTransaction, refetchRound, refetchMyTicket]);

    // Handle write errors
    useEffect(() => {
        if (writeError) {
            console.error('❌ Write error:', writeError);
            const errorMsg = writeError.message || 'Transaction failed';
            notifyError(errorMsg.includes('User rejected') ? 'Transaction cancelled' : 'Transaction failed, please try again');
        }
    }, [writeError, notifyError]);

    const tiers = [
        { id: 0, name: 'GOLD', color: 'text-yellow-400', border: 'border-yellow-400', bg: 'bg-yellow-400/10' },
        { id: 1, name: 'SILVER', color: 'text-gray-300', border: 'border-gray-300', bg: 'bg-gray-300/10' },
        { id: 2, name: 'BRONZE', color: 'text-orange-400', border: 'border-orange-400', bg: 'bg-orange-400/10' },
    ];

    const handleBuy = async () => {
        if (selectedTier === null || !roundInfo) return;
        try {
            const price = roundInfo.ticketPrices[selectedTier];
            await buyTicket(selectedTier as 0 | 1 | 2, price);
        } catch (error) {
            console.error('❌ Error in handleBuy:', error);
            // Error will be handled by useEffect above
        }
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto space-y-12">
                {/* Hero Section */}
                <div className="text-center space-y-6">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-6xl md:text-8xl font-black tracking-tighter neon-text"
                    >
                        WIN BIG
                    </motion.h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Enter the Nova Sprint Lottery. Select your tier, lock in your entry, and wait for the draw.
                        Provably fair and fully decentralized.
                    </p>
                    {roundInfo && (
                        <div className="inline-block px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30">
                            <p className="text-sm text-cyan-400">
                                <span className="font-semibold">Current Round #{currentRoundId}:</span> {roundInfo.label}
                            </p>
                        </div>
                    )}
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard label="Prize Pool" value={roundInfo ? `${formatEther(roundInfo.prizePools.reduce((a, b) => a + b, 0n))} ETH` : 'Loading...'} />
                    <StatCard label="Time Remaining" value={timeRemaining} />
                    <StatCard label="Participants" value={roundInfo ? roundInfo.participantCounts.reduce((a, b) => Number(a) + Number(b), 0).toString() : '0'} />
                </div>

                {/* Tier Selection */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-center">Select Your Tier</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {tiers.map((tier) => (
                            <button
                                key={tier.id}
                                onClick={() => setSelectedTier(tier.id)}
                                className={`relative p-8 rounded-xl border-2 transition-all duration-300 ${selectedTier === tier.id
                                    ? `${tier.border} ${tier.bg} scale-105 shadow-[0_0_30px_rgba(0,0,0,0.5)]`
                                    : 'border-white/10 hover:border-white/30 bg-surface/50'
                                    }`}
                            >
                                <h3 className={`text-2xl font-bold mb-2 ${tier.color}`}>{tier.name}</h3>
                                <p className="text-sm text-gray-400">Win share of the pool</p>
                                {selectedTier === tier.id && (
                                    <div className="absolute inset-0 border-2 border-white/20 rounded-xl animate-pulse" />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Action Button */}
                <div className="flex justify-center">
                    <NeonButton
                        onClick={handleBuy}
                        disabled={selectedTier === null || isEncrypting || isPending || isConfirming}
                        className="w-full md:w-auto min-w-[200px] text-lg"
                    >
                        {isEncrypting ? 'Encrypting...' : isPending ? 'Confirming...' : isConfirming ? 'Processing...' : 'Purchase Ticket'}
                    </NeonButton>
                </div>
            </div>
            <TxNotifications notifications={notifications} onDismiss={removeNotification} />
        </Layout>
    );
}

function StatCard({ label, value }: { label: string, value: string }) {
    return (
        <div className="glass-panel p-6 text-center">
            <h3 className="text-sm text-gray-400 uppercase tracking-wider mb-2">{label}</h3>
            <p className="text-3xl font-bold text-white">{value}</p>
        </div>
    );
}
