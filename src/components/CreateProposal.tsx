"use client";
import { useState } from "react";
import { useCreateProposal, useProposalThreshold, useTokenInfo } from "@/hooks/useGovernX";
import { fmtTokens } from "@/lib/utils";

export function CreateProposal({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const { propose, isPending, isConfirming, isSuccess } = useCreateProposal();
  const { data: threshold } = useProposalThreshold();
  const info = useTokenInfo();

  const canPropose = info.votes >= (threshold ?? 0n);

  const handleSubmit = async () => {
    if (!title.trim()) return;
    const description = body.trim() ? `${title}\n\n${body}` : title;
    try {
      await propose(description);
      setTitle("");
      setBody("");
      setTimeout(() => { setOpen(false); onCreated(); }, 2000);
    } catch {}
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full py-3 rounded-2xl border border-dashed border-blue-500/30 hover:border-blue-500/60 bg-blue-500/5 hover:bg-blue-500/10 text-blue-400 font-medium text-sm transition"
      >
        + Create Proposal
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4 fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-bold">New Proposal</h3>
        <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white text-xl">×</button>
      </div>

      {!canPropose && threshold && (
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-3 text-xs text-yellow-400">
          Need {fmtTokens(threshold)} GVRNX voting power to propose. You have {fmtTokens(info.votes)}.
        </div>
      )}

      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Proposal title"
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500/50"
      />
      <textarea
        value={body}
        onChange={e => setBody(e.target.value)}
        placeholder="Describe your proposal in detail..."
        rows={4}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm resize-none focus:outline-none focus:border-blue-500/50"
      />

      {isSuccess ? (
        <div className="text-center text-green-400 font-medium py-2">✓ Proposal created!</div>
      ) : (
        <button
          onClick={handleSubmit}
          disabled={!title.trim() || !canPropose || isPending || isConfirming}
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold transition"
        >
          {isPending || isConfirming ? "Submitting..." : "Submit Proposal"}
        </button>
      )}
    </div>
  );
}
