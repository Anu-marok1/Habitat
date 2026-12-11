const mongoose = require('mongoose');

const paymentProofSchema = new mongoose.Schema({
  pgId: {
    type: String,
    default: 'simran_pg'
  },
  billId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bill',
    required: true
  },
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true
  },
  tenantName: {
    type: String,
    required: true
  },
  roomNumber: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['UPI', 'Cash'],
    default: 'UPI'
  },
  screenshotUrl: {
    type: String // base64 data URL or uploaded file URL
  },
  utrNumber: {
    type: String,
    trim: true
  },
  cashNote: {
    type: String,
    default: ''
  },
  submissionDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  ownerRemark: {
    type: String,
    default: ''
  },
  verifiedAt: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('PaymentProof', paymentProofSchema);
