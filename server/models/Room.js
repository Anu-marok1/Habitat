const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  pgId: {
    type: String,
    default: 'simran_pg'
  },
  roomNumber: {
    type: String,
    required: [true, 'Room number is required'],
    trim: true
  },
  floor: {
    type: Number,
    default: 1
  },
  capacity: {
    type: Number,
    default: 2 // 2 roommates per room
  },
  baseRent: {
    type: Number,
    default: 5000
  },
  amenities: {
    type: [String],
    default: ['Attached Bathroom', 'Geyser', 'Cupboard', 'Study Table', 'High-Speed Wi-Fi']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Room', roomSchema);
