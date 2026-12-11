const mongoose = require('mongoose');

const querySchema = new mongoose.Schema({
  tenantId: {
    type: String,
    required: true
  },
  tenantName: {
    type: String,
    required: true
  },
  roomNumber: {
    type: String,
    default: 'Unassigned'
  },
  pgId: {
    type: String,
    default: 'simran_pg'
  },
  category: {
    type: String,
    enum: [
      'Overcharged Rent',
      'Electricity Split Discrepancy',
      'Stay Days Calculation Incorrect',
      'Payment Proof Verification Delay',
      'Room Maintenance / Facilities',
      'Other'
    ],
    default: 'Electricity Split Discrepancy'
  },
  subject: {
    type: String,
    required: [true, 'Subject is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  billPeriod: {
    type: String,
    default: 'Current Month'
  },
  status: {
    type: String,
    enum: ['Open', 'In Review', 'Resolved'],
    default: 'Open'
  },
  ownerResponse: {
    type: String,
    default: ''
  },
  resolvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Query', querySchema);
