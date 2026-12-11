const mongoose = require('mongoose');

const tenantBillDetailSchema = new mongoose.Schema({
  tenant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tenant'
  },
  tenantName: { type: String, required: true },
  phone: { type: String },
  bed: { type: String, default: 'Bed 1' },
  baseMonthlyRent: { type: Number, default: 5000 },
  rentStayDays: { type: Number, default: 30 },
  totalMonthDays: { type: Number, default: 30 },
  rentPayable: { type: Number, required: true },
  rentRule: { type: String },
  rentNote: { type: String },
  electricityStayDays: { type: Number, default: 30 },
  electricityShare: { type: Number, default: 0 },
  electricityFormula: { type: String },
  totalAmountPayable: { type: Number, required: true },
  paymentStatus: {
    type: String,
    enum: ['Unpaid', 'Pending Verification', 'Paid'],
    default: 'Unpaid'
  },
  paidAmount: { type: Number, default: 0 },
  paymentMethod: {
    type: String,
    enum: ['UPI', 'Cash', 'None'],
    default: 'None'
  },
  paymentDate: { type: Date },
  paymentProofId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentProof'
  }
});

const billSchema = new mongoose.Schema({
  pgId: {
    type: String,
    default: 'simran_pg'
  },
  billingMonth: {
    type: Number,
    required: true // Current Month for Rent (e.g. 11 for Nov)
  },
  billingYear: {
    type: Number,
    required: true // e.g. 2026
  },
  billDate: {
    type: Date,
    default: Date.now
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room'
  },
  roomNumber: {
    type: String,
    required: true
  },
  totalRoomElectricityBill: {
    type: Number,
    required: true,
    default: 0
  },
  electricityMonth: {
    type: Number,
    required: true // Previous Month for electricity (e.g. 10 for Oct)
  },
  electricityYear: {
    type: Number,
    required: true
  },
  tenantsBreakdown: [tenantBillDetailSchema],
  totalRoomAmount: {
    type: Number,
    required: true
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Bill', billSchema);
