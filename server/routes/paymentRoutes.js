const express = require('express');
const router = express.Router();
const PaymentProof = require('../models/PaymentProof');
const Bill = require('../models/Bill');
const { memoryStore, getMongoConnected } = require('../dataStore');

// GET all payment proofs (Owner)
router.get('/', async (req, res) => {
  try {
    const { status, tenantId, pgId } = req.query;
    if (getMongoConnected()) {
      let query = {};
      if (status) query.status = status;
      if (tenantId) query.tenantId = tenantId;
      if (pgId && pgId !== 'all') query.pgId = pgId;
      const proofs = await PaymentProof.find(query).sort({ submissionDate: -1 });
      return res.json({ success: true, data: proofs });
    } else {
      let result = [...memoryStore.paymentProofs];
      if (status) result = result.filter(p => p.status === status);
      if (tenantId) result = result.filter(p => String(p.tenantId) === String(tenantId));
      if (pgId && pgId !== 'all') result = result.filter(p => (p.pgId || 'simran_pg') === pgId);
      result.sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate));
      return res.json({ success: true, data: result });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST Submit Payment Proof (Tenant)
router.post('/submit', async (req, res) => {
  try {
    const {
      billId,
      tenantId,
      tenantName,
      roomNumber,
      amount,
      paymentMethod = 'UPI',
      screenshotUrl = '',
      utrNumber = '',
      cashNote = '',
      pgId = 'simran_pg'
    } = req.body;

    if (!billId || !tenantId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'billId, tenantId, and amount are required'
      });
    }

    if (paymentMethod === 'Cash' && !cashNote) {
      return res.status(400).json({
        success: false,
        message: 'Please provide cash payment note e.g. "I paid cash to you on..."'
      });
    }

    if (paymentMethod === 'UPI' && !screenshotUrl && !utrNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either UPI screenshot proof or UTR/Transaction reference number'
      });
    }

    let proofDoc;

    if (getMongoConnected()) {
      proofDoc = await PaymentProof.create({
        billId,
        tenantId,
        tenantName,
        roomNumber,
        pgId,
        amount: Number(amount),
        paymentMethod,
        screenshotUrl,
        utrNumber,
        cashNote,
        status: 'Pending',
        submissionDate: new Date()
      });

      const bill = await Bill.findById(billId);
      if (bill) {
        const item = bill.tenantsBreakdown.find(t => String(t.tenant) === String(tenantId));
        if (item) {
          item.paymentStatus = 'Pending Verification';
          item.paymentMethod = paymentMethod;
          item.paymentProofId = proofDoc._id;
          await bill.save();
        }
      }

      return res.status(201).json({
        success: true,
        message: 'Payment proof submitted successfully! Awaiting owner verification.',
        data: proofDoc
      });
    } else {
      proofDoc = {
        _id: 'proof_' + Date.now(),
        billId,
        tenantId,
        tenantName,
        roomNumber,
        pgId,
        amount: Number(amount),
        paymentMethod,
        screenshotUrl,
        utrNumber,
        cashNote,
        status: 'Pending',
        submissionDate: new Date().toISOString()
      };
      memoryStore.paymentProofs.push(proofDoc);

      const bill = memoryStore.bills.find(b => b._id === billId);
      if (bill) {
        const item = bill.tenantsBreakdown.find(t => String(t.tenant) === String(tenantId));
        if (item) {
          item.paymentStatus = 'Pending Verification';
          item.paymentMethod = paymentMethod;
          item.paymentProofId = proofDoc._id;
        }
      }

      return res.status(201).json({
        success: true,
        message: 'Payment proof submitted successfully! Awaiting owner verification.',
        data: proofDoc
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT Verify Payment Proof (Owner: Approve or Reject)
router.put('/:id/verify', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, ownerRemark } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be 'Approved' or 'Rejected'" });
    }

    if (getMongoConnected()) {
      const proof = await PaymentProof.findById(id);
      if (!proof) return res.status(404).json({ success: false, message: 'Payment proof not found' });

      proof.status = status;
      proof.ownerRemark = ownerRemark || (status === 'Approved' ? 'Payment confirmed by owner' : 'Payment proof rejected');
      proof.verifiedAt = new Date();
      await proof.save();

      const bill = await Bill.findById(proof.billId);
      if (bill) {
        const item = bill.tenantsBreakdown.find(t => String(t.tenant) === String(proof.tenantId));
        if (item) {
          if (status === 'Approved') {
            item.paymentStatus = 'Paid';
            item.paidAmount = proof.amount;
            item.paymentMethod = proof.paymentMethod;
            item.paymentDate = new Date();
          } else {
            item.paymentStatus = 'Unpaid';
          }
          await bill.save();
        }
      }

      return res.json({
        success: true,
        message: `Payment proof ${status.toLowerCase()} successfully`,
        data: proof
      });
    } else {
      const proof = memoryStore.paymentProofs.find(p => p._id === id);
      if (!proof) return res.status(404).json({ success: false, message: 'Payment proof not found' });

      proof.status = status;
      proof.ownerRemark = ownerRemark || (status === 'Approved' ? 'Payment confirmed by owner' : 'Payment proof rejected');
      proof.verifiedAt = new Date().toISOString();

      const bill = memoryStore.bills.find(b => b._id === proof.billId);
      if (bill) {
        const item = bill.tenantsBreakdown.find(t => String(t.tenant) === String(proof.tenantId));
        if (item) {
          if (status === 'Approved') {
            item.paymentStatus = 'Paid';
            item.paidAmount = proof.amount;
            item.paymentMethod = proof.paymentMethod;
            item.paymentDate = new Date().toISOString();
          } else {
            item.paymentStatus = 'Unpaid';
          }
        }
      }

      return res.json({
        success: true,
        message: `Payment proof ${status.toLowerCase()} successfully`,
        data: proof
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
