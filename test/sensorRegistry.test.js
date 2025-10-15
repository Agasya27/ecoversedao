const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SensorRegistry", function () {
  let sensorRegistry;
  let owner;
  let addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    
    const SensorRegistry = await ethers.getContractFactory("SensorRegistry");
    sensorRegistry = await SensorRegistry.deploy();
    await sensorRegistry.deployed();
  });

  describe("Device Registration", function () {
    it("Should register a new device", async function () {
      const deviceId = "sensor_001";
      const pubKey = "0x1234567890123456789012345678901234567890";
      const location = "San Francisco, CA";

      const tx = await sensorRegistry.registerDevice(deviceId, pubKey, location);
      const receipt = await tx.wait();
      const event = receipt.events?.find(e => e.event === "DeviceRegistered");

      expect(event).to.not.be.undefined;
      expect(event.args.deviceId).to.equal(deviceId);
      expect(event.args.owner).to.equal(owner.address);
      expect(event.args.pubKey).to.equal(pubKey);
      expect(event.args.location).to.equal(location);
      expect(await sensorRegistry.isDeviceRegistered(deviceId)).to.equal(true);
    });

    it("Should retrieve device information", async function () {
      const deviceId = "sensor_002";
      const pubKey = "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd";
      const location = "New York, NY";

      await sensorRegistry.registerDevice(deviceId, pubKey, location);

      const device = await sensorRegistry.getDevice(deviceId);
      expect(device[0]).to.equal(deviceId);
      expect(device[1]).to.equal(pubKey);
      expect(device[2]).to.equal(location);
      expect(device[4]).to.equal(owner.address);
    });

    it("Should not allow duplicate device registration", async function () {
      const deviceId = "sensor_003";
      const pubKey = "0x1111111111111111111111111111111111111111";
      const location = "Boston, MA";

      await sensorRegistry.registerDevice(deviceId, pubKey, location);

      await expect(
        sensorRegistry.registerDevice(deviceId, pubKey, location)
      ).to.be.revertedWith("Device already registered");
    });

    it("Should not allow empty device ID", async function () {
      await expect(
        sensorRegistry.registerDevice("", "0x1234", "Location")
      ).to.be.revertedWith("Device ID cannot be empty");
    });

    it("Should not allow empty public key", async function () {
      await expect(
        sensorRegistry.registerDevice("sensor_004", "", "Location")
      ).to.be.revertedWith("Public key cannot be empty");
    });

    it("Should revert when querying non-existent device", async function () {
      await expect(
        sensorRegistry.getDevice("non_existent")
      ).to.be.revertedWith("Device not found");
    });
  });

  describe("Device Ownership", function () {
    it("Should set msg.sender as device owner", async function () {
      const deviceId = "sensor_005";
      await sensorRegistry.connect(addr1).registerDevice(
        deviceId,
        "0x5555",
        "Chicago, IL"
      );

      const device = await sensorRegistry.getDevice(deviceId);
      expect(device[4]).to.equal(addr1.address);
    });
  });
});
