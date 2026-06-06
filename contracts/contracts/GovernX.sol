// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/governance/Governor.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorSettings.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorCountingSimple.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotes.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotesQuorumFraction.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorTimelockControl.sol";

/**
 * @title GovernX
 * @notice Full DAO Governor with timelock, quorum, and configurable voting periods
 *
 * ╔═══════════════════════════════════════════════════════════════════════╗
 * ║               GOVERNOR PATTERN — FULL LIFECYCLE                       ║
 * ╠═══════════════════════════════════════════════════════════════════════╣
 * ║                                                                       ║
 * ║  PROPOSAL LIFECYCLE:                                                  ║
 * ║                                                                       ║
 * ║  1. propose(targets, values, calldatas, description)                 ║
 * ║     → Proposal created at block N (snapshot block for voting power)  ║
 * ║     → State: Pending (waiting for votingDelay blocks)                ║
 * ║                                                                       ║
 * ║  2. [votingDelay blocks pass]                                        ║
 * ║     → State: Active (voting window opens)                            ║
 * ║                                                                       ║
 * ║  3. castVote(proposalId, support)                                    ║
 * ║     support: 0=Against, 1=For, 2=Abstain (GovernorCountingSimple)  ║
 * ║     vote weight = getPastVotes(voter, snapshotBlock)                 ║
 * ║                                                                       ║
 * ║  4. [votingPeriod blocks pass]                                       ║
 * ║     → State: Succeeded (if quorum met AND For > Against)            ║
 * ║            OR Defeated                                                ║
 * ║                                                                       ║
 * ║  5. queue(targets, values, calldatas, descriptionHash)               ║
 * ║     → Sends to Timelock with minDelay timer                         ║
 * ║     → State: Queued                                                  ║
 * ║                                                                       ║
 * ║  6. execute(targets, values, calldatas, descriptionHash)             ║
 * ║     → Timelock executes the encoded calls after delay                ║
 * ║     → State: Executed                                                ║
 * ║                                                                       ║
 * ║  PROPOSAL ID: keccak256(abi.encode(targets, values, calldatas, desc))║
 * ║  Deterministic — same inputs always produce same ID.                 ║
 * ║                                                                       ║
 * ║  QUORUM: percentage of TOTAL SUPPLY (not just delegated votes).     ║
 * ║  If quorum = 4% and supply = 1M, need 40k votes minimum to be valid.║
 * ║                                                                       ║
 * ║  PROPOSAL THRESHOLD: minimum tokens to create a proposal.           ║
 * ║  Prevents spam. Set to 1000 GVRNX (faucet amount).                 ║
 * ║                                                                       ║
 * ║  INHERITED MODULES:                                                   ║
 * ║    Governor               — core logic, proposalId, state machine   ║
 * ║    GovernorSettings       — votingDelay, votingPeriod, threshold    ║
 * ║    GovernorCountingSimple — for/against/abstain vote counting       ║
 * ║    GovernorVotes          — reads ERC20Votes checkpoints            ║
 * ║    GovernorVotesQuorumFraction — quorum as % of past total supply  ║
 * ║    GovernorTimelockControl — queue/execute via TimelockController   ║
 * ║                                                                       ║
 * ╚═══════════════════════════════════════════════════════════════════════╝
 */
contract GovernX is
    Governor,
    GovernorSettings,
    GovernorCountingSimple,
    GovernorVotes,
    GovernorVotesQuorumFraction,
    GovernorTimelockControl
{
    /**
     * @param _token       GovToken (ERC20Votes)
     * @param _timelock    GovernXTimelock
     *
     * GovernorSettings(votingDelay, votingPeriod, proposalThreshold):
     *   votingDelay    = 1 block  (immediately after proposal → active)
     *   votingPeriod   = 100 blocks (~20 min on Base Sepolia at 2s/block)
     *   proposalThreshold = 1000e18 GVRNX (faucet amount)
     *
     * GovernorVotesQuorumFraction(4):
     *   quorum = 4% of total supply at snapshot block
     *   With 1M supply → 40,000 GVRNX must vote
     */
    constructor(IVotes _token, TimelockController _timelock)
        Governor("GovernX")
        GovernorSettings(
            1,           // votingDelay: 1 block
            100,         // votingPeriod: 100 blocks
            1_000 * 1e18 // proposalThreshold: 1000 GVRNX
        )
        GovernorVotes(_token)
        GovernorVotesQuorumFraction(4)
        GovernorTimelockControl(_timelock)
    {}

    // ─── Required overrides (multiple inheritance resolution) ───────────

    /**
     * @dev Solidity requires explicit override when multiple parents define
     *      the same virtual function. We must tell Solidity which parent
     *      to call. `super` walks the C3 linearization order.
     */

    function votingDelay() public view override(Governor, GovernorSettings) returns (uint256) {
        return super.votingDelay();
    }

    function votingPeriod() public view override(Governor, GovernorSettings) returns (uint256) {
        return super.votingPeriod();
    }

    function quorum(uint256 blockNumber)
        public view override(Governor, GovernorVotesQuorumFraction)
        returns (uint256)
    {
        return super.quorum(blockNumber);
    }

    function state(uint256 proposalId)
        public view override(Governor, GovernorTimelockControl)
        returns (ProposalState)
    {
        return super.state(proposalId);
    }

    function proposalNeedsQueuing(uint256 proposalId)
        public view override(Governor, GovernorTimelockControl)
        returns (bool)
    {
        return super.proposalNeedsQueuing(proposalId);
    }

    function proposalThreshold()
        public view override(Governor, GovernorSettings)
        returns (uint256)
    {
        return super.proposalThreshold();
    }

    function _queueOperations(
        uint256 proposalId,
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor, GovernorTimelockControl) returns (uint48) {
        return super._queueOperations(proposalId, targets, values, calldatas, descriptionHash);
    }

    function _executeOperations(
        uint256 proposalId,
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor, GovernorTimelockControl) {
        super._executeOperations(proposalId, targets, values, calldatas, descriptionHash);
    }

    function _cancel(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor, GovernorTimelockControl) returns (uint256) {
        return super._cancel(targets, values, calldatas, descriptionHash);
    }

    function _executor()
        internal view override(Governor, GovernorTimelockControl)
        returns (address)
    {
        return super._executor();
    }
}
