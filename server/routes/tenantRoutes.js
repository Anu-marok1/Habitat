const express = require('express');
const router = express.Router();
const Tenant = require('../models/Tenant');
const Room = require('../models/Room');
const { memoryStore, getMongoConnected } = require('../dataStore');

// GET all tenants
router.get('/', async (req, res) => {
  try {
    const { status, roomNumber, pgId } = req.query;
    if (getMongoConnected()) {
      let query = {};
      if (status) query.status = status;
      if (roomNumber) query.roomNumber = roomNumber;
      if (pgId && pgId !== 'all') query.pgId = pgId;
      const tenants = await Tenant.find(query).sort({ roomNumber: 1, bed: 1 });
      return res.json({ success: true, data: tenants });
    } else {
      let result = [...memoryStore.tenants];
      if (status) result = result.filter(t => t.status === status);
      if (roomNumber) result = result.filter(t => t.roomNumber === roomNumber);
      if (pgId && pgId !== 'all') result = result.filter(t => (t.pgId || 'simran_pg') === pgId);
      return res.json({ success: true, data: result });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET tenant by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (getMongoConnected()) {
      const tenant = await Tenant.findById(id);
      if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });
      return res.json({ success: true, data: tenant });
    } else {
      const tenant = memoryStore.tenants.find(t => t._id === id);
      if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });
      return res.json({ success: true, data: tenant });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create new tenant
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, roomNumber, bed = 'Bed 1', monthlyRent = 5000, joiningDate, pgId = 'simran_pg' } = req.body;
    
    // Form validation
    if (!name || !phone || !email || !roomNumber || !joiningDate) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, email, room number, and joining date are required fields'
      });
    }

    if (getMongoConnected()) {
      // Check room capacity
      const activeOccupants = await Tenant.find({ roomNumber, pgId, status: 'Active' });
      if (activeOccupants.length >= 2) {
        return res.status(400).json({
          success: false,
          message: `Room ${roomNumber} is already fully occupied (max 2 roommates)`
        });
      }

      const tenant = await Tenant.create({
        name,
        phone,
        email,
        roomNumber,
        bed,
        pgId,
        monthlyRent: Number(monthlyRent),
        joiningDate: new Date(joiningDate),
        status: 'Active',
        vacations: []
      });
      return res.status(201).json({ success: true, data: tenant });
    } else {
      const activeOccupants = memoryStore.tenants.filter(
        t => t.roomNumber === roomNumber && (t.pgId || 'simran_pg') === pgId && t.status === 'Active'
      );
      if (activeOccupants.length >= 2) {
        return res.status(400).json({
          success: false,
          message: `Room ${roomNumber} is already fully occupied (max 2 roommates)`
        });
      }

      const newTenant = {
        _id: 'tenant_' + Date.now(),
        pgId,
        name,
        phone,
        email,
        role: 'tenant',
        roomNumber,
        bed,
        monthlyRent: Number(monthlyRent),
        joiningDate: new Date(joiningDate).toISOString(),
        status: 'Active',
        vacations: []
      };
      memoryStore.tenants.push(newTenant);
      return res.status(201).json({ success: true, data: newTenant });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update tenant
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (getMongoConnected()) {
      const updated = await Tenant.findByIdAndUpdate(id, req.body, { new: true });
      if (!updated) return res.status(404).json({ success: false, message: 'Tenant not found' });
      return res.json({ success: true, data: updated });
    } else {
      const idx = memoryStore.tenants.findIndex(t => t._id === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Tenant not found' });
      memoryStore.tenants[idx] = {
        ...memoryStore.tenants[idx],
        ...req.body
      };
      return res.json({ success: true, data: memoryStore.tenants[idx] });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST record temporary vacation (Rule 2)
router.post('/:id/vacation', async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate, days, billingMonth, billingYear, reason } = req.body;

    if (!startDate || !endDate || !days || !billingMonth || !billingYear) {
      return res.status(400).json({
        success: false,
        message: 'startDate, endDate, days, billingMonth, and billingYear are required'
      });
    }

    const vacationRecord = {
      _id: 'vac_' + Date.now(),
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      days: Number(days),
      billingMonth: Number(billingMonth),
      billingYear: Number(billingYear),
      reason: reason || 'Temporary vacation / home visit'
    };

    if (getMongoConnected()) {
      const tenant = await Tenant.findById(id);
      if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });
      tenant.vacations.push(vacationRecord);
      await tenant.save();
      return res.json({
        success: true,
        message: 'Vacation recorded successfully. Remember: Vacation reduces electricity stay days only, NOT rent.',
        data: tenant
      });
    } else {
      const tenant = memoryStore.tenants.find(t => t._id === id);
      if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });
      if (!tenant.vacations) tenant.vacations = [];
      tenant.vacations.push(vacationRecord);
      return res.json({
        success: true,
        message: 'Vacation recorded successfully. Remember: Vacation reduces electricity stay days only, NOT rent.',
        data: tenant
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST record permanent move out (Rule 4)
router.post('/:id/move-out', async (req, res) => {
  try {
    const { id } = req.params;
    const { leavingDate } = req.body;

    if (!leavingDate) {
      return res.status(400).json({ success: false, message: 'Leaving date is required' });
    }

    const leaveObj = new Date(leavingDate);

    if (getMongoConnected()) {
      const tenant = await Tenant.findById(id);
      if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });
      tenant.leavingDate = leaveObj;
      tenant.isPermanentDeparture = true;
      tenant.status = 'Moved Out';
      await tenant.save();
      return res.json({
        success: true,
        message: `Tenant ${tenant.name} marked as Moved Out permanently on ${leavingDate}. Rent & electricity will prorate up to departure date.`,
        data: tenant
      });
    } else {
      const tenant = memoryStore.tenants.find(t => t._id === id);
      if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });
      tenant.leavingDate = leaveObj.toISOString();
      tenant.isPermanentDeparture = true;
      tenant.status = 'Moved Out';
      return res.json({
        success: true,
        message: `Tenant ${tenant.name} marked as Moved Out permanently on ${leavingDate}. Rent & electricity will prorate up to departure date.`,
        data: tenant
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE tenant
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (getMongoConnected()) {
      await Tenant.findByIdAndDelete(id);
      return res.json({ success: true, message: 'Tenant deleted' });
    } else {
      const idx = memoryStore.tenants.findIndex(t => t._id === id);
      if (idx !== -1) memoryStore.tenants.splice(idx, 1);
      return res.json({ success: true, message: 'Tenant deleted' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
