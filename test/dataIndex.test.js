const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DataIndex", function () {
  let dataIndex;
  let owner;
  let addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    
    const DataIndex = await ethers.getContractFactory("DataIndex");
    dataIndex = await DataIndex.deploy();
    await dataIndex.deployed();
  });

  describe("Data Registration", function () {
    it("Should register a data batch", async function () {
      const deviceId = "sensor_001";
      const batchCid = "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG";
      const metadataCid = "QmPZ9gcCEpqKTo6aq61g2nXGUhM4iCL3ewB6LDXZCtioEB";
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = "0x1234567890abcdef";

      await expect(
        dataIndex.registerData(deviceId, batchCid, metadataCid, timestamp, signature)
      )
        .to.emit(dataIndex, "DataRegistered")
        .withArgs(0, deviceId, batchCid, metadataCid, timestamp, signature, owner.address);
    });

    it("Should retrieve a data record", async function () {
      const deviceId = "sensor_002";
      const batchCid = "Qm123456";
      const metadataCid = "Qmabcdef";
      const timestamp = 1234567890;
      const signature = "0xsignature";

      await dataIndex.registerData(deviceId, batchCid, metadataCid, timestamp, signature);

      const record = await dataIndex.getRecord(0);
      expect(record[0]).to.equal(0); // id
      expect(record[1]).to.equal(deviceId);
      expect(record[2]).to.equal(batchCid);
      expect(record[3]).to.equal(metadataCid);
      expect(record[4]).to.equal(timestamp);
      expect(record[5]).to.equal(signature);
      expect(record[6]).to.equal(owner.address);
    });

    it("Should track multiple records for a device", async function () {
      const deviceId = "sensor_003";
      
      await dataIndex.registerData(deviceId, "Qm1", "Qm1meta", 1000, "0xsig1");
      await dataIndex.registerData(deviceId, "Qm2", "Qm2meta", 2000, "0xsig2");
      await dataIndex.registerData(deviceId, "Qm3", "Qm3meta", 3000, "0xsig3");

      expect(await dataIndex.getRecordCount(deviceId)).to.equal(3);
      expect(await dataIndex.latestForDevice(deviceId)).to.equal(2);
    });

    it("Should return all record IDs for a device", async function () {
      const deviceId = "sensor_004";
      
      await dataIndex.registerData(deviceId, "Qm1", "Qm1meta", 1000, "0xsig1");
      await dataIndex.registerData(deviceId, "Qm2", "Qm2meta", 2000, "0xsig2");

      const recordIds = await dataIndex.getDeviceRecords(deviceId);
      expect(recordIds.length).to.equal(2);
      expect(recordIds[0]).to.equal(0);
      expect(recordIds[1]).to.equal(1);
    });

    it("Should not allow empty device ID", async function () {
      await expect(
        dataIndex.registerData("", "Qm123", "Qmmeta", 1000, "0xsig")
      ).to.be.revertedWith("Device ID cannot be empty");
    });

    it("Should not allow empty batch CID", async function () {
      await expect(
        dataIndex.registerData("device", "", "Qmmeta", 1000, "0xsig")
      ).to.be.revertedWith("Batch CID cannot be empty");
    });

    it("Should not allow zero timestamp", async function () {
      await expect(
        dataIndex.registerData("device", "Qm123", "Qmmeta", 0, "0xsig")
      ).to.be.revertedWith("Timestamp must be positive");
    });

    it("Should revert when querying non-existent record", async function () {
      await expect(
        dataIndex.getRecord(999)
      ).to.be.revertedWith("Record not found");
    });
  });

  describe("Multiple Submitters", function () {
    it("Should allow different addresses to submit data", async function () {
      const deviceId = "sensor_005";
      
      await dataIndex.connect(owner).registerData(
        deviceId, "Qm1", "Qm1meta", 1000, "0xsig1"
      );
      
      await dataIndex.connect(addr1).registerData(
        deviceId, "Qm2", "Qm2meta", 2000, "0xsig2"
      );

      const record0 = await dataIndex.getRecord(0);
      const record1 = await dataIndex.getRecord(1);
      
      expect(record0[6]).to.equal(owner.address);
      expect(record1[6]).to.equal(addr1.address);
    });
  });
});
