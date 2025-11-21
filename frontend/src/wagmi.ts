import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
    appName: 'Nova Sprint Lottery',
    projectId: 'YOUR_PROJECT_ID',
    chains: [sepolia],
    ssr: true,
});
