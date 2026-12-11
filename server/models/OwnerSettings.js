const mongoose = require('mongoose');

const ownerSettingsSchema = new mongoose.Schema({
  pgId: {
    type: String,
    default: 'simran_pg'
  },
  ownerName: {
    type: String,
    default: 'Senior PG Admin'
  },
  pgName: {
    type: String,
    default: 'Sai Shradha PG & Rooms'
  },
  phone: {
    type: String,
    default: '+91 98765 43210'
  },
  email: {
    type: String,
    default: 'owner@habitat.com'
  },
  upiId: {
    type: String,
    default: 'habitat.owner@okhdfcbank'
  },
  upiName: {
    type: String,
    default: 'PG Owner'
  },
  qrCodeUrl: {
    type: String, // Base64 data URL or image path
    default: ''
  },
  defaultRent: {
    type: Number,
    default: 5000
  },
  bankDetails: {
    accountNumber: { type: String, default: '50100234567890' },
    ifscCode: { type: String, default: 'HDFC0001234' },
    bankName: { type: String, default: 'HDFC Bank' }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('OwnerSettings', ownerSettingsSchema);
