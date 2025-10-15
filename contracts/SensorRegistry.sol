// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

/**
 * @title SensorRegistry
 * @notice Registry for environmental sensor devices
 * @dev Stores device metadata and public keys for signature verification
 */
contract SensorRegistry {
    struct Device {
        string deviceId;
        string pubKey;
        string location;
        uint256 registeredAt;
        address owner;
    }

    mapping(string => Device) private devices;
    mapping(string => bool) private registeredDevices;

    event DeviceRegistered(
        string indexed deviceId,
        address indexed owner,
        string pubKey,
        string location,
        uint256 timestamp
    );

    /**
     * @notice Register a new sensor device
     * @param deviceId Unique identifier for the device
     * @param pubKey Public key for signature verification (Ethereum address format)
     * @param location Physical location of the sensor
     */
    function registerDevice(
        string memory deviceId,
        string memory pubKey,
        string memory location
    ) external {
        require(!registeredDevices[deviceId], "Device already registered");
        require(bytes(deviceId).length > 0, "Device ID cannot be empty");
        require(bytes(pubKey).length > 0, "Public key cannot be empty");

        devices[deviceId] = Device({
            deviceId: deviceId,
            pubKey: pubKey,
            location: location,
            registeredAt: block.timestamp,
            owner: msg.sender
        });

        registeredDevices[deviceId] = true;

        emit DeviceRegistered(
            deviceId,
            msg.sender,
            pubKey,
            location,
            block.timestamp
        );
    }

    /**
     * @notice Get device information
     * @param deviceId Device identifier to query
     * @return Device struct containing all device information
     */
    function getDevice(string memory deviceId)
        external
        view
        returns (
            string memory,
            string memory,
            string memory,
            uint256,
            address
        )
    {
        require(registeredDevices[deviceId], "Device not found");
        Device memory device = devices[deviceId];
        return (
            device.deviceId,
            device.pubKey,
            device.location,
            device.registeredAt,
            device.owner
        );
    }

    /**
     * @notice Check if a device is registered
     * @param deviceId Device identifier to check
     * @return bool indicating if device is registered
     */
    function isDeviceRegistered(string memory deviceId)
        external
        view
        returns (bool)
    {
        return registeredDevices[deviceId];
    }
}
