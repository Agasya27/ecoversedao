// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title EcoToken
 * @notice ERC-20 token for the EcoDAO ecosystem
 * @dev Simple token with initial supply minted to deployer
 */
contract EcoToken is ERC20, Ownable {
    /**
     * @notice Deploy the EcoToken with initial supply
     * @param initialSupply Initial token supply (in wei units, i.e., with 18 decimals)
     */
    constructor(uint256 initialSupply) ERC20("EcoToken", "ECO") Ownable(msg.sender) {
        _mint(msg.sender, initialSupply);
    }

    /**
     * @notice Mint new tokens (only owner)
     * @param to Address to receive tokens
     * @param amount Amount to mint (in wei units)
     */
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    /**
     * @notice Burn tokens from caller's balance
     * @param amount Amount to burn (in wei units)
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}
