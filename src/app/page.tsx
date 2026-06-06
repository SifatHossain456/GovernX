import { VotingPower } from "@/components/VotingPower";
import { ProposalList } from "@/components/ProposalList";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-900/15 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 py-10">
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300 text-sm font-medium mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Base Sepolia · ERC20Votes + Governor + Timelock
          </div>
          <h1 className="text-5xl font-black text-white tracking-tight">
            Govern<span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">X</span>
          </h1>
          <p className="text-slate-400 mt-2 text-lg max-w-md mx-auto">
            Decentralized governance. Propose. Vote. Execute.
          </p>
        </div>

        {/* Info chips */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {[
            { label: "Voting Period", value: "~100 blocks" },
            { label: "Quorum", value: "4% of supply" },
            { label: "Timelock", value: "10 seconds" },
            { label: "Threshold", value: "1,000 GVRNX" },
          ].map(({ label, value }) => (
            <div key={label} className="px-4 py-2 rounded-xl border border-white/10 bg-white/[0.03] text-center">
              <p className="text-white font-semibold text-sm">{value}</p>
              <p className="text-slate-500 text-xs">{label}</p>
            </div>
          ))}
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
          {/* Sidebar */}
          <div className="space-y-4">
            <VotingPower />
            {/* How it works */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-3">How Governance Works</p>
              <ol className="space-y-2.5 text-sm">
                {[
                  { step: "1", text: "Get GVRNX from faucet" },
                  { step: "2", text: "Delegate to activate voting power" },
                  { step: "3", text: "Create or vote on proposals" },
                  { step: "4", text: "Passed proposals queue to timelock" },
                  { step: "5", text: "Execute after 10s delay" },
                ].map(({ step, text }) => (
                  <li key={step} className="flex gap-3">
                    <span className="w-5 h-5 rounded-full bg-blue-600/20 text-blue-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{step}</span>
                    <span className="text-slate-400">{text}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Proposals */}
          <div>
            <ProposalList />
          </div>
        </div>
      </div>
    </div>
  );
}
