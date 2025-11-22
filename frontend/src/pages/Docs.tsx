import { Layout } from '../components/Layout';
import { motion } from 'framer-motion';
import { Book, Shield, Lock, Zap, Code, ExternalLink } from 'lucide-react';

export default function Docs() {
    return (
        <Layout>
            <div className="max-w-5xl mx-auto space-y-12">
                {/* Page Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center space-y-4"
                >
                    <h1 className="text-5xl font-black tracking-tighter neon-text">
                        DOCUMENTATION
                    </h1>
                    <p className="text-xl text-gray-400 max-w-3xl mx-auto">
                        Learn how Nova Sprint Lottery uses Zama's FHE technology for privacy-preserving gameplay
                    </p>
                </motion.div>

                {/* What is FHE */}
                <div className="glass-panel p-8 space-y-4">
                    <div className="flex items-center gap-3 mb-4">
                        <Shield className="w-8 h-8 text-cyan-400" />
                        <h2 className="text-3xl font-bold">What is FHE?</h2>
                    </div>
                    <p className="text-gray-300 leading-relaxed">
                        <strong className="text-white">Fully Homomorphic Encryption (FHE)</strong> allows computations to be performed
                        on encrypted data without decrypting it first. This means your lucky number remains encrypted on-chain,
                        ensuring complete privacy while still allowing the smart contract to verify winners.
                    </p>
                    <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-6 mt-4">
                        <p className="text-cyan-300 font-semibold mb-2">🔐 Your Privacy is Guaranteed</p>
                        <p className="text-gray-400 text-sm">
                            Nobody can see your lucky number until you choose to reveal it - not even the contract owner or miners.
                            The winning numbers are drawn using encrypted random values, ensuring fair and transparent results.
                        </p>
                    </div>
                </div>

                {/* How It Works */}
                <div className="glass-panel p-8 space-y-6">
                    <div className="flex items-center gap-3 mb-4">
                        <Zap className="w-8 h-8 text-cyan-400" />
                        <h2 className="text-3xl font-bold">How It Works</h2>
                    </div>

                    <div className="space-y-6">
                        <div className="border-l-4 border-cyan-500 pl-6">
                            <h3 className="text-xl font-bold text-cyan-400 mb-2">1. Choose Your Tier</h3>
                            <p className="text-gray-300">
                                Select from GOLD, SILVER, or BRONZE tier based on your risk/reward preference.
                                Each tier has its own prize pool and ticket price.
                            </p>
                            <ul className="list-disc list-inside text-gray-400 text-sm mt-2 space-y-1">
                                <li>GOLD: Higher ticket price, larger prize pool</li>
                                <li>SILVER: Medium ticket price, medium prize pool</li>
                                <li>BRONZE: Lower ticket price, smaller prize pool</li>
                            </ul>
                        </div>

                        <div className="border-l-4 border-yellow-500 pl-6">
                            <h3 className="text-xl font-bold text-yellow-400 mb-2">2. Get Your Encrypted Lucky Number</h3>
                            <p className="text-gray-300">
                                The system generates a random number (1-1,000,000) and encrypts it using Zama's FHE SDK
                                before submitting to the blockchain. Your number stays private on-chain.
                            </p>
                            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded p-3 mt-2">
                                <code className="text-yellow-300 text-sm">
                                    encryptedNumber = FHE.encrypt(randomNumber(1, 1000000))
                                </code>
                            </div>
                        </div>

                        <div className="border-l-4 border-green-500 pl-6">
                            <h3 className="text-xl font-bold text-green-400 mb-2">3. Wait for the Draw</h3>
                            <p className="text-gray-300">
                                After the lock time, the smart contract draws 15 random winning numbers for each tier
                                using FHE random number generation.
                            </p>
                            <ul className="list-disc list-inside text-gray-400 text-sm mt-2 space-y-1">
                                <li>Winning numbers are generated on-chain using FHE randomness</li>
                                <li>Numbers remain encrypted until reveal process</li>
                                <li>15 winners per tier share the prize pool equally</li>
                            </ul>
                        </div>

                        <div className="border-l-4 border-blue-500 pl-6">
                            <h3 className="text-xl font-bold text-blue-400 mb-2">4. Claim Your Prize</h3>
                            <p className="text-gray-300">
                                If your number matches one of the winning numbers, you can claim your share of the tier prize pool.
                                The contract verifies your win using FHE comparison without revealing your number.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Smart Contract Details */}
                <div className="glass-panel p-8 space-y-4">
                    <div className="flex items-center gap-3 mb-4">
                        <Code className="w-8 h-8 text-cyan-400" />
                        <h2 className="text-3xl font-bold">Smart Contract</h2>
                    </div>
                    <p className="text-gray-300">
                        Nova Sprint Lottery is powered by Solidity smart contracts using Zama's fhEVM library
                        for FHE operations.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        <div className="bg-surface/50 border border-white/10 rounded-lg p-4">
                            <p className="text-sm text-gray-400 mb-1">Contract Address</p>
                            <code className="text-cyan-400 text-sm break-all">
                                0x5Cf77281d73554E9003cc3b686d318B1BDBC0209
                            </code>
                        </div>
                        <div className="bg-surface/50 border border-white/10 rounded-lg p-4">
                            <p className="text-sm text-gray-400 mb-1">Network</p>
                            <p className="text-white font-semibold">Sepolia Testnet</p>
                        </div>
                    </div>
                </div>

                {/* Key Features */}
                <div className="glass-panel p-8 space-y-4">
                    <div className="flex items-center gap-3 mb-4">
                        <Lock className="w-8 h-8 text-cyan-400" />
                        <h2 className="text-3xl font-bold">Key Features</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                                    <span className="text-cyan-400 text-sm">✓</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-white">Privacy-Preserving</h4>
                                    <p className="text-sm text-gray-400">
                                        Your lucky number stays encrypted on-chain
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                                    <span className="text-cyan-400 text-sm">✓</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-white">Provably Fair</h4>
                                    <p className="text-sm text-gray-400">
                                        FHE randomness ensures unbiased results
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                                    <span className="text-cyan-400 text-sm">✓</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-white">Multiple Tiers</h4>
                                    <p className="text-sm text-gray-400">
                                        Choose your risk/reward level
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                                    <span className="text-cyan-400 text-sm">✓</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-white">15 Winners Per Tier</h4>
                                    <p className="text-sm text-gray-400">
                                        Better odds than traditional lotteries
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* External Resources */}
                <div className="glass-panel p-8 space-y-4">
                    <div className="flex items-center gap-3 mb-4">
                        <Book className="w-8 h-8 text-cyan-400" />
                        <h2 className="text-3xl font-bold">Learn More</h2>
                    </div>
                    <div className="space-y-3">
                        <a
                            href="https://docs.zama.ai/fhevm"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-4 bg-surface/50 border border-white/10 rounded-lg hover:border-cyan-500/50 transition-colors group"
                        >
                            <ExternalLink className="w-5 h-5 text-cyan-400" />
                            <div className="flex-1">
                                <p className="font-semibold text-white group-hover:text-cyan-400 transition-colors">
                                    Zama fhEVM Documentation
                                </p>
                                <p className="text-sm text-gray-400">Learn about Fully Homomorphic Encryption</p>
                            </div>
                        </a>
                        <a
                            href="https://sepolia.etherscan.io/address/0x5Cf77281d73554E9003cc3b686d318B1BDBC0209"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-4 bg-surface/50 border border-white/10 rounded-lg hover:border-cyan-500/50 transition-colors group"
                        >
                            <ExternalLink className="w-5 h-5 text-cyan-400" />
                            <div className="flex-1">
                                <p className="font-semibold text-white group-hover:text-cyan-400 transition-colors">
                                    View Contract on Etherscan
                                </p>
                                <p className="text-sm text-gray-400">Explore the smart contract code and transactions</p>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
