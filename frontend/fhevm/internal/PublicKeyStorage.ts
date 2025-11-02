import { JsonRpcProvider } from "ethers";

export async function publicKeyStorageGet(aclAddress: `0x${string}`) {
  // Fetch public key and params directly from the relayer RPC via fhevm_relayer_metadata
  // In this minimal copy we fetch from the local hardhat node metadata when available
  const provider = new JsonRpcProvider("http://localhost:8545");
  try {
    const metadata = await provider.send("fhevm_relayer_metadata", []);
    return {
      publicKey: metadata.PublicKey,
      publicParams: metadata.PublicParams2048,
    };
  } finally {
    provider.destroy();
  }
}

export async function publicKeyStorageSet(
  _aclAddress: `0x${string}`,
  _publicKey: string,
  _publicParams: string
) {
  // No-op in this minimal implementation (memory-only)
  return;
}


