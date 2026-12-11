const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');
const Tenant = require('../models/Tenant');
const Room = require('../models/Room');
const { memoryStore, getMongoConnected } = require('../dataStore');
const {
  getDaysInMonth,
  calculateTenantRent,
  calculateElectricityStayDays,
  splitElectricityBill
} = require('../utils/billingCalculator');

// Helper to compute room bill details
async function computeRoomBillData(roomNumber, billingMonth, billingYear, totalRoomElectricityBill, overrideDaysInMonth = null, pgId = 'simran_pg') {
  const bMonth = Number(billingMonth);
  const bYear = Number(billingYear);
  const elecBill = Number(totalRoomElectricityBill) || 0;

  // Previous month for electricity
  let prevMonth = bMonth - 1;
  let prevYear = bYear;
  if (prevMonth === 0) {
    prevMonth = 12;
    prevYear = bYear - 1;
  }

  // Get tenants assigned to this room
  let tenants = [];
  if (getMongoConnected()) {
    tenants = await Tenant.find({ roomNumber, pgId });
  } else {
    tenants = memoryStore.tenants.filter(t => t.roomNumber === roomNumber && (t.pgId || 'simran_pg') === pgId);
  }

  // Filter tenants who were active or moved out during the current/prev billing cycle
  const relevantTenants = tenants.filter(t => {
    if (t.status === 'Active') return true;
    if (t.status === 'Moved Out' && t.leavingDate) {
      const lDate = new Date(t.leavingDate);
      const lYear = lDate.getFullYear();
      const lMonth = lDate.getMonth() + 1;
      return (lYear === bYear && lMonth >= bMonth) || (lYear === prevYear && lMonth >= prevMonth);
    }
    return false;
  });

  // Calculate rent and electricity stay days for each roommate
  const tenantsCalculations = relevantTenants.map(t => {
    let vacationDaysPrevMonth = 0;
    if (t.vacations && t.vacations.length > 0) {
      t.vacations.forEach(v => {
        if (v.billingMonth === prevMonth && v.billingYear === prevYear) {
          vacationDaysPrevMonth += Number(v.days) || 0;
        }
      });
    }

    let vacationDaysCurrentMonth = 0;
    if (t.vacations && t.vacations.length > 0) {
      t.vacations.forEach(v => {
        if (v.billingMonth === bMonth && v.billingYear === bYear) {
          vacationDaysCurrentMonth += Number(v.days) || 0;
        }
      });
    }

    const tenantObj = {
      ... (t.toObject ? t.toObject() : t),
      vacationDaysCurrentMonth,
      vacationDaysPrevMonth
    };

    const rentResult = calculateTenantRent(tenantObj, bYear, bMonth, overrideDaysInMonth);
    const elecStayResult = calculateElectricityStayDays(tenantObj, prevYear, prevMonth, overrideDaysInMonth);

    return {
      tenantId: t._id,
      tenantName: t.name,
      phone: t.phone,
      bed: t.bed,
      baseRent: rentResult.baseRent,
      rentPayable: rentResult.rentPayable,
      rentStayDays: rentResult.rentStayDays,
      totalMonthDays: rentResult.totalMonthDays,
      rentRule: rentResult.ruleApplied,
      rentNote: rentResult.calculationNote,
      stayDays: elecStayResult.stayDays,
      elecStayNote: elecStayResult.note
    };
  });

  const splitResults = splitElectricityBill(elecBill, tenantsCalculations);

  let totalRoomAmount = 0;
  const tenantsBreakdown = splitResults.map(sr => {
    const totalPayable = Math.round((sr.rentPayable + sr.electricityShare) * 100) / 100;
    totalRoomAmount += totalPayable;
    return {
      tenant: sr.tenantId,
      tenantName: sr.tenantName,
      phone: sr.phone,
      bed: sr.bed,
      baseMonthlyRent: sr.baseRent,
      rentStayDays: sr.rentStayDays,
      totalMonthDays: sr.totalMonthDays,
      rentPayable: sr.rentPayable,
      rentRule: sr.rentRule,
      rentNote: sr.rentNote,
      electricityStayDays: sr.stayDays,
      electricityShare: sr.electricityShare,
      electricityFormula: sr.formulaNote,
      totalAmountPayable: totalPayable,
      paymentStatus: 'Unpaid',
      paidAmount: 0,
      paymentMethod: 'None'
    };
  });

  return {
    pgId,
    billingMonth: bMonth,
    billingYear: bYear,
    roomNumber,
    totalRoomElectricityBill: elecBill,
    electricityMonth: prevMonth,
    electricityYear: prevYear,
    totalRoomAmount: Math.round(totalRoomAmount * 100) / 100,
    tenantsBreakdown
  };
}

