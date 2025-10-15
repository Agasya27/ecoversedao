// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

/**
 * @title DataIndex
 * @notice On-chain index for sensor data stored on Filecoin/IPFS
 * @dev Maps device IDs to CIDs and maintains data provenance
 */
contract DataIndex {
    struct DataRecord {
        uint256 id;
        string deviceId;
        string batchCid;
        string metadataCid;
        uint256 timestamp;
        string signature;
        address submitter;
    }

    uint256 private nextId;
    mapping(uint256 => DataRecord) private records;
    mapping(string => uint256[]) private deviceRecords;

    event DataRegistered(
        uint256 indexed id,
        string indexed deviceId,
        string batchCid,
        string metadataCid,
        uint256 timestamp,
        string signature,
        address indexed submitter
    );

    /**
     * @notice Register a new data batch
     * @param deviceId Device that generated the data
     * @param batchCid IPFS CID of the data batch (NDJSON)
     * @param metadataCid IPFS CID of the metadata JSON
     * @param timestamp Unix timestamp of data collection
     * @param signature Signature from the device's private key
     * @return uint256 ID of the registered record
     */
    function registerData(
        string memory deviceId,
        string memory batchCid,
        string memory metadataCid,
        uint256 timestamp,
        string memory signature
    ) external returns (uint256) {
        require(bytes(deviceId).length > 0, "Device ID cannot be empty");
        require(bytes(batchCid).length > 0, "Batch CID cannot be empty");
        require(bytes(metadataCid).length > 0, "Metadata CID cannot be empty");
        require(timestamp > 0, "Timestamp must be positive");

        uint256 recordId = nextId++;

        records[recordId] = DataRecord({
            id: recordId,
            deviceId: deviceId,
            batchCid: batchCid,
            metadataCid: metadataCid,
            timestamp: timestamp,
            signature: signature,
            submitter: msg.sender
        });

        deviceRecords[deviceId].push(recordId);

        emit DataRegistered(
            recordId,
            deviceId,
            batchCid,
            metadataCid,
            timestamp,
            signature,
            msg.sender
        );

        return recordId;
    }

    /**
     * @notice Get a data record by ID
     * @param id Record ID to query
     * @return DataRecord struct
     */
    function getRecord(uint256 id)
        external
        view
        returns (
            uint256,
            string memory,
            string memory,
            string memory,
            uint256,
            string memory,
            address
        )
    {
        require(id < nextId, "Record not found");
        DataRecord memory record = records[id];
        return (
            record.id,
            record.deviceId,
            record.batchCid,
            record.metadataCid,
            record.timestamp,
            record.signature,
            record.submitter
        );
    }

    /**
     * @notice Get the latest record ID for a device
     * @param deviceId Device to query
     * @return uint256 Latest record ID (0 if no records)
     */
    function latestForDevice(string memory deviceId)
        external
        view
        returns (uint256)
    {
        uint256[] memory ids = deviceRecords[deviceId];
        if (ids.length == 0) {
            return 0;
        }
        return ids[ids.length - 1];
    }

    /**
     * @notice Get total number of records for a device
     * @param deviceId Device to query
     * @return uint256 Number of records
     */
    function getRecordCount(string memory deviceId)
        external
        view
        returns (uint256)
    {
        return deviceRecords[deviceId].length;
    }

    /**
     * @notice Get all record IDs for a device
     * @param deviceId Device to query
     * @return uint256[] Array of record IDs
     */
    function getDeviceRecords(string memory deviceId)
        external
        view
        returns (uint256[] memory)
    {
        return deviceRecords[deviceId];
    }
}
