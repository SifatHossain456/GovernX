"use client";
import {
  useReadContract, useWriteContract, useWaitForTransactionReceipt,
  useAccount, usePublicClient, useBlockNumber,
} from "wagmi";
import { keccak256, toHex, encodeAbiParameters, parseAbiParameters } from "viem";
import { GOVERNOR_ADDRESS, GOVERNOR_ABI, GOV_TOKEN_ADDRESS, GOV_TOKEN_ABI, type Proposal } from "@/lib/contracts";
import { useState, useEffect } from "react";
import { baseSepolia } from "wagmi/chains";

// ─── Token hooks ────────────────────────────────────────────────────────

export function useTokenInfo() {
  const { address } = useAccount();
  const balance = useReadContract({
    address: GOV_TOKEN_ADDRESS, abi: GOV_TOKEN_ABI, functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 5000 },
  });
  const votes = useReadContract({
    address: GOV_TOKEN_ADDRESS, abi: GOV_TOKEN_ABI, functionName: "getVotes",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 5000 },
  });
  const delegatee = useReadContract({
    address: GOV_TOKEN_ADDRESS, abi: GOV_TOKEN_ABI, functionName: "delegates",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 8000 },
  });
  const usedFaucet = useReadContract({
    address: GOV_TOKEN_ADDRESS, abi: GOV_TOKEN_ABI, functionName: "hasUsedFaucet",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });
  return {
    balance: balance.data ?? 0n,
    votes: votes.data ?? 0n,
    delegatee: delegatee.data ?? "0x0000000000000000000000000000000000000000" as `0x${string}`,
    hasUsedFaucet: usedFaucet.data ?? false,
    refetch: () => { balance.refetch(); votes.refetch(); delegatee.refetch(); usedFaucet.refetch(); },
  };
}

export function useFaucet() {
  const { writeContractAsync, isPending, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const claim = () => writeContractAsync({ address: GOV_TOKEN_ADDRESS, abi: GOV_TOKEN_ABI, functionName: "faucet" });
  return { claim, isPending, isConfirming, isSuccess };
}

export function useDelegate() {
  const { address } = useAccount();
  const { writeContractAsync, isPending, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const delegate = (delegatee?: `0x${string}`) =>
    writeContractAsync({ address: GOV_TOKEN_ADDRESS, abi: GOV_TOKEN_ABI, functionName: "delegate", args: [delegatee ?? address!] });
  return { delegate, isPending, isConfirming, isSuccess };
}

// ─── Proposal hooks ──────────────────────────────────────────────────────

export function useProposals() {
  const client = usePublicClient({ chainId: baseSepolia.id });
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!client) return;
    setLoading(true);
    try {
      // Fetch all ProposalCreated events
      const logs = await client.getLogs({
        address: GOVERNOR_ADDRESS,
        event: {
          name: "ProposalCreated",
          type: "event",
          inputs: GOVERNOR_ABI.find(x => x.name === "ProposalCreated")!.inputs as any,
        },
        fromBlock: 0n,
        toBlock: "latest",
      });

      const props: Proposal[] = await Promise.all(logs.map(async (log: any) => {
        const { proposalId, proposer, targets, values, calldatas, voteStart, voteEnd, description } = log.args;

        // Fetch current state and votes in parallel
        const [stateRaw, votesRaw] = await Promise.all([
          client.readContract({ address: GOVERNOR_ADDRESS, abi: GOVERNOR_ABI, functionName: "state", args: [proposalId] }),
          client.readContract({ address: GOVERNOR_ADDRESS, abi: GOVERNOR_ABI, functionName: "proposalVotes", args: [proposalId] }),
        ]);

        return {
          id: proposalId,
          description: description ?? "",
          proposer: proposer ?? "",
          targets: targets ?? [],
          values: values ?? [],
          calldatas: calldatas ?? [],
          voteStart: voteStart ?? 0n,
          voteEnd: voteEnd ?? 0n,
          state: Number(stateRaw),
          againstVotes: (votesRaw as any)[0],
          forVotes:     (votesRaw as any)[1],
          abstainVotes: (votesRaw as any)[2],
        };
      }));

      setProposals(props.reverse()); // newest first
    } catch (e) {
      console.error("Failed to load proposals:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [client]);

  return { proposals, loading, refetch: load };
}

export function useCreateProposal() {
  const { writeContractAsync, isPending, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const propose = (description: string) =>
    writeContractAsync({
      address: GOVERNOR_ADDRESS,
      abi: GOVERNOR_ABI,
      functionName: "propose",
      args: [[], [], [], description],
    });

  return { propose, isPending, isConfirming, isSuccess };
}

export function useVote() {
  const { writeContractAsync, isPending, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const castVote = (proposalId: bigint, support: 0 | 1 | 2, reason?: string) =>
    reason
      ? writeContractAsync({ address: GOVERNOR_ADDRESS, abi: GOVERNOR_ABI, functionName: "castVoteWithReason", args: [proposalId, support, reason] })
      : writeContractAsync({ address: GOVERNOR_ADDRESS, abi: GOVERNOR_ABI, functionName: "castVote", args: [proposalId, support] });

  return { castVote, isPending, isConfirming, isSuccess };
}

export function useHasVoted(proposalId: bigint) {
  const { address } = useAccount();
  return useReadContract({
    address: GOVERNOR_ADDRESS, abi: GOVERNOR_ABI, functionName: "hasVoted",
    args: address ? [proposalId, address] : undefined,
    query: { enabled: !!address },
  });
}

export function useProposalThreshold() {
  return useReadContract({ address: GOVERNOR_ADDRESS, abi: GOVERNOR_ABI, functionName: "proposalThreshold" });
}
