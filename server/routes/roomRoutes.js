const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Tenant = require('../models/Tenant');
const { memoryStore, getMongoConnected } = require('../dataStore');

// GET all rooms with occupants
router.get('/', async (req, res) => {
  try {
    const { pgId } = req.query;

    if (getMongoConnected()) {
      let query = {};
      if (pgId && pgId !== 'all') query.pgId = pgId;
      const rooms = await Room.find(query).sort({ roomNumber: 1 });
      const tenants = await Tenant.find({ status: 'Active' });
      
      const populated = rooms.map(room => {
        const occupants = tenants.filter(t => t.roomNumber === room.roomNumber);
        return {
          ...room.toObject(),
          occupants,
          currentOccupancy: occupants.length
        };
      });
      return res.json({ success: true, data: populated });
    } else {
      let filteredRooms = [...memoryStore.rooms];
      if (pgId && pgId !== 'all') {
        filteredRooms = filteredRooms.filter(r => (r.pgId || 'simran_pg') === pgId);
      }
      const populated = filteredRooms.map(room => {
        const occupants = memoryStore.tenants.filter(
          t => t.roomNumber === room.roomNumber && t.status === 'Active' && ((t.pgId || 'simran_pg') === (room.pgId || 'simran_pg'))
        );
        return {
          ...room,
          occupants,
          currentOccupancy: occupants.length
        };
      });
      return res.json({ success: true, data: populated });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create room
router.post('/', async (req, res) => {
  try {
    const { roomNumber, floor, capacity = 2, baseRent = 5000, amenities = [], pgId = 'simran_pg' } = req.body;
    if (!roomNumber) {
      return res.status(400).json({ success: false, message: 'Room number is required' });
    }

    if (getMongoConnected()) {
      const existing = await Room.findOne({ roomNumber, pgId });
      if (existing) {
        return res.status(400).json({ success: false, message: `Room ${roomNumber} already exists in your PG` });
      }
      const newRoom = await Room.create({ roomNumber, floor, capacity, baseRent, amenities, pgId });
      return res.status(201).json({ success: true, data: newRoom });
    } else {
      const existing = memoryStore.rooms.find(r => r.roomNumber === roomNumber && (r.pgId || 'simran_pg') === pgId);
      if (existing) {
        return res.status(400).json({ success: false, message: `Room ${roomNumber} already exists in your PG` });
      }
      const newRoom = {
        _id: 'room_' + Date.now(),
        pgId,
        roomNumber,
        floor: Number(floor) || 1,
        capacity: Number(capacity) || 2,
        baseRent: Number(baseRent) || 5000,
        amenities: Array.isArray(amenities) ? amenities : ['Fan', 'Cupboard', 'WiFi'],
        isActive: true
      };
      memoryStore.rooms.push(newRoom);
      return res.status(201).json({ success: true, data: newRoom });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update room
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { floor, capacity, baseRent, amenities } = req.body;

    if (getMongoConnected()) {
      const updated = await Room.findByIdAndUpdate(
        id,
        { floor, capacity, baseRent, amenities },
        { new: true }
      );
      return res.json({ success: true, data: updated });
    } else {
      const idx = memoryStore.rooms.findIndex(r => r._id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Room not found' });
      memoryStore.rooms[idx] = {
        ...memoryStore.rooms[idx],
        ...req.body
      };
      return res.json({ success: true, data: memoryStore.rooms[idx] });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
