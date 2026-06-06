"use client";
import { useState } from "react";
import { type Proposal } from "@/lib/contracts";
import { useVote } from "@/hooks/useGovernX";
import { useTokenInfo } from "@/hooks/useGovernX";
import { fmtTokens } from "@/lib/utils";

const VOTE_OPTIONS = [
  { label: "For",     value: 1 as const, color: "border-green-500 bg-green-500/10 text-green-400 hover:bg-green-500/20" },
  { label: "Against", value: 0 as const, color: "border-red-500 bg-red-500/10 text-red-400 hover:bg-red-500/20" },
  { label: "Abstain", value: 2 as const, color: "border-slate-500 bg-slate-500/10 text-slate-400 hover:bg-slate-500/20" },
] as const;

export function VoteModal({ proposal, onClose, onSuccess }: {
  proposal: Proposal;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [selected, setSelected] = useState<0 | 1 | 2 | null>(null);
  const [reason, setReason] = useState("");
  const { castVote, isPending, isConfirming, isSuccess } = useVote();
  const info = useTokenInfo();

  const handleVote = async () => {
    if (selected === null) return;
    try {
      await castVote(proposal.id, selected, reason || undefined);
      setTimeout(onSuccess, 1500);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d1117] p-6 space-y-5 fade-in">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-white font-bold text-lg">Cast Vote</h3>
            <p className="text-slate-400 text-sm mt-0.5">Your power: <span className="text-blue-400 font-medium">{fmtTokens(info.votes)} GVRNX</span></p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
        </div>

        <p className="text-slate-300 text-sm bg-white/5 rounded-xl p-3 line-clamp-3">{proposal.description.split("\n")[0]}</p>

        <div className="grid grid-cols-3 gap-2">
          {VOTE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setSelected(opt.value)}
              className={`py-3 rounded-xl border font-semibold text-sm transition ${opt.color} ${selected === opt.value ? "ring-2 ring-white/30 scale-105" : "opacity-70 hover:opacity-100"}`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Add a reason (optional)..."
          rows={2}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 resize-none focus:outline-none focus:border-blue-500/50"
        />

        {isSuccess ? (
          <div className="text-center text-green-400 font-medium py-2">✓ Vote submitted!</div>
        ) : (
          <button
            onClick={handleVote}
            disabled={selected === null || isPending || isConfirming}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold transition"
          >
            {isPending || isConfirming ? "Confirming..." : selected === null ? "Select a vote" : `Vote ${["Against","For","Abstain"][selected]}`}
          </button>
        )}
      </div>
    </div>
  );
}
