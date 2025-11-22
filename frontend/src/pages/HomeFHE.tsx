import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { NeonButton } from '../components/ui/NeonButton';
import { useNovaLotteryFHE, parseRoundInfo } from '../hooks/useNovaLotteryFHE';
import { useTransactionNotifications } from '../hooks/useTransactionNotifications';
import { formatEther } from 'viem';
import { motion } from 'framer-motion';
import { Trophy, Clock, Users, Sparkles } from 'lucide-react';
import { TxNotifications } from '../components/TxNotifications';

export default function HomeFHE() {
    const {
        roundInfo,
        currentRoundId,
        buyTicket,
        isPending,
        isConfirming,
        isConfirmed,
        isEncrypting,
        luckyNumber,
        myTicketInfo,
        refetchRound
    } = useNovaLotteryFHE();

    const { notifications, trackTransaction, removeNotification, notifyError } = useTransactionNotifications();
    const [selectedTier, setSelectedTier] = useState<0 | 1 | 2 | null>(null);
    const [timeRemaining, setTimeRemaining] = useState<string>('Loading...');

    const parsed = parseRoundInfo(roundInfo);

    // Calculate time remaining
    useEffect(() => {
        if (!parsed) return;

        const updateTimer = () => {
            const now = Math.floor(Date.now() / 1000);
            const diff = parsed.lockTime - now;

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
    }, [parsed]);

    const tiers = [
        {
            id: 0 as const,
            name: 'GOLD',
            color: 'text-yellow-400',
            border: 'border-yellow-400',
            bg: 'bg-yellow-400/10',
            gradient: 'from-yellow-400/20 to-amber-600/20',
            glow: 'shadow-yellow-400/50',
        },
        {
            id: 1 as const,
            name: 'SILVER',
            color: 'text-gray-300',
            border: 'border-gray-300',
            bg: 'bg-gray-300/10',
            gradient: 'from-gray-300/20 to-slate-400/20',
            glow: 'shadow-gray-300/50',
        },
        {
            id: 2 as const,
            name: 'BRONZE',
            color: 'text-orange-400',
            border: 'border-orange-400',
            bg: 'bg-orange-400/10',
            gradient: 'from-orange-400/20 to-amber-700/20',
            glow: 'shadow-orange-400/50',
        },
    ];

    const handleBuy = async () => {
        if (selectedTier === null || !parsed) return;
        const price = parsed.ticketPrices[selectedTier];

        try {
            const txHash = await buyTicket(selectedTier, price);
            if (txHash) {
                trackTransaction(txHash, {
                    pendingMessage: '正在提交购票交易...',
                    successMessage: '交易完成，祝你好运！',
                    errorMessage: '购票失败，请重试',
                    onSuccess: () => {
                        refetchRound();
                        setTimeout(() => setSelectedTier(null), 2000);
                    }
                });
            }
        } catch (error) {
            notifyError(error instanceof Error ? error.message : '购票失败');
        }
    };

    return (
        <Layout>
            <div className="max-w-7xl mx-auto space-y-12">
                {/* Hero Section */}
                <div className="text-center space-y-6">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-6xl md:text-8xl font-black tracking-tighter neon-text"
                    >
                        NOVA SPRINT
                    </motion.h1>
                    <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                        Privacy-preserving lottery powered by Zama FHE. Your lucky number stays encrypted. <br />
                        <span className="text-cyan-400">15 winners per tier. Choose your stake wisely.</span>
                    </p>
                    {parsed && (
                        <div className="inline-block px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30">
                            <p className="text-sm text-cyan-400">
                                <span className="font-semibold">Current Round #{currentRoundId}:</span> {parsed.label}
                            </p>
                        </div>
                    )}
                </div>

                {/* Global Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <StatCard
                        icon={<Clock className="w-6 h-6" />}
                        label="Time Remaining"
                        value={timeRemaining}
                    />
                    <StatCard
                        icon={<Trophy className="w-6 h-6" />}
                        label="Total Prize Pool"
                        value={
                            parsed
                                ? `${formatEther(
                                    parsed.prizePools[0] + parsed.prizePools[1] + parsed.prizePools[2]
                                )} ETH`
                                : 'Loading...'
                        }
                    />
                </div>

                {/* My Ticket Info */}
                {myTicketInfo && myTicketInfo[0] && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-panel p-6 border-2 border-cyan-500/50"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <Sparkles className="w-6 h-6 text-cyan-400" />
                            <h3 className="text-xl font-bold">Your Ticket</h3>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div>
                                <p className="text-sm text-gray-400">Tier</p>
                                <p className="text-lg font-bold text-cyan-400">{tiers[myTicketInfo[1]].name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-400">Lucky Number</p>
                                <p className="text-lg font-bold text-green-400">
                                    {luckyNumber ? `#${luckyNumber.toString().padStart(6, '0')}` : 'Encrypted 🔒'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-400">Status</p>
                                <p className="text-lg font-bold text-yellow-400">
                                    {myTicketInfo[2] ? 'Claimed ✓' : 'Active'}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Tier Selection */}
                <div className="space-y-6">
                    <h2 className="text-3xl font-bold text-center">Select Your Tier</h2>
                    <p className="text-center text-gray-400">
                        Each tier has its own prize pool and ticket price. <br />
                        <span className="text-cyan-400">15 winners will be randomly selected from each tier.</span>
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {tiers.map((tier) => {
                            const prizePool = parsed ? parsed.prizePools[tier.id] : 0n;
                            const ticketPrice = parsed ? parsed.ticketPrices[tier.id] : 0n;
                            const participants = parsed ? Number(parsed.participantCounts[tier.id]) : 0;
                            const perWinner = prizePool > 0n ? prizePool / 15n : 0n;

                            return (
                                <motion.button
                                    key={tier.id}
                                    onClick={() => setSelectedTier(tier.id)}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className={`relative p-8 rounded-xl border-2 transition-all duration-300 ${selectedTier === tier.id
                                            ? `${tier.border} ${tier.bg} scale-105 shadow-[0_0_30px] ${tier.glow}`
                                            : 'border-white/10 hover:border-white/30 bg-surface/50'
                                        }`}
                                >
                                    {/* Tier Name */}
                                    <h3 className={`text-3xl font-bold mb-4 ${tier.color}`}>{tier.name}</h3>

                                    {/* Stats */}
                                    <div className="space-y-3 text-left">
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase">Ticket Price</p>
                                            <p className="text-lg font-bold text-white">
                                                {formatEther(ticketPrice)} ETH
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400 uppercase">Prize Pool</p>
                                            <p className="text-lg font-bold text-green-400">
                                                {formatEther(prizePool)} ETH
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-400 uppercase">Per Winner (÷15)</p>
                                            <p className="text-md font-bold text-yellow-400">
                                                {formatEther(perWinner)} ETH
                                            </p>
                                        </div>

                                        <div className="pt-3 border-t border-white/10">
                                            <div className="flex items-center gap-2 text-sm text-gray-300">
                                                <Users className="w-4 h-4" />
                                                <span>{participants} participants</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Selection Indicator */}
                                    {selectedTier === tier.id && (
                                        <motion.div
                                            layoutId="selectedTier"
                                            className="absolute inset-0 border-2 border-white/20 rounded-xl"
                                            initial={false}
                                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                        />
                                    )}
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {/* Action Button */}
                <div className="flex justify-center">
                    <NeonButton
                        onClick={handleBuy}
                        disabled={selectedTier === null || isPending || isConfirming || isEncrypting || isConfirmed}
                        className="w-full md:w-auto min-w-[250px] text-lg"
                    >
                        {isEncrypting
                            ? '🔒 Encrypting...'
                            : isPending
                                ? '📤 Submitted...'
                                : isConfirming
                                    ? '⏳ Confirming...'
                                    : isConfirmed
                                        ? '✅ Success!'
                                        : 'Purchase Ticket'}
                    </NeonButton>
                </div>

                {/* How It Works */}
                <div className="glass-panel p-8 space-y-4">
                    <h3 className="text-2xl font-bold text-center mb-6">How It Works</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <StepCard
                            number="1"
                            title="Choose Tier"
                            description="Select GOLD, SILVER, or BRONZE based on your risk/reward preference"
                        />
                        <StepCard
                            number="2"
                            title="Get Lucky Number"
                            description="System generates a random number (1-1,000,000) and encrypts it with FHE"
                        />
                        <StepCard
                            number="3"
                            title="Wait for Draw"
                            description="15 random winning numbers are drawn per tier after lock time"
                        />
                        <StepCard
                            number="4"
                            title="Claim Prize"
                            description="If your number matches, claim your share of the tier prize pool!"
                        />
                    </div>
                </div>
            </div>
            <TxNotifications notifications={notifications} onDismiss={removeNotification} />
        </Layout>
    );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
    return (
        <div className="glass-panel p-6">
            <div className="flex items-center gap-3 mb-2">
                <div className="text-cyan-400">{icon}</div>
                <h3 className="text-sm text-gray-400 uppercase tracking-wider">{label}</h3>
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
        </div>
    );
}

function StepCard({ number, title, description }: { number: string; title: string; description: string }) {
    return (
        <div className="text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-xl font-bold">
                {number}
            </div>
            <h4 className="font-bold text-lg">{title}</h4>
            <p className="text-sm text-gray-400">{description}</p>
        </div>
    );
}
