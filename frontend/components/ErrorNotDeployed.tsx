export function errorNotDeployed(chainId: number | undefined) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 p-8 max-w-2xl mx-auto">
      <div className="w-full px-8 py-10 bg-white rounded-2xl card-shadow text-center">
        <div className="text-6xl mb-6">⚠️</div>
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          Contract Not Deployed
        </h2>
        <p className="text-xl text-gray-600 mb-6">
          The SatisSurvey smart contract is not deployed on the current blockchain network
          {chainId ? ` (Chain ID: ${chainId})` : ""}.
        </p>
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r-xl text-left">
          <p className="font-semibold text-yellow-800 mb-3">📋 To resolve this issue:</p>
          <ol className="list-decimal list-inside space-y-2 text-yellow-700">
            <li>Deploy the backend smart contract to your target network</li>
            <li>Run the <code className="bg-yellow-100 px-2 py-1 rounded font-mono text-sm">frontend genabi</code> command</li>
            <li>Refresh this page to connect to the deployed contract</li>
          </ol>
        </div>
        <div className="mt-6 text-sm text-gray-500">
          💡 Make sure you're connected to the correct blockchain network in MetaMask
        </div>
      </div>
    </div>
  );
}


