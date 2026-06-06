// ─── Addresses (update after deploy) ──────────────────────────────────
export const GOV_TOKEN_ADDRESS = "0x0000000000000000000000000000000000000000" as `0x${string}`;
export const GOVERNOR_ADDRESS  = "0x0000000000000000000000000000000000000000" as `0x${string}`;
export const TIMELOCK_ADDRESS  = "0x0000000000000000000000000000000000000000" as `0x${string}`;

// ─── Proposal states (matches Governor.ProposalState enum) ────────────
export const PROPOSAL_STATES = [
  "Pending",    // 0
  "Active",     // 1
  "Canceled",   // 2
  "Defeated",   // 3
  "Succeeded",  // 4
  "Queued",     // 5
  "Expired",    // 6
  "Executed",   // 7
] as const;

export type ProposalState = typeof PROPOSAL_STATES[number];

export const STATE_COLORS: Record<string, string> = {
  Pending:   "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
  Active:    "text-green-400 bg-green-400/10 border-green-400/30",
  Canceled:  "text-slate-400 bg-slate-400/10 border-slate-400/30",
  Defeated:  "text-red-400 bg-red-400/10 border-red-400/30",
  Succeeded: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  Queued:    "text-purple-400 bg-purple-400/10 border-purple-400/30",
  Expired:   "text-slate-400 bg-slate-400/10 border-slate-400/30",
  Executed:  "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
};

