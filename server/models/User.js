const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['admin', 'owner', 'tenant'],
    default: 'tenant'
  },
  pgId: {
    type: String,
    default: 'simran_pg'
  },
  pgName: {
    type: String,
    default: 'Simran PG'
  },
  roomNumber: {
    type: String,
    default: ''
  },
  bed: {
    type: String,
    default: ''
  },
  assigned: {
    type: Boolean,
    default: false
  },
  monthlyRent: {
    type: Number,
    default: 5000
  },
  joiningDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
