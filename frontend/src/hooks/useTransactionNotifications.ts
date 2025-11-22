import { useCallback, useState } from 'react';
import { usePublicClient } from 'wagmi';

export type TxNotification = {
    id: string;
    type: 'pending' | 'success' | 'error';
    message: string;
    txHash?: `0x${string}`;
};

type TrackOptions = {
    pendingMessage?: string;
    successMessage?: string;
    errorMessage?: string;
    onSuccess?: () => void;
};

export function useTransactionNotifications() {
    const publicClient = usePublicClient();
    const [notifications, setNotifications] = useState<TxNotification[]>([]);

    const removeNotification = useCallback((id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, []);

    const pushNotification = useCallback((notification: TxNotification, autoDismiss = true) => {
        setNotifications((prev) => [...prev, notification]);
        if (autoDismiss) {
            setTimeout(() => removeNotification(notification.id), 8000);
        }
    }, [removeNotification]);

    const trackTransaction = useCallback(async (hash: `0x${string}`, options: TrackOptions = {}) => {
        if (!publicClient) {
            pushNotification({
                id: `error-${Date.now()}`,
                type: 'error',
                message: options.errorMessage || 'Unable to connect to network',
                txHash: hash,
            });
            return;
        }

        const pendingId = `pending-${hash}`;
        pushNotification({
            id: pendingId,
            type: 'pending',
            message: options.pendingMessage || 'Transaction pending...',
            txHash: hash,
        }, false);

        try {
            const receipt = await publicClient.waitForTransactionReceipt({ hash });
            removeNotification(pendingId);

            const success = receipt.status === 'success';
            const finalId = `${success ? 'success' : 'error'}-${hash}-${Date.now()}`;
            pushNotification({
                id: finalId,
                type: success ? 'success' : 'error',
                message: success
                    ? options.successMessage || 'Transaction confirmed'
                    : options.errorMessage || 'Transaction failed',
                txHash: hash,
            });

            if (success) {
                options.onSuccess?.();
            }
        } catch (error) {
            removeNotification(pendingId);
            pushNotification({
                id: `error-${hash}-${Date.now()}`,
                type: 'error',
                message: options.errorMessage || 'Transaction failed',
                txHash: hash,
            });
        }
    }, [publicClient, pushNotification, removeNotification]);

    const notifyError = useCallback((message: string) => {
        pushNotification({
            id: `error-${Date.now()}`,
            type: 'error',
            message,
        });
    }, [pushNotification]);

    return {
        notifications,
        trackTransaction,
        removeNotification,
        notifyError,
    };
}
