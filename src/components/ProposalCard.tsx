"use client";
import { useState } from "react";
import { type Proposal, STATE_COLORS } from "@/lib/contracts";
import { getStateName, fmtTokens, votePct, extractTitle, extractBody, shortAddr } from "@/lib/utils";
import { VoteModal } from "./VoteModal";
import { useHasVoted } from "@/hooks/useGovernX";
import { useAccount } from "wagmi";

export function ProposalCard({ proposal, onRefresh }: { proposal: Proposal; onRefresh: () => void }) {
  const [showModal, setShowModal] = useState(false);
  const { isConnected } = useAccount();
  const { data: hasVoted } = useHasVoted(proposal.id);

  const stateName = getStateName(proposal.state);
  const total = proposal.forVotes + proposal.againstVotes + proposal.abstainVotes;
  const forPct     = votePct(proposal.forVotes, total);
  const againstPct = votePct(proposal.againstVotes, total);
  const abstainPct = votePct(proposal.abstainVotes, total);
  const title = extractTitle(proposal.description);
  const body  = extractBody(proposal.description);

  return (
    <>
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] hover:border-white/20 transition-all p-5 space-y-4 fade-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-semibold text-base leading-snug truncate">{title}</h3>
            {body && <p className="text-slate-400 text-xs mt-1 line-clamp-2">{body}</p>}
          </div>
          <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-bold border ${STATE_COLORS[stateName] ?? ""}`}>
            {stateName}
          </span>
        </div>

        {/* Vote bars */}
        <div className="space-y-2">
          {/* For */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-green-400 font-medium">For</span>
              <span className="text-slate-400">{fmtTokens(proposal.forVotes)} ({forPct}%)</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${forPct}%` }} />
            </div>
          </div>
          {/* Against */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-red-400 font-medium">Against</span>
              <span className="text-slate-400">{fmtTokens(proposal.againstVotes)} ({againstPct}%)</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-red-500 rounded-full transition-all duration-500" style={{ width: `${againstPct}%` }} />
            </div>
          </div>
          {/* Abstain */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400 font-medium">Abstain</span>
              <span className="text-slate-500">{fmtTokens(proposal.abstainVotes)} ({abstainPct}%)</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-slate-500 rounded-full transition-all duration-500" style={{ width: `${abstainPct}%` }} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs text-slate-500">
            by {shortAddr(proposal.proposer)} · ends block #{proposal.voteEnd.toString()}
          </span>
          {proposal.state === 1 && isConnected && (
            hasVoted ? (
              <span className="text-xs text-green-400 font-medium">✓ Voted</span>
            ) : (
              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition"
              >
                Vote
              </button>
            )
          )}
        </div>
      </div>

      {showModal && (
        <VoteModal
          proposal={proposal}
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); onRefresh(); }}
        />
      )}
    </>
  );
}