// ─── GovToken ABI ─────────────────────────────────────────────────────
export const GOV_TOKEN_ABI = [
  { name: "faucet", type: "function", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { name: "delegate", type: "function", stateMutability: "nonpayable",
    inputs: [{ name: "delegatee", type: "address" }], outputs: [] },
  { name: "getVotes", type: "function", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "getPastVotes", type: "function", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }, { name: "timepoint", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "delegates", type: "function", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }], outputs: [{ name: "", type: "address" }] },
  { name: "balanceOf", type: "function", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "hasUsedFaucet", type: "function", stateMutability: "view",
    inputs: [{ name: "", type: "address" }], outputs: [{ name: "", type: "bool" }] },
  { name: "totalSupply", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { name: "FAUCET_AMOUNT", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { name: "Transfer", type: "event", inputs: [
    { indexed: true, name: "from", type: "address" },
    { indexed: true, name: "to", type: "address" },
    { indexed: false, name: "value", type: "uint256" },
  ]},
  { name: "DelegateChanged", type: "event", inputs: [
    { indexed: true, name: "delegator", type: "address" },
    { indexed: true, name: "fromDelegate", type: "address" },
    { indexed: true, name: "toDelegate", type: "address" },
  ]},
] as const;

// ─── GovernX Governor ABI ─────────────────────────────────────────────
export const GOVERNOR_ABI = [
  // Propose
  { name: "propose", type: "function", stateMutability: "nonpayable",
    inputs: [
      { name: "targets",     type: "address[]" },
      { name: "values",      type: "uint256[]" },
      { name: "calldatas",   type: "bytes[]"   },
      { name: "description", type: "string"    },
    ],
    outputs: [{ name: "proposalId", type: "uint256" }]
  },

  // Vote
  { name: "castVote", type: "function", stateMutability: "nonpayable",
    inputs: [{ name: "proposalId", type: "uint256" }, { name: "support", type: "uint8" }],
    outputs: [{ name: "", type: "uint256" }]
  },
  { name: "castVoteWithReason", type: "function", stateMutability: "nonpayable",
    inputs: [
      { name: "proposalId", type: "uint256" },
      { name: "support", type: "uint8" },
      { name: "reason", type: "string" }
    ],
    outputs: [{ name: "", type: "uint256" }]
  },

  // Queue & Execute
  { name: "queue", type: "function", stateMutability: "nonpayable",
    inputs: [
      { name: "targets", type: "address[]" },
      { name: "values", type: "uint256[]" },
      { name: "calldatas", type: "bytes[]" },
      { name: "descriptionHash", type: "bytes32" }
    ],
    outputs: [{ name: "", type: "uint256" }]
  },
  { name: "execute", type: "function", stateMutability: "payable",
    inputs: [
      { name: "targets", type: "address[]" },
      { name: "values", type: "uint256[]" },
      { name: "calldatas", type: "bytes[]" },
      { name: "descriptionHash", type: "bytes32" }
    ],
    outputs: [{ name: "", type: "uint256" }]
  },

  // Views
  { name: "state", type: "function", stateMutability: "view",
    inputs: [{ name: "proposalId", type: "uint256" }], outputs: [{ name: "", type: "uint8" }] },
  { name: "proposalVotes", type: "function", stateMutability: "view",
    inputs: [{ name: "proposalId", type: "uint256" }],
    outputs: [
      { name: "againstVotes", type: "uint256" },
      { name: "forVotes",     type: "uint256" },
      { name: "abstainVotes", type: "uint256" },
    ]
  },
  { name: "hasVoted", type: "function", stateMutability: "view",
    inputs: [{ name: "proposalId", type: "uint256" }, { name: "account", type: "address" }],
    outputs: [{ name: "", type: "bool" }]
  },
  { name: "proposalSnapshot", type: "function", stateMutability: "view",
    inputs: [{ name: "proposalId", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "proposalDeadline", type: "function", stateMutability: "view",
    inputs: [{ name: "proposalId", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "proposalProposer", type: "function", stateMutability: "view",
    inputs: [{ name: "proposalId", type: "uint256" }], outputs: [{ name: "", type: "address" }] },
  { name: "quorum", type: "function", stateMutability: "view",
    inputs: [{ name: "blockNumber", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "votingDelay", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { name: "votingPeriod", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { name: "proposalThreshold", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { name: "getVotes", type: "function", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }, { name: "timepoint", type: "uint256" }],
    outputs: [{ name: "", type: "uint256" }]
  },
  { name: "hashProposal", type: "function", stateMutability: "pure",
    inputs: [
      { name: "targets", type: "address[]" },
      { name: "values", type: "uint256[]" },
      { name: "calldatas", type: "bytes[]" },
      { name: "descriptionHash", type: "bytes32" }
    ],
    outputs: [{ name: "", type: "uint256" }]
  },

  // Events
  { name: "ProposalCreated", type: "event", inputs: [
    { indexed: false, name: "proposalId", type: "uint256" },
    { indexed: false, name: "proposer",   type: "address" },
    { indexed: false, name: "targets",    type: "address[]" },
    { indexed: false, name: "values",     type: "uint256[]" },
    { indexed: false, name: "signatures", type: "string[]" },
    { indexed: false, name: "calldatas",  type: "bytes[]" },
    { indexed: false, name: "voteStart",  type: "uint256" },
    { indexed: false, name: "voteEnd",    type: "uint256" },
    { indexed: false, name: "description",type: "string"  },
  ]},
  { name: "VoteCast", type: "event", inputs: [
    { indexed: true,  name: "voter",      type: "address" },
    { indexed: false, name: "proposalId", type: "uint256" },
    { indexed: false, name: "support",    type: "uint8"   },
    { indexed: false, name: "weight",     type: "uint256" },
    { indexed: false, name: "reason",     type: "string"  },
  ]},
  { name: "ProposalQueued",   type: "event", inputs: [{ indexed: false, name: "proposalId", type: "uint256" }, { indexed: false, name: "eta", type: "uint256" }] },
  { name: "ProposalExecuted", type: "event", inputs: [{ indexed: false, name: "proposalId", type: "uint256" }] },
] as const;

// Proposal interface used throughout the frontend
export interface Proposal {
  id: bigint;
  description: string;
  proposer: string;
  targets: string[];
  values: bigint[];
  calldatas: `0x${string}`[];
  voteStart: bigint;
  voteEnd: bigint;
  state: number;
  forVotes: bigint;
  againstVotes: bigint;
  abstainVotes: bigint;
}
