"use client";
import { useAccount } from "wagmi";
import { useTokenInfo, useFaucet, useDelegate } from "@/hooks/useGovernX";
import { fmtTokens, shortAddr } from "@/lib/utils";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export function VotingPower() {
  const { address, isConnected } = useAccount();
  const info = useTokenInfo();
  const faucet = useFaucet();
  const del = useDelegate();

  const isDelegated = info.delegatee !== "0x0000000000000000000000000000000000000000";
  const isSelfDelegated = info.delegatee.toLowerCase() === address?.toLowerCase();

  const handleFaucet = async () => {
    try { await faucet.claim(); info.refetch(); } catch {}
  };
  const handleDelegate = async () => {
    try { await del.delegate(); info.refetch(); } catch {}
  };

  if (!isConnected) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
        <p className="text-slate-400 text-sm mb-3">Connect wallet to participate in governance</p>
        <ConnectButton />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-4">
      <p className="text-xs text-slate-400 uppercase tracking-wider">Your Voting Power</p>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-blue-500/5 border border-blue-500/20 p-3">
          <p className="text-blue-400 font-bold text-lg">{fmtTokens(info.balance)}</p>
          <p className="text-xs text-slate-400">GVRNX Balance</p>
        </div>
        <div className="rounded-xl bg-cyan-500/5 border border-cyan-500/20 p-3">
          <p className="text-cyan-400 font-bold text-lg">{fmtTokens(info.votes)}</p>
          <p className="text-xs text-slate-400">Voting Power</p>
        </div>
      </div>

      {/* Delegation status */}
      {isDelegated ? (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-green-400">✓</span>
          <span className="text-slate-400">
            Delegated to {isSelfDelegated ? <span className="text-green-400">yourself</span> : <span className="text-white font-mono">{shortAddr(info.delegatee)}</span>}
          </span>
        </div>
      ) : (
        <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/5 p-3">
          <p className="text-yellow-400 text-sm font-medium mb-1">Voting power not activated</p>
          <p className="text-xs text-slate-400 mb-3">You must delegate to yourself before your tokens count as votes.</p>
          <button
            onClick={handleDelegate}
            disabled={del.isPending || del.isConfirming}
            className="w-full py-2 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-black font-bold text-sm transition disabled:opacity-50"
          >
            {del.isPending || del.isConfirming ? "Activating..." : "Activate Voting Power"}
          </button>
        </div>
      )}

      {/* Faucet */}
      {!info.hasUsedFaucet && (
        <button
          onClick={handleFaucet}
          disabled={faucet.isPending || faucet.isConfirming}
          className="w-full py-2.5 rounded-xl border border-blue-500/30 hover:border-blue-500/60 bg-blue-500/5 hover:bg-blue-500/10 text-blue-400 font-medium text-sm transition disabled:opacity-50"
        >
          {faucet.isPending || faucet.isConfirming ? "Claiming..." : "Get 1,000 GVRNX from Faucet"}
        </button>
      )}
    </div>
  );
}
