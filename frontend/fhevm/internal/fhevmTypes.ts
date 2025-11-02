import type { Eip1193Provider } from "ethers";
import type { FhevmInstance } from "../fhevmTypes";

export type FhevmWindowType = Window & {
  relayerSDK: {
    __initialized__?: boolean;
    initSDK: (options?: FhevmInitSDKOptions) => Promise<boolean>;
    createInstance: (config: FhevmInstanceConfig) => Promise<FhevmInstance>;
    SepoliaConfig: FhevmInstanceConfig;
  };
};

export type FhevmInstanceConfig = {
  network: string | Eip1193Provider;
  publicKey: string;
  publicParams: string;
  aclContractAddress: `0x${string}`;
  inputVerifierContractAddress: `0x${string}`;
  kmsVerifierContractAddress: `0x${string}`;
  // optional chainId for mock
  chainId?: number;
};

export type FhevmInitSDKOptions = { mock?: boolean } | undefined;

export type FhevmLoadSDKType = () => Promise<void>;
export type FhevmInitSDKType = (options?: FhevmInitSDKOptions) => Promise<boolean>;

export function isFhevmWindowType(
  win: unknown,
  trace?: (message?: unknown, ...optionalParams: unknown[]) => void
): win is FhevmWindowType {
  if (typeof win !== "object" || win === null) return false;
  if (!("relayerSDK" in (win as Record<string, unknown>))) return false;
  return true;
}


