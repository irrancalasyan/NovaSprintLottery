import { bytesToHex, getAddress } from "viem";

/**
 * FHE Encryption Utilities using Zama RelayerSDK
 * Based on NovaEdgeChallenge implementation
 */

type ClearValue = string | number | bigint;

type PublicDecryptPayload = {
  clearValues?: Record<string, ClearValue>;
  values?: Record<string, ClearValue>;
  abiEncodedClearValues?: `0x${string}`;
  abiEncoded?: `0x${string}`;
  decryptionProof?: `0x${string}`;
  proof?: `0x${string}`;
};

type EncryptedInput = {
  add32: (value: number) => void;
  add64: (value: bigint) => void;
  encrypt: () => Promise<{ handles: Uint8Array[]; inputProof: Uint8Array }>;
};

type RelayerInstance = {
  createEncryptedInput: (contractAddress: string, userAddress: string) => EncryptedInput;
  publicDecrypt: (handles: readonly `0x${string}`[]) => Promise<PublicDecryptPayload>;
};

type RelayerSdkModule = {
  initSDK: () => Promise<void>;
  createInstance: (config: Record<string, unknown>) => Promise<RelayerInstance>;
  SepoliaConfig: Record<string, unknown>;
};

declare global {
  interface Window {
    RelayerSDK?: RelayerSdkModule;
    relayerSDK?: RelayerSdkModule;
    ethereum?: any;
    okxwallet?: { provider?: any } & Record<string, any>;
  }
}

let fheInstance: RelayerInstance | null = null;
let initPromise: Promise<RelayerInstance> | null = null;

export function isFheReady(): boolean {
  return fheInstance !== null;
}

export function resetFheInstance(): void {
  fheInstance = null;
  initPromise = null;
}

function getSdk(): RelayerSdkModule {
  if (typeof window === "undefined") {
    throw new Error("FHE SDK can only be initialized in browser environment");
  }

  const sdk = window.RelayerSDK || window.relayerSDK;
  if (!sdk) {
    throw new Error(
      "RelayerSDK not detected. Please ensure the SDK script is included in index.html"
    );
  }
  return sdk;
}

function getProvider(): unknown {
  if (typeof window === "undefined") return null;
  return window.ethereum || window.okxwallet?.provider || window.okxwallet || null;
}

export async function ensureFheInstance(): Promise<RelayerInstance> {
  if (fheInstance) return fheInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const provider = getProvider();
      if (!provider) {
        throw new Error("Wallet provider not found. Please connect your wallet first");
      }

      const sdk = getSdk();
      const { initSDK, createInstance, SepoliaConfig } = sdk;

      console.log("🔐 Initializing Zama FHE SDK...");
      await initSDK();

      fheInstance = await createInstance({
        ...SepoliaConfig,
        network: provider,
      });

      console.log("✅ FHE SDK initialized successfully");
      return fheInstance;
    } catch (err) {
      console.error("❌ Failed to initialize FHE SDK:", err);
      fheInstance = null;
      initPromise = null;
      throw err;
    }
  })();

  return initPromise;
}

/**
 * Generate a random lucky number (1-1,000,000)
 */
export function generateLuckyNumber(): number {
  return Math.floor(Math.random() * 1000000) + 1;
}

/**
 * Encrypt a lucky number using Zama FHE
 *
 * @param luckyNumber - The number to encrypt (1-1,000,000)
 * @param contractAddress - The lottery contract address
 * @param userAddress - The user's wallet address
 * @returns Encrypted handle and proof
 */
export async function encryptLuckyNumber(params: {
  luckyNumber: number;
  contractAddress: string;
  userAddress: string;
}): Promise<{
  handle: `0x${string}`;
  proof: `0x${string}`;
}> {
  const { luckyNumber, contractAddress, userAddress } = params;

  console.log("🔐 Encrypting lucky number:", luckyNumber);

  const instance = await ensureFheInstance();
  const contract = getAddress(contractAddress);
  const input = instance.createEncryptedInput(contract, getAddress(userAddress));

  // Add the lucky number as 32-bit encrypted value
  input.add32(luckyNumber);

  const { handles, inputProof } = await input.encrypt();

  if (!handles.length) {
    throw new Error("FHE SDK did not return valid handles");
  }

  const result = {
    handle: bytesToHex(handles[0]) as `0x${string}`,
    proof: bytesToHex(inputProof) as `0x${string}`
  };

  console.log("✅ Lucky number encrypted successfully");
  console.log("   Handle length:", result.handle.length);
  console.log("   Proof length:", result.proof.length);

  return result;
}

/**
 * Decrypt encrypted handles (for debugging/admin purposes)
 */
export async function publicDecryptHandles(handles: readonly `0x${string}`[]) {
  if (!handles.length) {
    throw new Error("No handles to decrypt");
  }

  const instance = await ensureFheInstance();
  const result = await instance.publicDecrypt(handles);

  const clearValueMap = result?.clearValues || result?.values || {};
  const abiEncoded = (result?.abiEncodedClearValues || result?.abiEncoded || "0x") as `0x${string}`;
  const proof = (result?.decryptionProof || result?.proof || "0x") as `0x${string}`;

  const clearValues = handles.map((handle) => {
    const value = clearValueMap?.[handle];
    if (typeof value === "bigint") return value;
    if (typeof value === "number") return BigInt(value);
    if (typeof value === "string") {
      try {
        return BigInt(value);
      } catch {
        return 0n;
      }
    }
    return 0n;
  });

  return {
    abiEncoded,
    proof,
    clearValues,
  };
}
