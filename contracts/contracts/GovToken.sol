// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title GovToken
 * @notice Governance token for GovernX DAO
 *
 * ╔═══════════════════════════════════════════════════════════════════════╗
 * ║                  ERC20VOTES — VOTE CHECKPOINTING                      ║
 * ╠═══════════════════════════════════════════════════════════════════════╣
 * ║                                                                       ║
 * ║  Problem: simple balanceOf() is vulnerable to flash-loan attacks.    ║
 * ║  An attacker could borrow 1M tokens, vote, repay — all in 1 tx.     ║
 * ║                                                                       ║
 * ║  Solution: ERC20Votes snapshots voting power at a specific BLOCK.    ║
 * ║  When a proposal is created at block N, the Governor records N as    ║
 * ║  the "snapshot block." When you vote, the contract checks your       ║
 * ║  balance at block N, not at the current block.                       ║
 * ║                                                                       ║
 * ║  Implementation: every transfer updates a "checkpoint" — an array   ║
 * ║  of (blockNumber → balance) entries per address. getVotes(addr, N)  ║
 * ║  binary-searches the checkpoint array for block N.                  ║
 * ║                                                                       ║
 * ║  Key functions:                                                       ║
 * ║    delegate(address)       — assign your vote weight to someone      ║
 * ║    getVotes(addr)          — current voting power                    ║
 * ║    getPastVotes(addr, blk) — voting power at a specific block        ║
 * ║    getPastTotalSupply(blk) — total supply at a specific block        ║
 * ║                                                                       ║
 * ║  IMPORTANT: You must delegate to yourself (or someone) before your  ║
 * ║  tokens count as voting power. By default, new holders have 0 vote  ║
 * ║  weight until they call delegate(). This saves gas for non-voters.  ║
 * ║                                                                       ║
 * ║  ERC20Permit: gasless approvals via EIP-712 signatures.             ║
 * ║  Instead of approve(tx) + transferFrom(tx), users sign off-chain   ║
 * ║  and a relayer pays gas. Used by many modern DeFi protocols.        ║
 * ║                                                                       ║
 * ╚═══════════════════════════════════════════════════════════════════════╝
 */
contract GovToken is ERC20Votes, ERC20Permit, Ownable {

    uint256 public constant FAUCET_AMOUNT = 1_000 * 1e18;   // 1000 GVRNX per faucet call
    uint256 public constant MAX_SUPPLY    = 1_000_000 * 1e18; // 1M total cap

    mapping(address => bool) public hasUsedFaucet;

    error FaucetAlreadyUsed();
    error MaxSupplyExceeded();

    /**
     * @dev ERC20Permit and ERC20Votes both need the token name.
     *      ERC20Permit uses it for EIP-712 domain separation.
     *      Ownable(msg.sender) sets deployer as initial owner.
     */
    constructor()
        ERC20("GovernX Token", "GVRNX")
        ERC20Permit("GovernX Token")
        Ownable(msg.sender)
    {
        // Mint initial supply to deployer for demo purposes
        _mint(msg.sender, 100_000 * 1e18);
    }

    /**
     * @notice Claim 1000 GVRNX from the faucet (once per address).
     * @dev After claiming, MUST call delegate(msg.sender) to activate voting power.
     *      Tokens held but not delegated have 0 voting weight.
     */
    function faucet() external {
        if (hasUsedFaucet[msg.sender]) revert FaucetAlreadyUsed();
        if (totalSupply() + FAUCET_AMOUNT > MAX_SUPPLY) revert MaxSupplyExceeded();
        hasUsedFaucet[msg.sender] = true;
        _mint(msg.sender, FAUCET_AMOUNT);
    }

    // ─── Required overrides (both ERC20Votes and ERC20Permit use _update) ──

    /**
     * @dev Both ERC20Votes and ERC20 define _update.
     *      Solidity requires explicit override when multiple parents conflict.
     *      super._update calls ERC20Votes._update which calls ERC20._update.
     *      The chain: GovernX → ERC20Votes → ERC20
     */
    function _update(address from, address to, uint256 value)
        internal override(ERC20, ERC20Votes)
    {
        super._update(from, to, value);
    }

    function nonces(address owner)
        public view override(ERC20Permit, Nonces)
        returns (uint256)
    {
        return super.nonces(owner);
    }
}
