"use client";
import { useProposals } from "@/hooks/useGovernX";
import { ProposalCard } from "./ProposalCard";
import { CreateProposal } from "./CreateProposal";
import { useAccount } from "wagmi";

export function ProposalList() {
  const { proposals, loading, refetch } = useProposals();
  const { isConnected } = useAccount();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Proposals</h2>
          <p className="text-slate-400 text-sm">{proposals.length} total</p>
        </div>
        <button onClick={refetch} className="text-xs text-slate-500 hover:text-slate-300 transition px-3 py-1.5 rounded-lg border border-white/10 hover:border-white/20">
          Refresh
        </button>
      </div>

      {isConnected && <CreateProposal onCreated={refetch} />}

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.02] h-32 animate-pulse" />
          ))}
        </div>
      ) : proposals.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <p className="text-4xl mb-3">🏛</p>
          <p className="font-medium">No proposals yet.</p>
          <p className="text-sm mt-1">Be the first to create one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {proposals.map(p => (
            <ProposalCard key={p.id.toString()} proposal={p} onRefresh={refetch} />
          ))}
        </div>
      )}
    </div>
  );
}
