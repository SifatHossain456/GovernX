// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/governance/TimelockController.sol";

/**
 * @title GovernXTimelock
 * @notice Execution delay contract for GovernX DAO proposals
 *
 * ╔═══════════════════════════════════════════════════════════════════════╗
 * ║                  TIMELOCKCONTROLLER — WHY IT EXISTS                   ║
 * ╠═══════════════════════════════════════════════════════════════════════╣
 * ║                                                                       ║
 * ║  Problem: what if a malicious majority votes to drain the treasury?  ║
 * ║  Without a timelock, execution is instant — no recourse.            ║
 * ║                                                                       ║
 * ║  Solution: all proposals must wait `minDelay` seconds between        ║
 * ║  "queue" and "execute." During this window, token holders can:       ║
 * ║    a) Sell their tokens (exit before harmful change)                 ║
 * ║    b) Rally to veto via a guardian/canceller role                    ║
 * ║                                                                       ║
 * ║  The Governor does NOT execute proposals directly.                   ║
 * ║  It calls timelock.schedule() → wait minDelay → timelock.execute()  ║
 * ║                                                                       ║
 * ║  Roles (AccessControl):                                               ║
 * ║    PROPOSER_ROLE  — only the Governor can schedule transactions      ║
 * ║    EXECUTOR_ROLE  — address(0) = anyone can execute after delay      ║
 * ║    CANCELLER_ROLE — multisig guardian can cancel malicious props     ║
 * ║    TIMELOCK_ADMIN_ROLE — renounced after setup for decentralization  ║
 * ║                                                                       ║
 * ╚═══════════════════════════════════════════════════════════════════════╝
 */
contract GovernXTimelock is TimelockController {
    /**
     * @param minDelay   Seconds between queue and execute (10s for demo, 48h for mainnet)
     * @param proposers  Who can schedule — will be [governor address] after deploy
     * @param executors  Who can execute — [address(0)] = anyone
     * @param admin      Initial admin — renounce after setup (pass deployer, then renounce)
     */
    constructor(
        uint256 minDelay,
        address[] memory proposers,
        address[] memory executors,
        address admin
    ) TimelockController(minDelay, proposers, executors, admin) {}
}
