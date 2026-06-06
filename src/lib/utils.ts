import { formatEther } from "viem";
import { PROPOSAL_STATES } from "./contracts";

export function fmtTokens(wei: bigint, dp = 2): string {
  const n = parseFloat(formatEther(wei));
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(dp) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(dp) + "K";
  return n.toFixed(dp);
}

export function shortAddr(addr: string): string {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function getStateName(s: number): string {
  return PROPOSAL_STATES[s] ?? "Unknown";
}

export function votePct(votes: bigint, total: bigint): number {
  if (total === 0n) return 0;
  return Math.round(Number((votes * 100n) / total));
}

export function extractTitle(description: string): string {
  const firstLine = description.split("\n")[0];
  return firstLine.replace(/^#+\s*/, "").trim() || "Untitled Proposal";
}

export function extractBody(description: string): string {
  const lines = description.split("\n");
  return lines.slice(1).join("\n").trim();
}
