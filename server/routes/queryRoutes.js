const express = require('express');
const router = express.Router();
const Query = require('../models/Query');
const { memoryStore, getMongoConnected } = require('../dataStore');

// GET all queries (filtered by pgId or tenantId)
router.get('/', async (req, res) => {
  try {
    const { pgId, tenantId, status } = req.query;

    if (getMongoConnected()) {
      let queryFilter = {};
      if (pgId && pgId !== 'all') queryFilter.pgId = pgId;
      if (tenantId) queryFilter.tenantId = tenantId;
      if (status) queryFilter.status = status;

      const queries = await Query.find(queryFilter).sort({ createdAt: -1 });
      return res.json({ success: true, data: queries });
    } else {
      let result = [...memoryStore.queries];
      if (pgId && pgId !== 'all') result = result.filter(q => q.pgId === pgId);
      if (tenantId) result = result.filter(q => q.tenantId === tenantId);
      if (status) result = result.filter(q => q.status === status);
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json({ success: true, data: result });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST submit a new query (Tenant)
router.post('/', async (req, res) => {
  try {
    const {
      tenantId,
      tenantName,
      roomNumber = 'Unassigned',
      pgId = 'simran_pg',
      category = 'Overcharged Rent',
      subject,
      description,
      billPeriod = 'Current Month'
    } = req.body;

    if (!tenantName || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: 'Tenant name, subject, and description are required.'
      });
    }

    if (getMongoConnected()) {
      const newQuery = await Query.create({
        tenantId,
        tenantName,
        roomNumber,
        pgId,
        category,
        subject,
        description,
        billPeriod,
        status: 'Open'
      });
      return res.status(201).json({
        success: true,
        message: 'Your query has been submitted to the PG Owner. They will review it shortly.',
        data: newQuery
      });
    } else {
      const newQuery = {
        _id: 'query_' + Date.now(),
        tenantId: tenantId || 'tenant_guest',
        tenantName,
        roomNumber,
        pgId,
        category,
        subject,
        description,
        billPeriod,
        status: 'Open',
        ownerResponse: '',
        createdAt: new Date().toISOString()
      };
      memoryStore.queries.unshift(newQuery);
      return res.status(201).json({
        success: true,
        message: 'Your query has been submitted to the PG Owner. They will review it shortly.',
        data: newQuery
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT resolve or respond to a query (Owner)
router.put('/:id/resolve', async (req, res) => {
  try {
    const { id } = req.params;
    const { ownerResponse, status = 'Resolved' } = req.body;

    if (getMongoConnected()) {
      const q = await Query.findById(id);
      if (!q) return res.status(404).json({ success: false, message: 'Query not found' });

      q.ownerResponse = ownerResponse || q.ownerResponse;
      q.status = status;
      if (status === 'Resolved') q.resolvedAt = new Date();
      await q.save();

      return res.json({ success: true, message: `Query marked as ${status}`, data: q });
    } else {
      const q = memoryStore.queries.find(item => item._id === id);
      if (!q) return res.status(404).json({ success: false, message: 'Query not found' });

      q.ownerResponse = ownerResponse || q.ownerResponse;
      q.status = status;
      if (status === 'Resolved') q.resolvedAt = new Date().toISOString();

      return res.json({ success: true, message: `Query marked as ${status}`, data: q });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
