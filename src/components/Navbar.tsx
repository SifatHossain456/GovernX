"use client";
import { ConnectButton } from "@rainbow-me/rainbowkit";
export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#030712]/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center font-black text-white text-sm">G</div>
          <div>
            <p className="font-bold text-white leading-none">Govern<span className="text-blue-400">X</span></p>
            <p className="text-xs text-slate-500">DAO Governance · Base Sepolia</p>
          </div>
        </div>
        <ConnectButton />
      </div>
    </nav>
  );
}
