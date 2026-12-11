const express = require('express');
const router = express.Router();
const User = require('../models/User');
const OwnerSettings = require('../models/OwnerSettings');
const Tenant = require('../models/Tenant');
const { memoryStore, getMongoConnected } = require('../dataStore');

// Helper: find user in MongoDB or in-memory and validate password
async function authenticateUser(email, password, roleFilter) {
  if (!email || !password) return null;
  const emailLower = email.toLowerCase().trim();

  // Try MongoDB first
  if (getMongoConnected()) {
    const query = { email: emailLower };
    if (roleFilter) query.role = roleFilter;
    const dbUser = await User.findOne(query);
    if (dbUser && dbUser.password === password) {
      return dbUser.toObject();
    }
    // If DB user exists but password wrong, don't fall through
    if (dbUser) return 'WRONG_PASSWORD';
  }

  // Fallback to in-memory store
  let users = memoryStore.users.filter(u => u.email.toLowerCase() === emailLower);
  if (roleFilter) users = users.filter(u => u.role === roleFilter);
  if (users.length > 0) {
    const matched = users.find(u => u.password === password);
    if (matched) return matched;
    return 'WRONG_PASSWORD';
  }

  return null; // Not found
}

// POST Login — unified with real password check
router.post('/login', async (req, res) => {
  try {
    const { email, password, role = 'owner' } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    // Admin login
    if (role === 'admin') {
      const result = await authenticateUser(email, password, 'admin');
      if (result === 'WRONG_PASSWORD') {
        return res.status(401).json({ success: false, message: 'Invalid password for admin account.' });
      }
      if (!result) {
        return res.status(404).json({ success: false, message: 'Admin account not found.' });
      }
      return res.json({
        success: true,
        user: {
          id: result._id,
          name: result.name,
          email: result.email,
          role: 'admin',
          pgId: 'all'
        },
        token: `jwt-admin-${Date.now()}`
      });
    }

    // Owner login
    if (role === 'owner') {
      const result = await authenticateUser(email, password, 'owner');
      if (result === 'WRONG_PASSWORD') {
        return res.status(401).json({ success: false, message: 'Invalid password. Please check your owner credentials.' });
      }
      if (!result) {
        return res.status(404).json({ success: false, message: 'No owner account found with this email. Please register your PG first.' });
      }

      // Try to fetch richer PG info from owner settings
      let pgName = result.pgName || 'My PG';
      if (getMongoConnected()) {
        const settings = await OwnerSettings.findOne({ pgId: result.pgId });
        if (settings) pgName = settings.pgName || pgName;
      } else {
        const settings = memoryStore.owners.find(o => o.pgId === result.pgId);
        if (settings) pgName = settings.pgName || pgName;
      }

      return res.json({
        success: true,
        user: {
          id: result._id,
          name: result.name,
          email: result.email,
          role: 'owner',
          pgId: result.pgId,
          pgName
        },
        token: `jwt-owner-${Date.now()}`
      });
    }

    // Tenant login
    const result = await authenticateUser(email, password, 'tenant');
    if (result === 'WRONG_PASSWORD') {
      return res.status(401).json({ success: false, message: 'Invalid password. Please check your tenant credentials.' });
    }
    if (!result) {
      return res.status(404).json({ success: false, message: 'No tenant account found with this email. Please sign up first.' });
    }

    // Enrich with tenant collection data (room, bed, etc.)
    let tenantData = null;
    if (getMongoConnected()) {
      tenantData = await Tenant.findOne({ email: result.email.toLowerCase() });
    } else {
      tenantData = memoryStore.tenants.find(t => t.email.toLowerCase() === result.email.toLowerCase());
    }

    return res.json({
      success: true,
      user: {
        id: result._id,
        name: result.name,
        email: result.email,
        phone: result.phone || (tenantData && tenantData.phone) || '',
        roomNumber: result.roomNumber || (tenantData && tenantData.roomNumber) || '',
        bed: result.bed || (tenantData && tenantData.bed) || '',
        role: 'tenant',
        pgId: result.pgId || 'simran_pg',
        assigned: result.assigned !== undefined ? result.assigned : !!(tenantData && tenantData.roomNumber)
      },
      token: `jwt-tenant-${Date.now()}`
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST Register New PG Owner (Multi-owner capability!)
router.post('/register-owner', async (req, res) => {
  try {
    const { ownerName, pgName, email, password, phone, upiId } = req.body;

    if (!ownerName || !pgName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Owner name, PG name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    // Check both DB and memory
    let existing = null;
    if (getMongoConnected()) {
      existing = await User.findOne({ email: email.toLowerCase() });
    }
    if (!existing) {
      existing = memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    }
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const pgId = 'pg_' + Date.now();
    const cleanUpi = upiId || `${pgName.toLowerCase().replace(/[^a-z0-9]/g, '')}@okaxis`;

    const newOwnerSettings = {
      pgId,
      ownerName,
      pgName,
      phone: phone || '+91 98000 00000',
      email: email.toLowerCase(),
      upiId: cleanUpi,
      upiName: pgName,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=${encodeURIComponent(cleanUpi)}&pn=${encodeURIComponent(pgName)}&cu=INR`,
      defaultRent: 5000,
      bankDetails: {
        accountNumber: '50100' + Math.floor(100000000 + Math.random() * 900000000),
        ifscCode: 'HDFC000' + Math.floor(1000 + Math.random() * 9000),
        bankName: 'HDFC Bank'
      }
    };

    const newUserData = {
      name: ownerName,
      email: email.toLowerCase(),
      password,
      phone,
      role: 'owner',
      pgId,
      pgName
    };

    if (getMongoConnected()) {
      const savedUser = await User.create(newUserData);
      await OwnerSettings.create(newOwnerSettings);
      newUserData._id = savedUser._id;
    } else {
      newUserData._id = 'user_' + Date.now();
      newOwnerSettings._id = 'owner_' + Date.now();
      memoryStore.users.push(newUserData);
      memoryStore.owners.push(newOwnerSettings);
    }

    // Create 2 starter rooms for the new owner
    const roomsToCreate = [
      { pgId, roomNumber: '101', floor: 1, capacity: 2, baseRent: 5000, amenities: ['Attached Washroom', 'Geyser', 'Cupboard', 'WiFi'], isActive: true },
      { pgId, roomNumber: '102', floor: 1, capacity: 2, baseRent: 5000, amenities: ['Fan', 'Cupboard', 'Study Table'], isActive: true }
    ];
    if (getMongoConnected()) {
      const Room = require('../models/Room');
      await Room.insertMany(roomsToCreate);
    } else {
      roomsToCreate.forEach((r, i) => { r._id = 'room_' + Date.now() + '_' + i; memoryStore.rooms.push(r); });
    }

    return res.status(201).json({
      success: true,
      message: `Welcome ${ownerName}! Your PG "${pgName}" has been created.`,
      user: {
        id: newUserData._id,
        name: ownerName,
        email: email.toLowerCase(),
        role: 'owner',
        pgId,
        pgName
      },
      token: `jwt-owner-${Date.now()}`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST Register New Tenant
router.post('/register-tenant', async (req, res) => {
  try {
    const { name, email, password, phone, pgId = 'simran_pg' } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ success: false, message: 'Name, email, password, and phone are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    let existing = null;
    if (getMongoConnected()) {
      existing = await User.findOne({ email: email.toLowerCase() });
    }
    if (!existing) {
      existing = memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    }
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const newUserData = {
      name,
      email: email.toLowerCase(),
      password,
      phone,
      role: 'tenant',
      pgId,
      roomNumber: '',
      bed: '',
      assigned: false,
      monthlyRent: 5000
    };

    if (getMongoConnected()) {
      const savedUser = await User.create(newUserData);
      newUserData._id = savedUser._id;
    } else {
      newUserData._id = 'user_t_' + Date.now();
      memoryStore.users.push(newUserData);
    }

    return res.status(201).json({
      success: true,
      message: 'Account created! The PG Owner will assign you a room shortly.',
      user: {
        id: newUserData._id,
        name,
        email: email.toLowerCase(),
        phone,
        role: 'tenant',
        pgId,
        roomNumber: '',
        bed: '',
        assigned: false
      },
      token: `jwt-tenant-${Date.now()}`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET Unassigned Tenants for Owner
router.get('/unassigned-tenants', async (req, res) => {
  try {
    const { pgId = 'simran_pg' } = req.query;
    if (getMongoConnected()) {
      const unassigned = await User.find({ role: 'tenant', assigned: false, ...(pgId !== 'all' ? { pgId } : {}) });
      return res.json({ success: true, data: unassigned });
    }
    const unassigned = memoryStore.users.filter(u => u.role === 'tenant' && !u.assigned && (pgId === 'all' || u.pgId === pgId));
    res.json({ success: true, data: unassigned });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST Owner Assigns Room to Unassigned Tenant
router.post('/assign-room', async (req, res) => {
  try {
    const { userId, roomNumber, bed = 'Bed 1', monthlyRent = 5000, joiningDate } = req.body;

    if (!userId || !roomNumber) {
      return res.status(400).json({ success: false, message: 'userId and roomNumber are required.' });
    }

    if (getMongoConnected()) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      user.roomNumber = roomNumber;
      user.bed = bed;
      user.assigned = true;
      user.monthlyRent = Number(monthlyRent) || 5000;
      await user.save();

      // Also create in Tenant collection
      const existingTenant = await Tenant.findOne({ email: user.email.toLowerCase() });
      if (existingTenant) {
        existingTenant.roomNumber = roomNumber;
        existingTenant.bed = bed;
        existingTenant.status = 'Active';
        await existingTenant.save();
      } else {
        await Tenant.create({
          pgId: user.pgId || 'simran_pg',
          name: user.name,
          phone: user.phone,
          email: user.email,
          role: 'tenant',
          roomNumber,
          bed,
          monthlyRent: Number(monthlyRent) || 5000,
          joiningDate: joiningDate || new Date(),
          status: 'Active',
          vacations: []
        });
      }

      return res.json({
        success: true,
        message: `Tenant ${user.name} assigned to Room ${roomNumber} (${bed})!`,
        data: user
      });
    }

    // Fallback: in-memory
    const user = memoryStore.users.find(u => u._id === userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.roomNumber = roomNumber;
    user.bed = bed;
    user.assigned = true;
    user.monthlyRent = Number(monthlyRent) || 5000;
    user.joiningDate = joiningDate || new Date().toISOString();

    const existingTenant = memoryStore.tenants.find(t => t.email.toLowerCase() === user.email.toLowerCase());
    if (existingTenant) {
      existingTenant.roomNumber = roomNumber;
      existingTenant.bed = bed;
      existingTenant.status = 'Active';
    } else {
      memoryStore.tenants.push({
        _id: 'tenant_' + user._id,
        pgId: user.pgId || 'simran_pg',
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: 'tenant',
        roomNumber,
        bed,
        monthlyRent: Number(monthlyRent) || 5000,
        joiningDate: user.joiningDate,
        status: 'Active',
        vacations: []
      });
    }

    res.json({
      success: true,
      message: `Tenant ${user.name} assigned to Room ${roomNumber} (${bed})!`,
      data: user
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
