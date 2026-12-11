const mongoose = require('mongoose');
const Room = require('./models/Room');
const Tenant = require('./models/Tenant');
const Bill = require('./models/Bill');
const PaymentProof = require('./models/PaymentProof');
const OwnerSettings = require('./models/OwnerSettings');
const Query = require('./models/Query');
const User = require('./models/User');

let isConnectedToMongo = false;

// In-memory mirror database
const memoryStore = {
  users: [],
  owners: [],
  rooms: [],
  tenants: [],
  bills: [],
  paymentProofs: [],
  queries: [],
  ownerSettings: null
};

function getInitialSeedData() {
  const defaultOwnerSettings = {
    _id: "owner_simran",
    pgId: "simran_pg",
    ownerName: "Simran Kaur",
    pgName: "Simran PG",
    phone: "+91 98765 12345",
    email: "simran@simranpg.com",
    upiId: "simranpg@okhdfcbank",
    upiName: "Simran PG",
    qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=simranpg@okhdfcbank&pn=Simran%20PG&cu=INR",
    defaultRent: 5000,
    bankDetails: {
      accountNumber: "50100456789123",
      ifscCode: "HDFC0004567",
      bankName: "HDFC Bank"
    }
  };

  const users = [
    {
      _id: "user_admin",
      name: "Super Admin",
      email: "admin@habitat.com",
      password: "Admin@Habitat2026",
      phone: "+91 99999 88888",
      role: "admin",
      pgId: "all"
    },
    {
      _id: "user_simran",
      name: "Simran Kaur",
      email: "simran@habitat.com",
      password: "Simran@Owner2026",
      phone: "+91 98765 12345",
      role: "owner",
      pgId: "simran_pg",
      pgName: "Simran PG & Luxury Co-Living"
    },
    {
      _id: "user_simran_alias",
      name: "Simran Kaur",
      email: "simran@simranpg.com",
      password: "Simran@Owner2026",
      phone: "+91 98765 12345",
      role: "owner",
      pgId: "simran_pg",
      pgName: "Simran PG & Luxury Co-Living"
    },
    {
      _id: "user_vikram",
      name: "Vikram Malhotra",
      email: "vikram@habitat.com",
      password: "Vikram@Owner2026",
      phone: "+91 98111 22233",
      role: "owner",
      pgId: "royal_pg",
      pgName: "Royal Living PG"
    },
    {
      _id: "user_vikram_alias",
      name: "Vikram Malhotra",
      email: "vikram@royalpg.com",
      password: "Vikram@Owner2026",
      phone: "+91 98111 22233",
      role: "owner",
      pgId: "royal_pg",
      pgName: "Royal Living PG"
    },
    {
      _id: "user_pooja",
      name: "Pooja Sharma",
      email: "pooja@gmail.com",
      password: "Pooja@Room101",
      phone: "9876543211",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "101",
      bed: "Bed 1",
      assigned: true
    },
    {
      _id: "user_neha",
      name: "Neha Verma",
      email: "neha@gmail.com",
      password: "Neha@Room101",
      phone: "9876543212",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "101",
      bed: "Bed 2",
      assigned: true
    },
    {
      _id: "user_aarav",
      name: "Aarav Patel",
      email: "aarav@gmail.com",
      password: "Aarav@Room102",
      phone: "9876543213",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "102",
      bed: "Bed 1",
      assigned: true
    },
    {
      _id: "user_rohan",
      name: "Rohan Gupta",
      email: "rohan@gmail.com",
      password: "Rohan@Room102",
      phone: "9876543214",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "102",
      bed: "Bed 2",
      assigned: true
    },
    {
      _id: "user_ananya",
      name: "Ananya Iyer",
      email: "ananya@gmail.com",
      password: "Ananya@Room201",
      phone: "9876543215",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "201",
      bed: "Bed 1",
      assigned: true
    },
    {
      _id: "user_priya",
      name: "Priya Nair",
      email: "priya@gmail.com",
      password: "Priya@Room201",
      phone: "9876543216",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "201",
      bed: "Bed 2",
      assigned: true
    },
    {
      _id: "user_rahul",
      name: "Rahul Deshmukh",
      email: "rahul@gmail.com",
      password: "Rahul@Room202",
      phone: "9876543217",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "202",
      bed: "Bed 1",
      assigned: true
    },
    {
      _id: "user_kartik",
      name: "Kartik Sharma",
      email: "kartik@gmail.com",
      password: "Kartik@Room202",
      phone: "9876543218",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "202",
      bed: "Bed 2",
      assigned: true
    },
    {
      _id: "user_suresh",
      name: "Suresh Reddy",
      email: "suresh@gmail.com",
      password: "Suresh@Room301",
      phone: "9876543219",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "301",
      bed: "Bed 1",
      assigned: true
    },
    {
      _id: "user_tanya",
      name: "Tanya Sen",
      email: "tanya@gmail.com",
      password: "Tanya@New2026",
      phone: "9812345670",
      role: "tenant",
      pgId: "simran_pg",
      roomNumber: "",
      bed: "",
      assigned: false // New tenant registered waiting for room assignment!
    }
  ];

  const owners = [
    defaultOwnerSettings,
    {
      _id: "owner_vikram",
      pgId: "royal_pg",
      ownerName: "Vikram Malhotra",
      pgName: "Royal Living PG",
      phone: "+91 98111 22233",
      email: "vikram@royalpg.com",
      upiId: "royalpg@okaxis",
      upiName: "Royal Living PG",
      qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=royalpg@okaxis&pn=Royal%20Living&cu=INR",
      defaultRent: 6000,
      bankDetails: {
        accountNumber: "91234567890123",
        ifscCode: "UTIB0001234",
        bankName: "Axis Bank"
      }
    }
  ];

  const rooms = [
    {
      _id: "room_101",
      pgId: "simran_pg",
      roomNumber: "101",
      floor: 1,
      capacity: 2,
      baseRent: 5000,
      amenities: ["AC", "Attached Washroom", "Balcony", "Geyser"],
      isActive: true
    },
    {
      _id: "room_102",
      pgId: "simran_pg",
      roomNumber: "102",
      floor: 1,
      capacity: 2,
      baseRent: 5000,
      amenities: ["Non-AC", "Study Table", "Cupboard", "Geyser"],
      isActive: true
    },
    {
      _id: "room_201",
      pgId: "simran_pg",
      roomNumber: "201",
      floor: 2,
      capacity: 2,
      baseRent: 5500,
      amenities: ["AC", "Balcony", "Attached Washroom"],
      isActive: true
    },
    // Room for Royal PG to demonstrate multi-owner functionality!
    {
      _id: "room_r101",
      pgId: "royal_pg",
      roomNumber: "R-101",
      floor: 1,
      capacity: 2,
      baseRent: 6000,
      amenities: ["AC", "High Speed WiFi", "Attached Bath"],
      isActive: true
    }
  ];

  const tenants = [
    {
      _id: "tenant_pooja",
      pgId: "simran_pg",
      name: "Pooja Sharma",
      phone: "9876543211",
      email: "pooja@gmail.com",
      role: "tenant",
      roomNumber: "101",
      bed: "Bed 1",
      monthlyRent: 5000,
      joiningDate: "2026-01-10T00:00:00.000Z",
      status: "Active",
      vacations: [
        {
          _id: "vac_1",
          startDate: "2026-10-01T00:00:00.000Z",
          endDate: "2026-10-15T00:00:00.000Z",
          days: 15,
          billingMonth: 10,
          billingYear: 2026,
          reason: "Home visit (Scenario A)"
        }
      ]
    },
    {
      _id: "tenant_neha",
      pgId: "simran_pg",
      name: "Neha Verma",
      phone: "9876543212",
      email: "neha@gmail.com",
      role: "tenant",
      roomNumber: "101",
      bed: "Bed 2",
      monthlyRent: 5000,
      joiningDate: "2026-01-10T00:00:00.000Z",
      status: "Active",
      vacations: []
    },
    {
      _id: "tenant_aarav",
      pgId: "simran_pg",
      name: "Aarav Patel",
      phone: "9876543213",
      email: "aarav@gmail.com",
      role: "tenant",
      roomNumber: "102",
      bed: "Bed 1",
      monthlyRent: 5000,
      joiningDate: "2026-11-20T00:00:00.000Z", // Joined 20th Nov (Scenario B)
      status: "Active",
      vacations: []
    },
    {
      _id: "tenant_rohan",
      pgId: "simran_pg",
      name: "Rohan Gupta",
      phone: "9876543214",
      email: "rohan@gmail.com",
      role: "tenant",
      roomNumber: "102",
      bed: "Bed 2",
      monthlyRent: 5000,
      joiningDate: "2026-02-01T00:00:00.000Z",
      leavingDate: "2026-11-20T00:00:00.000Z", // Leaves 20th Nov (Scenario C)
      isPermanentDeparture: true,
      status: "Moved Out",
      vacations: []
    }
  ];

  const bills = [
    {
      _id: "bill_room_101",
      pgId: "simran_pg",
      billingMonth: 11,
      billingYear: 2026,
      billDate: "2026-11-01T00:00:00.000Z",
      roomNumber: "101",
      totalRoomElectricityBill: 3000,
      electricityMonth: 10,
      electricityYear: 2026,
      totalRoomAmount: 13000,
      notes: "November Rent & October Electricity Bill",
      tenantsBreakdown: [
        {
          _id: "breakdown_pooja",
          tenant: "tenant_pooja",
          tenantName: "Pooja Sharma",
          phone: "9876543211",
          bed: "Bed 1",
          baseMonthlyRent: 5000,
          rentStayDays: 30,
          totalMonthDays: 30,
          rentPayable: 5000,
          rentRule: "Rule 2: Full Monthly Rent (Vacation does not reduce rent)",
          rentNote: "Full month rent ₹5000. Per Rule 2, temporary vacation does not reduce rent.",
          electricityStayDays: 15,
          electricityShare: 1000,
          electricityFormula: "(₹3000 × 15 days) / 45 total days = ₹1000 (33.3%)",
          totalAmountPayable: 6000,
          paymentStatus: "Pending Verification",
          paidAmount: 6000,
          paymentMethod: "UPI",
          paymentDate: "2026-11-05T10:30:00.000Z",
          paymentProofId: "proof_1"
        },
        {
          _id: "breakdown_neha",
          tenant: "tenant_neha",
          tenantName: "Neha Verma",
          phone: "9876543212",
          bed: "Bed 2",
          baseMonthlyRent: 5000,
          rentStayDays: 30,
          totalMonthDays: 30,
          rentPayable: 5000,
          rentRule: "Rule 1: Normal Month (Full Rent)",
          rentNote: "Full month charge for 30 days = ₹5000",
          electricityStayDays: 30,
          electricityShare: 2000,
          electricityFormula: "(₹3000 × 30 days) / 45 total days = ₹2000 (66.7%)",
          totalAmountPayable: 7000,
          paymentStatus: "Unpaid",
          paidAmount: 0,
          paymentMethod: "None"
        }
      ]
    },
    {
      _id: "bill_room_102",
      pgId: "simran_pg",
      billingMonth: 11,
      billingYear: 2026,
      billDate: "2026-11-01T00:00:00.000Z",
      roomNumber: "102",
      totalRoomElectricityBill: 2000,
      electricityMonth: 10,
      electricityYear: 2026,
      totalRoomAmount: 6166.66,
      notes: "Prorated Billing for Mid-Month Joining and Departure",
      tenantsBreakdown: [
        {
          _id: "breakdown_aarav",
          tenant: "tenant_aarav",
          tenantName: "Aarav Patel",
          phone: "9876543213",
          bed: "Bed 1",
          baseMonthlyRent: 5000,
          rentStayDays: 11,
          totalMonthDays: 30,
          rentPayable: 1833.33,
          rentRule: "Rule 3: New Tenant Joined on day 20",
          rentNote: "Joined on 2026-11-20. Rent prorated: ₹5000 × 11/30 days = ₹1833.33",
          electricityStayDays: 0,
          electricityShare: 0,
          electricityFormula: "Joined in November; ₹0 electricity share for October billing cycle",
          totalAmountPayable: 1833.33,
          paymentStatus: "Unpaid",
          paidAmount: 0,
          paymentMethod: "None"
        },
        {
          _id: "breakdown_rohan",
          tenant: "tenant_rohan",
          tenantName: "Rohan Gupta",
          phone: "9876543214",
          bed: "Bed 2",
          baseMonthlyRent: 5000,
          rentStayDays: 20,
          totalMonthDays: 30,
          rentPayable: 3333.33,
          rentRule: "Rule 4: Permanently Leaving on day 20 (Moved Out)",
          rentNote: "Permanently moving on 2026-11-20. Rent prorated: ₹5000 × 20/30 days = ₹3333.33",
          electricityStayDays: 30,
          electricityShare: 2000,
          electricityFormula: "(₹2000 × 30 days) / 30 total days = ₹2000 (100%)",
          totalAmountPayable: 5333.33,
          paymentStatus: "Paid",
          paidAmount: 5333.33,
          paymentMethod: "Cash",
          paymentDate: "2026-11-04T12:00:00.000Z",
          paymentProofId: "proof_2"
        }
      ]
    }
  ];

  const paymentProofs = [
    {
      _id: "proof_1",
      pgId: "simran_pg",
      billId: "bill_room_101",
      tenantId: "tenant_pooja",
      tenantName: "Pooja Sharma",
      roomNumber: "101",
      amount: 6000,
      paymentMethod: "UPI",
      screenshotUrl: "https://images.unsplash.com/photo-1556742049-0a67e5572263?auto=format&fit=crop&w=400&q=80",
      utrNumber: "UPI-HDFC-98421045",
      cashNote: "",
      submissionDate: "2026-11-05T10:30:00.000Z",
      status: "Pending",
      ownerRemark: ""
    },
    {
      _id: "proof_2",
      pgId: "simran_pg",
      billId: "bill_room_102",
      tenantId: "tenant_rohan",
      tenantName: "Rohan Gupta",
      roomNumber: "102",
      amount: 5333.33,
      paymentMethod: "Cash",
      screenshotUrl: "",
      utrNumber: "",
      cashNote: "I paid cash directly to Simran Kaur in hand on 4th November morning.",
      submissionDate: "2026-11-04T12:00:00.000Z",
      status: "Approved",
      ownerRemark: "Cash ₹5333 received in person. Verified and paid in full.",
      verifiedAt: "2026-11-04T13:00:00.000Z"
    }
  ];

  const queries = [
    {
      _id: "query_1",
      pgId: "simran_pg",
      tenantId: "tenant_pooja",
      tenantName: "Pooja Sharma",
      roomNumber: "101",
      category: "Electricity Split Discrepancy",
      subject: "Verification of 15 days vacation deduction for October electricity bill",
      description: "Hi Simran Ma'am, I was away for 15 days from Oct 1 to Oct 15 for home visit. Please verify that my electricity share is computed as (3000 * 15)/45 = ₹1,000 and not full.",
      billPeriod: "October/November 2026",
      status: "In Review",
      ownerResponse: "Hi Pooja, yes! Your 15 days stay has been applied correctly to the formula. Your electricity share is verified as ₹1,000.",
      createdAt: "2026-11-02T11:00:00.000Z"
    },
    {
      _id: "query_2",
      pgId: "simran_pg",
      tenantId: "tenant_aarav",
      tenantName: "Aarav Patel",
      roomNumber: "102",
      category: "Overcharged Rent",
      subject: "Query on mid-month join proration",
      description: "Hello, I joined on 20th November. Just wanted to confirm that I am only charged for 11 days (20th to 30th) which is ₹1833.33.",
      billPeriod: "November 2026",
      status: "Resolved",
      ownerResponse: "Confirmed Aarav, Rule 3 is applied and your rent is exactly ₹1,833.33.",
      resolvedAt: "2026-11-03T15:30:00.000Z",
      createdAt: "2026-11-03T10:00:00.000Z"
    }
  ];

  return { defaultOwnerSettings, users, owners, rooms, tenants, bills, paymentProofs, queries };
}

