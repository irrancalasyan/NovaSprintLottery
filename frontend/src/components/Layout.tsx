import { type ReactNode } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { LotteryScene } from './3d/LotteryScene';
import { Toaster } from 'react-hot-toast';

// Actually, I haven't installed react-router-dom yet. I should probably stick to a simple view switcher or install it.
// Let's use simple state for now to avoid extra deps unless needed, or I can just install it.
// The plan mentioned "Pages", so routing is implied. I'll install react-router-dom in the next step.
// For now, I'll write this assuming I'll install it.

interface LayoutProps {
    children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
    return (
        <div className="min-h-screen relative flex flex-col">
            <LotteryScene />
            <Toaster
                position="bottom-right"
                toastOptions={{
                    style: {
                        background: '#111827',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }
                }}
            />

            <header className="sticky top-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-md">
                <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-8">
                        <h1 className="text-2xl font-bold tracking-tighter">
                            <span className="text-primary">NOVA</span>
                            <span className="text-white">SPRINT</span>
                        </h1>

                        <nav className="hidden md:flex items-center gap-6">
                            <NavLink href="/">Buy Tickets</NavLink>
                            <NavLink href="/my-tickets">My Tickets</NavLink>
                            <NavLink href="/docs">Docs</NavLink>
                        </nav>
                    </div>

                    <ConnectButton
                        accountStatus="address"
                        chainStatus="icon"
                        showBalance={false}
                    />
                </div>
            </header>

            <main className="flex-1 container mx-auto px-4 py-8 relative z-10">
                {children}
            </main>

            <footer className="border-t border-white/10 bg-background/80 backdrop-blur-md py-8">
                <div className="container mx-auto px-4 text-center text-gray-400 text-sm">
                    <p>© 2024 Nova Sprint Lottery. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}

function NavLink({ href, children }: { href: string, children: ReactNode }) {
    const path = window.location.pathname;
    const isActive = path === href;

    return (
        <a
            href={href}
            className={`text-sm font-medium transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-gray-400'
                }`}
        >
            {children}
        </a>
    );
}