// GET all bills
router.get('/', async (req, res) => {
  try {
    const { month, year, roomNumber, pgId } = req.query;
    if (getMongoConnected()) {
      let query = {};
      if (month) query.billingMonth = Number(month);
      if (year) query.billingYear = Number(year);
      if (roomNumber) query.roomNumber = roomNumber;
      if (pgId && pgId !== 'all') query.pgId = pgId;
      const bills = await Bill.find(query).sort({ billingYear: -1, billingMonth: -1, roomNumber: 1 });
      return res.json({ success: true, data: bills });
    } else {
      let result = [...memoryStore.bills];
      if (month) result = result.filter(b => b.billingMonth === Number(month));
      if (year) result = result.filter(b => b.billingYear === Number(year));
      if (roomNumber) result = result.filter(b => b.roomNumber === roomNumber);
      if (pgId && pgId !== 'all') result = result.filter(b => (b.pgId || 'simran_pg') === pgId);
      return res.json({ success: true, data: result });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET bill by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (getMongoConnected()) {
      const bill = await Bill.findById(id);
      if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });
      return res.json({ success: true, data: bill });
    } else {
      const bill = memoryStore.bills.find(b => b._id === id);
      if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });
      return res.json({ success: true, data: bill });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST Preview Bill calculation before saving
router.post('/preview', async (req, res) => {
  try {
    const { roomNumber, billingMonth, billingYear, totalRoomElectricityBill, overrideDaysInMonth, pgId = 'simran_pg' } = req.body;
    if (!roomNumber || !billingMonth || !billingYear) {
      return res.status(400).json({ success: false, message: 'roomNumber, billingMonth, and billingYear are required' });
    }

    const previewData = await computeRoomBillData(
      roomNumber,
      billingMonth,
      billingYear,
      totalRoomElectricityBill,
      overrideDaysInMonth,
      pgId
    );

    return res.json({ success: true, data: previewData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST Generate & Save Bill
router.post('/generate', async (req, res) => {
  try {
    const { roomNumber, billingMonth, billingYear, totalRoomElectricityBill, notes, overrideDaysInMonth, pgId = 'simran_pg' } = req.body;
    if (!roomNumber || !billingMonth || !billingYear) {
      return res.status(400).json({ success: false, message: 'roomNumber, billingMonth, and billingYear are required' });
    }

    const billData = await computeRoomBillData(
      roomNumber,
      billingMonth,
      billingYear,
      totalRoomElectricityBill,
      overrideDaysInMonth,
      pgId
    );
    billData.notes = notes || `Billing for ${billingMonth}/${billingYear} (Rent) and electricity for previous month`;

    if (getMongoConnected()) {
      const roomDoc = await Room.findOne({ roomNumber, pgId });
      if (roomDoc) billData.room = roomDoc._id;

      const existing = await Bill.findOne({
        roomNumber,
        pgId,
        billingMonth: Number(billingMonth),
        billingYear: Number(billingYear)
      });

      if (existing) {
        Object.assign(existing, billData);
        await existing.save();
        return res.json({ success: true, message: `Updated bill for Room ${roomNumber}`, data: existing });
      }

      const newBill = await Bill.create(billData);
      return res.status(201).json({ success: true, message: `Generated new bill for Room ${roomNumber}`, data: newBill });
    } else {
      const existingIdx = memoryStore.bills.findIndex(
        b => b.roomNumber === roomNumber && (b.pgId || 'simran_pg') === pgId && b.billingMonth === Number(billingMonth) && b.billingYear === Number(billingYear)
      );

      if (existingIdx !== -1) {
        memoryStore.bills[existingIdx] = {
          ...memoryStore.bills[existingIdx],
          ...billData
        };
        return res.json({ success: true, message: `Updated bill for Room ${roomNumber}`, data: memoryStore.bills[existingIdx] });
      }

      const newBill = {
        _id: 'bill_' + Date.now(),
        ...billData,
        createdAt: new Date().toISOString()
      };
      memoryStore.bills.push(newBill);
      return res.status(201).json({ success: true, message: `Generated new bill for Room ${roomNumber}`, data: newBill });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT Update Tenant Payment Status directly by Owner
router.put('/:id/tenant-status', async (req, res) => {
  try {
    const { id } = req.params;
    const { tenantId, paymentStatus, paidAmount, paymentMethod } = req.body;

    if (!tenantId || !paymentStatus) {
      return res.status(400).json({ success: false, message: 'tenantId and paymentStatus are required' });
    }

    if (getMongoConnected()) {
      const bill = await Bill.findById(id);
      if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });

      const breakdown = bill.tenantsBreakdown.find(t => String(t.tenant) === String(tenantId));
      if (!breakdown) return res.status(404).json({ success: false, message: 'Tenant breakdown not found in this bill' });

      breakdown.paymentStatus = paymentStatus;
      if (paidAmount !== undefined) breakdown.paidAmount = Number(paidAmount);
      if (paymentMethod) breakdown.paymentMethod = paymentMethod;
      if (paymentStatus === 'Paid') breakdown.paymentDate = new Date();

      await bill.save();
      return res.json({ success: true, message: 'Payment status updated', data: bill });
    } else {
      const bill = memoryStore.bills.find(b => b._id === id);
      if (!bill) return res.status(404).json({ success: false, message: 'Bill not found' });

      const breakdown = bill.tenantsBreakdown.find(t => String(t.tenant) === String(tenantId));
      if (!breakdown) return res.status(404).json({ success: false, message: 'Tenant breakdown not found in this bill' });

      breakdown.paymentStatus = paymentStatus;
      if (paidAmount !== undefined) breakdown.paidAmount = Number(paidAmount);
      if (paymentMethod) breakdown.paymentMethod = paymentMethod;
      if (paymentStatus === 'Paid') breakdown.paymentDate = new Date().toISOString();

      return res.json({ success: true, message: 'Payment status updated', data: bill });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
