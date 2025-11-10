"use client";

import { useState } from "react";
import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useSatisSurvey } from "@/hooks/useSatisSurvey";
import { errorNotDeployed } from "./ErrorNotDeployed";

// Main survey component with FHEVM integration
export const SatisSurveyDemo = () => {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const { instance: fhevmInstance, status: fhevmStatus, error: fhevmError } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const survey = useSatisSurvey({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [score, setScore] = useState<number>(5);

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 p-8">
        <div className="text-center space-y-4">
          <div className="text-6xl mb-4">🔐</div>
          <h1 className="text-4xl font-bold gradient-text mb-2">
            Welcome to SatisSurvey
          </h1>
          <p className="text-xl text-gray-700 max-w-md">
            A secure and anonymous satisfaction survey platform powered by Zama FHEVM
          </p>
          <p className="text-base text-gray-600">
            Connect your wallet to get started with encrypted voting
          </p>
        </div>
        <button className="btn-gradient text-lg px-8 py-4" disabled={isConnected} onClick={connect}>
          🦊 Connect MetaMask Wallet
        </button>
      </div>
    );
  }

  if (survey.isDeployed === false) {
    return errorNotDeployed(chainId);
  }

  return (
    <div className="grid w-full gap-6 max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="col-span-full px-8 py-6 bg-white rounded-2xl card-shadow" style={{
        background: 'linear-gradient(135deg, #fbbf24 0%, #10b981 50%, #a855f7 100%)'
      }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-bold text-3xl text-white mb-1">🔒 SatisSurvey</h1>
            <p className="text-white text-opacity-90">Powered by Zama FHEVM — Fully Homomorphic Encryption</p>
          </div>
          <div className="badge" style={{ background: 'rgba(255,255,255,0.3)', color: 'white', padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
            🟢 Connected
          </div>
        </div>
      </div>

      {/* Wallet Info Card */}
      <div className="col-span-full px-8 py-6 rounded-2xl bg-white card-shadow">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">👛</span>
          <h2 className="text-2xl font-bold text-gray-800">Wallet & Network</h2>
        </div>
        <div className="space-y-3 pl-12">
          {renderInfoItem("Network Chain ID", chainId, "🌐")}
          {renderInfoItem(
            "Connected Accounts",
            accounts ? (accounts.length === 0 ? "No accounts detected" : `${accounts.length} account(s) connected • ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`) : "No accounts available",
            "👤"
          )}
          {renderInfoItem("Active Signer", ethersSigner ? `${ethersSigner.address.slice(0, 10)}...${ethersSigner.address.slice(-8)}` : "No signer available", "✍️")}
        </div>
      </div>

      {/* FHEVM Status Card */}
      <div className="col-span-full px-8 py-6 rounded-2xl bg-white card-shadow">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">🔐</span>
          <h2 className="text-2xl font-bold text-gray-800">Encryption Engine Status</h2>
        </div>
        <div className="space-y-3 pl-12">
          {renderInfoItem("FHEVM Instance", fhevmInstance ? "✅ Ready" : "⏳ Initializing", "⚙️")}
          {renderInfoItem("Connection Status", fhevmStatus, "📡")}
          {fhevmError && renderInfoItem("Error Details", fhevmError, "⚠️")}
        </div>
      </div>

      {/* Submit Score Card */}
      <div className="col-span-full px-8 py-6 rounded-2xl bg-white card-shadow">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">⭐</span>
          <h2 className="text-2xl font-bold text-gray-800">Submit Your Satisfaction Score</h2>
        </div>
        <div className="pl-12 space-y-4">
          <p className="text-gray-600 mb-4">
            Rate your satisfaction level from 1 to 5. Your response is encrypted and completely anonymous!
          </p>
          <div className="flex items-center gap-4">
            <label className="text-gray-700 font-semibold">Your Rating:</label>
            <select
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
              className="input-modern text-lg font-semibold"
              style={{ width: '120px' }}
            >
              {[1, 2, 3, 4, 5].map((s) => (
                <option key={s} value={s}>
                  {s} {'⭐'.repeat(s)}
                </option>
              ))}
            </select>
            <button className="btn-yellow" disabled={!survey.canSubmit} onClick={() => survey.submit(score)}>
              {survey.isSubmitting ? "🔄 Submitting..." : "🔒 Submit Encrypted Score"}
            </button>
          </div>
          {survey.message && (
            <div className="mt-4 p-4 bg-green-50 border-l-4 border-green-500 rounded-r-lg">
              <p className="text-green-800 font-medium">✅ {survey.message}</p>
            </div>
          )}
        </div>
      </div>

      {/* Average Results Card */}
      <div className="col-span-full px-8 py-6 rounded-2xl bg-white card-shadow">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">📊</span>
          <h2 className="text-2xl font-bold text-gray-800">Average Score</h2>
        </div>
        <div className="pl-12 space-y-4">
          <p className="text-gray-600">
            The average score is computed on encrypted data and can be decrypted for viewing.
          </p>
          {renderInfoItem("Encrypted Average Handle", survey.avgHandle || "Not available yet", "🔐")}
          {survey.isAvgDecrypted && survey.clearAvg !== undefined && (
            <div className="mt-4 p-6 bg-gradient-to-r from-yellow-50 to-green-50 rounded-xl border-2 border-green-300">
              <p className="text-lg font-semibold text-gray-700 mb-2">Decrypted Average Score:</p>
              <p className="text-5xl font-bold text-green-600">{formatAverage(survey.clearAvg)} ⭐</p>
            </div>
          )}
          {!survey.isAvgDecrypted && (
            <div className="mt-4 p-4 bg-purple-50 rounded-xl">
              <p className="text-purple-800">🔒 Average is still encrypted. Click the button below to decrypt.</p>
            </div>
          )}
          <div className="flex items-center gap-4 mt-4">
            <button className="btn-green" disabled={!survey.canRefresh} onClick={survey.refreshAverage}>
              {survey.canRefresh ? "🔄 Refresh Average Handle" : "⏳ Unavailable"}
            </button>
            <button className="btn-purple" disabled={!survey.canDecryptAvg} onClick={survey.decryptAverage}>
              {survey.canDecryptAvg ? "🔓 Decrypt Average" : survey.isDecrypting ? "⏳ Decrypting..." : "⏸️ Cannot Decrypt Yet"}
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Card */}
      <div className="col-span-full px-8 py-6 rounded-2xl bg-white card-shadow">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">📈</span>
          <h2 className="text-2xl font-bold text-gray-800">Survey Statistics</h2>
        </div>
        <div className="pl-12 space-y-4">
          {renderInfoItem("Total Responses", survey.totalCount !== undefined ? `${survey.totalCount} votes submitted` : "Loading...", "📝")}
          <div className="mt-4">
            <p className="font-semibold text-gray-700 mb-3">🔐 Encrypted Histogram (Score Distribution 1-5):</p>
            <div className="grid gap-2">
              {survey.histHandles.map((h, i) => (
                <div key={i} className="p-3 bg-gradient-to-r from-purple-50 to-yellow-50 rounded-lg border border-purple-200">
                  <p className="font-mono text-sm text-gray-800">
                    <span className="font-bold text-purple-700">{'⭐'.repeat(i + 1)} Score {i + 1}:</span>{' '}
                    <span className="text-gray-600">{h || "No data yet"}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function renderInfoItem(label: string, value: unknown, icon?: string) {
  let displayValue: string;
  if (typeof value === "boolean") displayValue = value ? "Yes" : "No";
  else if (typeof value === "string" || typeof value === "number") displayValue = String(value);
  else if (typeof value === "bigint") displayValue = String(value);
  else if (value === null) displayValue = "Not available";
  else if (value === undefined) displayValue = "Not available";
  else if (value instanceof Error) displayValue = value.message;
  else displayValue = JSON.stringify(value);
  
  return (
    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      {icon && <span className="text-xl">{icon}</span>}
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
        <p className="font-mono text-base font-semibold text-gray-900 break-all">{displayValue}</p>
      </div>
    </div>
  );
}

function formatAverage(value: unknown): string {
  if (typeof value === "number") return value.toFixed(2);
  if (typeof value === "bigint") {
    const n = Number(value);
    return Number.isFinite(n) ? n.toFixed(2) : value.toString();
  }
  if (typeof value === "string") {
    const n = Number(value);
    return Number.isFinite(n) ? n.toFixed(2) : value;
  }
  if (typeof value === "boolean") return value ? "1.00" : "0.00";
  return "N/A";
}