// Initialize memory store
const initialData = getInitialSeedData();
memoryStore.ownerSettings = initialData.defaultOwnerSettings;
memoryStore.users = initialData.users;
memoryStore.owners = initialData.owners;
memoryStore.rooms = initialData.rooms;
memoryStore.tenants = initialData.tenants;
memoryStore.bills = initialData.bills;
memoryStore.paymentProofs = initialData.paymentProofs;
memoryStore.queries = initialData.queries;

async function seedMongoIfEmpty() {
  if (!isConnectedToMongo) return;
  try {
    const roomCount = await Room.countDocuments();
    if (roomCount === 0) {
      console.log('Seeding initial demo data into MongoDB Atlas / local MongoDB...');
      const data = getInitialSeedData();
      await OwnerSettings.create(data.defaultOwnerSettings);
      await Room.insertMany(data.rooms);
      await Tenant.insertMany(data.tenants);
      await Bill.insertMany(data.bills);
      await PaymentProof.insertMany(data.paymentProofs);
      if (User) await User.insertMany(data.users).catch(() => {});
      if (Query) await Query.insertMany(data.queries).catch(() => {});
      console.log('MongoDB successfully seeded with Simran PG data.');
    }
  } catch (err) {
    console.warn('MongoDB seed warning:', err.message);
  }
}

function setMongoConnected(status) {
  isConnectedToMongo = status;
  if (status) {
    seedMongoIfEmpty();
  }
}

function getMongoConnected() {
  return isConnectedToMongo;
}

module.exports = {
  memoryStore,
  setMongoConnected,
  getMongoConnected,
  seedMongoIfEmpty
};
