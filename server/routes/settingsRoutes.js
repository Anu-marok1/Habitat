const express = require('express');
const router = express.Router();
const OwnerSettings = require('../models/OwnerSettings');
const { memoryStore, getMongoConnected } = require('../dataStore');

// GET owner settings (UPI, QR Code, PG info)
router.get('/', async (req, res) => {
  try {
    const { pgId = 'simran_pg' } = req.query;

    if (getMongoConnected()) {
      let settings = await OwnerSettings.findOne({ pgId });
      if (!settings) {
        settings = await OwnerSettings.findOne();
      }
      return res.json({ success: true, data: settings || memoryStore.ownerSettings });
    } else {
      const found = memoryStore.owners.find(o => o.pgId === pgId);
      return res.json({ success: true, data: found || memoryStore.ownerSettings });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update owner settings (QR code, UPI ID, PG Details)
router.put('/', async (req, res) => {
  try {
    const { pgId = 'simran_pg', ownerName, pgName, phone, email, upiId, upiName, qrCodeUrl, defaultRent, bankDetails } = req.body;

    if (getMongoConnected()) {
      let settings = await OwnerSettings.findOne({ pgId });
      if (!settings) {
        settings = new OwnerSettings({ pgId });
      }
      if (ownerName) settings.ownerName = ownerName;
      if (pgName) settings.pgName = pgName;
      if (phone) settings.phone = phone;
      if (email) settings.email = email;
      if (upiId) settings.upiId = upiId;
      if (upiName) settings.upiName = upiName;
      if (qrCodeUrl !== undefined) settings.qrCodeUrl = qrCodeUrl;
      if (defaultRent) settings.defaultRent = Number(defaultRent);
      if (bankDetails) settings.bankDetails = bankDetails;

      await settings.save();
      return res.json({ success: true, message: 'Settings updated successfully', data: settings });
    } else {
      let found = memoryStore.owners.find(o => o.pgId === pgId);
      if (!found) {
        found = { ...memoryStore.ownerSettings, pgId };
        memoryStore.owners.push(found);
      }

      if (ownerName) found.ownerName = ownerName;
      if (pgName) found.pgName = pgName;
      if (phone) found.phone = phone;
      if (email) found.email = email;
      if (upiId) found.upiId = upiId;
      if (upiName) found.upiName = upiName;
      if (qrCodeUrl !== undefined) found.qrCodeUrl = qrCodeUrl;
      if (defaultRent) found.defaultRent = Number(defaultRent);
      if (bankDetails) found.bankDetails = bankDetails;

      if (pgId === 'simran_pg' || !memoryStore.ownerSettings) {
        memoryStore.ownerSettings = found;
      }

      return res.json({ success: true, message: 'Settings updated successfully', data: found });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
