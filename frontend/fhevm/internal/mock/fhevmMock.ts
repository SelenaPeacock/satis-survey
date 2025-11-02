import { JsonRpcProvider, Contract } from "ethers";
import { MockFhevmInstance } from "@fhevm/mock-utils";

export async function fhevmMockCreateInstance(parameters: {
  rpcUrl: string;
  chainId: number;
  metadata: { ACLAddress: `0x${string}`; InputVerifierAddress: `0x${string}`; KMSVerifierAddress: `0x${string}` };
}) {
  const { rpcUrl, chainId, metadata } = parameters;
  const provider = new JsonRpcProvider(rpcUrl);
  // 通过 KMSVerifier 的 eip712Domain() 读取网关链参数与 Decryption 合约地址
  const kmsDomainAbi = [
    "function eip712Domain() view returns (uint256 fields, string name, string version, uint256 chainId, address verifyingContract, bytes32 salt, bytes32 extension)"
  ];
  const inputDomainAbi = kmsDomainAbi;
  const kms = new Contract(metadata.KMSVerifierAddress, kmsDomainAbi, provider);
  const domain = await kms.eip712Domain();
  const gatewayChainId = Number(domain.chainId);
  const gatewayDecryptionAddress: `0x${string}` = domain.verifyingContract as `0x${string}`;
  const inputVerifier = new Contract(metadata.InputVerifierAddress, inputDomainAbi, provider);
  const inputDomain = await inputVerifier.eip712Domain();
  const gatewayInputVerificationAddress: `0x${string}` = inputDomain.verifyingContract as `0x${string}`;
  const instance = await MockFhevmInstance.create(provider as any, provider, {
    verifyingContractAddressDecryption: gatewayDecryptionAddress,
    verifyingContractAddressInputVerification: gatewayInputVerificationAddress,
    kmsContractAddress: metadata.KMSVerifierAddress,
    inputVerifierContractAddress: metadata.InputVerifierAddress,
    aclContractAddress: metadata.ACLAddress,
    chainId,
    gatewayChainId,
  }, {
    inputVerifierProperties: {},
    kmsVerifierProperties: {},
  });
  return instance as unknown as import("../../fhevmTypes").FhevmInstance;
}


