const mongoose = require('mongoose');

const vacationSchema = new mongoose.Schema({
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  days: { type: Number, required: true },
  billingMonth: { type: Number, required: true }, // 1-12
  billingYear: { type: Number, required: true },
  reason: { type: String, default: 'Home visit / Vacation' }
});

const tenantSchema = new mongoose.Schema({
  pgId: {
    type: String,
    default: 'simran_pg'
  },
  name: {
    type: String,
    required: [true, 'Tenant name is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true
  },
  role: {
    type: String,
    enum: ['tenant', 'owner'],
    default: 'tenant'
  },
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room'
  },
  roomNumber: {
    type: String,
    required: true
  },
  bed: {
    type: String,
    enum: ['Bed 1', 'Bed 2'],
    default: 'Bed 1'
  },
  monthlyRent: {
    type: Number,
    default: 5000
  },
  joiningDate: {
    type: Date,
    required: [true, 'Joining date is required']
  },
  leavingDate: {
    type: Date,
    default: null
  },
  isPermanentDeparture: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['Active', 'Moved Out'],
    default: 'Active'
  },
  vacations: [vacationSchema]
}, {
  timestamps: true
});

module.exports = mongoose.model('Tenant', tenantSchema);
