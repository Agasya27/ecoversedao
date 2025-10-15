// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

/**
 * @title TimelockVault
 * @notice Time-locked data vault for encrypted sensor data
 * @dev Stores CIDs with unlock timestamps (demo implementation)
 */
contract TimelockVault {
    struct Vault {
        uint256 id;
        string cid;
        uint256 unlockAt;
        address creator;
        bool revealed;
        string revealedKey;
    }

    uint256 private nextId;
    mapping(uint256 => Vault) private vaults;

    event VaultCreated(
        uint256 indexed id,
        string cid,
        uint256 unlockAt,
        address indexed creator
    );

    event VaultRevealed(uint256 indexed id, address indexed revealer);

    /**
     * @notice Create a new time-locked vault
     * @param cid IPFS CID of encrypted data
     * @param unlockAt Unix timestamp when vault can be unlocked
     * @return uint256 ID of the created vault
     */
    function createVault(string memory cid, uint256 unlockAt)
        external
        returns (uint256)
    {
        require(bytes(cid).length > 0, "CID cannot be empty");
        require(unlockAt > block.timestamp, "Unlock time must be in future");

        uint256 vaultId = nextId++;

        vaults[vaultId] = Vault({
            id: vaultId,
            cid: cid,
            unlockAt: unlockAt,
            creator: msg.sender,
            revealed: false,
            revealedKey: ""
        });

        emit VaultCreated(vaultId, cid, unlockAt, msg.sender);

        return vaultId;
    }

    /**
     * @notice Reveal the decryption key (demo only - not secure)
     * @param id Vault ID
     * @param key Decryption key to reveal
     */
    function revealKey(uint256 id, string memory key) external {
        require(id < nextId, "Vault not found");
        Vault storage vault = vaults[id];
        require(!vault.revealed, "Already revealed");
        require(block.timestamp >= vault.unlockAt, "Vault still locked");

        vault.revealed = true;
        vault.revealedKey = key;

        emit VaultRevealed(id, msg.sender);
    }

    /**
     * @notice Get vault information
     * @param id Vault ID to query
     * @return Vault struct
     */
    function getVault(uint256 id)
        external
        view
        returns (
            uint256,
            string memory,
            uint256,
            address,
            bool
        )
    {
        require(id < nextId, "Vault not found");
        Vault memory vault = vaults[id];
        return (vault.id, vault.cid, vault.unlockAt, vault.creator, vault.revealed);
    }

    /**
     * @notice Get revealed key if vault is unlocked
     * @param id Vault ID
     * @return string Revealed key (empty if not revealed)
     */
    function getRevealedKey(uint256 id) external view returns (string memory) {
        require(id < nextId, "Vault not found");
        Vault memory vault = vaults[id];
        require(vault.revealed, "Vault not revealed yet");
        return vault.revealedKey;
    }
}
