"use client";

import { ethers } from "ethers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { SatisSurveyABI } from "@/abi/SatisSurveyABI";
import { SatisSurveyAddresses } from "@/abi/SatisSurveyAddresses";

export const useSatisSurvey = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  eip1193Provider: ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: React.RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: React.RefObject<(ethersSigner: ethers.JsonRpcSigner | undefined) => boolean>;
}) => {
  const {
    instance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  } = parameters;

  type ContractInfo = { address?: `0x${string}`; chainId?: number; chainName?: string; abi: typeof SatisSurveyABI.abi };

  function getContractByChainId(chainId: number | undefined): ContractInfo {
    const abi = SatisSurveyABI.abi;
    if (!chainId) return { abi };
    const entry = SatisSurveyAddresses[chainId.toString() as keyof typeof SatisSurveyAddresses] as
      | (typeof SatisSurveyAddresses)[keyof typeof SatisSurveyAddresses]
      | undefined;
    if (!entry || typeof entry !== "object" || !("address" in entry) || entry.address === ethers.ZeroAddress) {
      return { abi, chainId };
    }
    return { address: entry.address as `0x${string}`, chainId: entry.chainId ?? chainId, chainName: entry.chainName, abi };
  }

  const [avgHandle, setAvgHandle] = useState<string | undefined>(undefined);
  const [clearAvg, setClearAvg] = useState<string | bigint | boolean | undefined>(undefined);
  const [histHandles, setHistHandles] = useState<(string | undefined)[]>([undefined, undefined, undefined, undefined, undefined]);
  const [totalCount, setTotalCount] = useState<number | undefined>(undefined);
  const [message, setMessage] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const clearAvgRef = useRef<{ handle: string; clear: string | bigint | boolean } | undefined>(undefined);
  const surveyRef = useRef<ContractInfo | undefined>(undefined);
  const isRefreshingRef = useRef<boolean>(false);
  const isSubmittingRef = useRef<boolean>(false);
  const isDecryptingRef = useRef<boolean>(false);

  const isDeployed = useMemo(() => {
    const c = getContractByChainId(chainId);
    surveyRef.current = c;
    const hasAddress = Boolean(c.address) && c.address !== ethers.ZeroAddress;
    if (!hasAddress && typeof chainId === "number") {
      setMessage(`⚠️ Contract not found on Chain ID ${chainId}. Please deploy the contract first.`);
    }
    return typeof chainId === "number" ? hasAddress : true;
  }, [chainId]);

  const canRefresh = useMemo(() => surveyRef.current?.address && ethersReadonlyProvider && !isRefreshing, [ethersReadonlyProvider, isRefreshing]);
  const canSubmit = useMemo(() => surveyRef.current?.address && instance && ethersSigner && !isSubmitting, [instance, ethersSigner, isSubmitting]);
  const canDecryptAvg = useMemo(
    () => surveyRef.current?.address && instance && ethersSigner && avgHandle && avgHandle !== ethers.ZeroHash && avgHandle !== clearAvgRef.current?.handle && !isDecrypting,
    [avgHandle, instance, ethersSigner, isDecrypting]
  );
  const isAvgDecrypted = avgHandle && avgHandle === clearAvgRef.current?.handle;

  const refreshAll = useCallback(() => {
    if (isRefreshingRef.current) return;
    if (!surveyRef.current?.address || !ethersReadonlyProvider) {
      setAvgHandle(undefined);
      setHistHandles([undefined, undefined, undefined, undefined, undefined]);
      setTotalCount(undefined);
      return;
    }

    isRefreshingRef.current = true;
    setIsRefreshing(true);

    const thisChainId = chainId;
    const thisAddr = surveyRef.current.address;
    const contract = new ethers.Contract(thisAddr, surveyRef.current.abi, ethersReadonlyProvider);

    Promise.all([
      contract.getAverage(),
      contract.getHistogram(),
      contract.totalCount(),
    ])
      .then(([avg, hist, count]: [string, string[], bigint]) => {
        if (!sameChain.current(thisChainId) || thisAddr !== surveyRef.current?.address) return;
        setAvgHandle(avg);
        setHistHandles([hist[0], hist[1], hist[2], hist[3], hist[4]]);
        setTotalCount(Number(count));
      })
      .finally(() => {
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      });
  }, [ethersReadonlyProvider, sameChain, chainId]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const refreshAverage = useCallback(() => {
    if (!surveyRef.current?.address || !ethersReadonlyProvider) return;
    setIsRefreshing(true);
    const thisChainId = chainId;
    const thisAddr = surveyRef.current.address;
    const c = new ethers.Contract(thisAddr, surveyRef.current.abi, ethersReadonlyProvider);
    c.getAverage()
      .then((h: string) => {
        if (!sameChain.current(thisChainId) || thisAddr !== surveyRef.current?.address) return;
        setAvgHandle(h);
      })
      .finally(() => setIsRefreshing(false));
  }, [ethersReadonlyProvider, sameChain, chainId]);

  const decryptAverage = useCallback(() => {
    if (isRefreshingRef.current || isDecryptingRef.current) return;
    if (!surveyRef.current?.address || !instance || !ethersSigner) return;
    if (!avgHandle) {
      setClearAvg(undefined);
      clearAvgRef.current = undefined;
      return;
    }
    if (avgHandle === ethers.ZeroHash) {
      setClearAvg(BigInt(0));
      clearAvgRef.current = { handle: avgHandle, clear: BigInt(0) };
      return;
    }

    const thisChainId = chainId;
    const thisAddr = surveyRef.current.address;
    const thisHandle = avgHandle;
    const thisSigner = ethersSigner;
    isDecryptingRef.current = true;
    setIsDecrypting(true);
    setMessage("🔓 Starting decryption process...");

    const run = async () => {
      const isStale = () => thisAddr !== surveyRef.current?.address || !sameChain.current(thisChainId) || !sameSigner.current(thisSigner);
      try {
        const sig = await FhevmDecryptionSignature.loadOrSign(
          instance,
          [thisAddr as `0x${string}`],
          thisSigner,
          fhevmDecryptionSignatureStorage
        );
        if (!sig) { setMessage("❌ Unable to create decryption signature. Please try again."); return; }
        if (isStale()) { setMessage("⏸️ Decryption cancelled - state changed."); return; }
        setMessage("🔐 Decrypting encrypted data...");
        const res = await instance.userDecrypt(
          [{ handle: thisHandle, contractAddress: thisAddr }],
          sig.privateKey,
          sig.publicKey,
          sig.signature,
          sig.contractAddresses,
          sig.userAddress,
          sig.startTimestamp,
          sig.durationDays
        );
        if (isStale()) { setMessage("⏸️ Decryption cancelled - state changed."); return; }
        const handleKey = thisHandle as `0x${string}`;
        setClearAvg(res[handleKey]);
        clearAvgRef.current = { handle: thisHandle, clear: res[handleKey] };
        setMessage("✅ Average successfully decrypted!");
      } finally {
        isDecryptingRef.current = false;
        setIsDecrypting(false);
      }
    };
    run();
  }, [avgHandle, chainId, ethersSigner, fhevmDecryptionSignatureStorage, instance, sameChain, sameSigner]);

  const submit = useCallback((value: number) => {
    if (isSubmittingRef.current) return;
    if (!surveyRef.current?.address || !instance || !ethersSigner) return;
    if (value < 1 || value > 5) { setMessage("⚠️ Please select a score between 1 and 5."); return; }

    const thisChainId = chainId;
    const thisAddr = surveyRef.current.address;
    const thisSigner = ethersSigner;
    const c = new ethers.Contract(thisAddr, surveyRef.current.abi, thisSigner);

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setMessage("🔒 Encrypting your score securely...");

    const run = async () => {
      const isStale = () => thisAddr !== surveyRef.current?.address || !sameChain.current(thisChainId) || !sameSigner.current(thisSigner);
      try {
        await new Promise((r) => setTimeout(r, 100));
        const userAddr = await thisSigner.getAddress();
        const input = instance.createEncryptedInput(thisAddr, userAddr);
        input.add32(value);
        const enc = await input.encrypt();
        if (isStale()) { setMessage("⏸️ Submission cancelled - state changed."); return; }
        setMessage("📤 Submitting encrypted score to blockchain...");
        const tx: ethers.TransactionResponse = await c.submitScore(enc.handles[0], enc.inputProof);
        setMessage(`⏳ Waiting for transaction confirmation... (${tx.hash.slice(0, 10)}...)`);
        await tx.wait();
        if (isStale()) { setMessage("⏸️ Submission cancelled - state changed."); return; }
        setMessage("✅ Score submitted successfully! Refreshing statistics...");
        refreshAll();
      } catch (e) {
        setMessage(`❌ Submission failed: ${e instanceof Error ? e.message : String(e)}`);
      } finally {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    };
    run();
  }, [chainId, ethersSigner, instance, sameChain, sameSigner, refreshAll]);

  return {
    contractAddress: surveyRef.current?.address,
    isDeployed,
    canSubmit: Boolean(canSubmit),
    canRefresh: Boolean(canRefresh),
    canDecryptAvg: Boolean(canDecryptAvg),
    submit,
    refreshAverage,
    decryptAverage,
    isSubmitting,
    isRefreshing,
    isDecrypting,
    message,
    avgHandle,
    clearAvg,
    isAvgDecrypted: Boolean(isAvgDecrypted),
    histHandles,
    totalCount,
  };
};


