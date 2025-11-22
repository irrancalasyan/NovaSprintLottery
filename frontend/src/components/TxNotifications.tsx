import type { TxNotification } from '../hooks/useTransactionNotifications';

interface TxNotificationsProps {
    notifications: TxNotification[];
    onDismiss: (id: string) => void;
}

export function TxNotifications({ notifications, onDismiss }: TxNotificationsProps) {
    if (!notifications.length) return null;

    const getStyles = (type: TxNotification['type']) => {
        switch (type) {
            case 'success':
                return 'border-emerald-500/40 bg-emerald-900/80 text-emerald-100';
            case 'error':
                return 'border-red-500/40 bg-red-900/80 text-red-100';
            default:
                return 'border-cyan-400/40 bg-cyan-900/70 text-cyan-100';
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[60] flex flex-col gap-3 max-w-sm">
            {notifications.map((notif) => (
                <div
                    key={notif.id}
                    className={`rounded-xl border backdrop-blur p-4 text-sm shadow-lg shadow-black/40 animate-in slide-in-from-right-5 fade-in duration-300 ${getStyles(notif.type)}`}
                >
                    <div className="flex items-start gap-3">
                        <div className="text-lg">
                            {notif.type === 'success' ? '✓' : notif.type === 'error' ? '✕' : '⋯'}
                        </div>
                        <div className="flex-1">
                            <p className="font-semibold leading-tight">{notif.message}</p>
                            {notif.txHash && (
                                <a
                                    href={`https://sepolia.etherscan.io/tx/${notif.txHash}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs underline opacity-80 hover:opacity-100 mt-1 inline-block"
                                >
                                    View on Etherscan ↗
                                </a>
                            )}
                        </div>
                        <button
                            onClick={() => onDismiss(notif.id)}
                            className="text-current opacity-60 hover:opacity-100 transition-opacity"
                            aria-label="Close notification"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
