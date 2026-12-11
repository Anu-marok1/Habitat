require('dotenv').config();
const mongoose = require('mongoose');
const Room = require('./models/Room');
const Tenant = require('./models/Tenant');
const Bill = require('./models/Bill');
const PaymentProof = require('./models/PaymentProof');
const OwnerSettings = require('./models/OwnerSettings');
const User = require('./models/User');
const Query = require('./models/Query');

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found in environment.');
    process.exit(1);
  }

  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(uri);
  console.log('Connected successfully!');

  // Clear existing collections
  console.log('Clearing existing data...');
  await Promise.all([
    Room.deleteMany({}),
    Tenant.deleteMany({}),
    Bill.deleteMany({}),
    PaymentProof.deleteMany({}),
    OwnerSettings.deleteMany({}),
    User.deleteMany({}),
    Query.deleteMany({})
  ]);

  // 1. Owner Settings
  console.log('Creating PG Owner profiles...');
  const ownerSettingsList = [
    {
      pgId: 'simran_pg',
      ownerName: 'Simran Kaur',
      pgName: 'Simran PG & Luxury Co-Living',
      phone: '+91 98765 12345',
      email: 'simran@simranpg.com',
      upiId: 'simranpg@okhdfcbank',
      upiName: 'Simran PG Co-Living',
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=simranpg@okhdfcbank&pn=Simran%20PG&cu=INR',
      defaultRent: 6000,
      bankDetails: {
        accountNumber: '50100456789123',
        ifscCode: 'HDFC0004567',
        bankName: 'HDFC Bank, Koramangala Branch'
      }
    },
    {
      pgId: 'royal_pg',
      ownerName: 'Vikram Malhotra',
      pgName: 'Royal Living Executive PG',
      phone: '+91 98111 22233',
      email: 'vikram@royalpg.com',
      upiId: 'royalpg@okaxis',
      upiName: 'Royal Living PG',
      qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=royalpg@okaxis&pn=Royal%20Living&cu=INR',
      defaultRent: 6500,
      bankDetails: {
        accountNumber: '91234567890123',
        ifscCode: 'UTIB0001234',
        bankName: 'Axis Bank, Indiranagar Branch'
      }
    }
  ];
  await OwnerSettings.insertMany(ownerSettingsList);

  // 2. Rooms
  console.log('Creating PG Rooms...');
  const roomsData = [
    {
      pgId: 'simran_pg',
      roomNumber: '101',
      floor: 1,
      capacity: 2,
      baseRent: 6000,
      amenities: ['Split AC', 'Attached Washroom', 'Private Balcony', 'Geyser', 'Individual Wardrobes', 'Study Desks', 'Wi-Fi 300 Mbps'],
      isActive: true
    },
    {
      pgId: 'simran_pg',
      roomNumber: '102',
      floor: 1,
      capacity: 2,
      baseRent: 5500,
      amenities: ['Non-AC Standard', 'Large Window', 'Geyser', 'Study Tables', 'Cupboards', 'High-Speed Wi-Fi'],
      isActive: true
    },
    {
      pgId: 'simran_pg',
      roomNumber: '201',
      floor: 2,
      capacity: 2,
      baseRent: 7000,
      amenities: ['Inverter AC', 'Attached Luxury Washroom', 'Balcony Garden View', 'Mini Refrigerator', 'Geyser', 'Wi-Fi'],
      isActive: true
    },
    {
      pgId: 'simran_pg',
      roomNumber: '202',
      floor: 2,
      capacity: 2,
      baseRent: 6500,
      amenities: ['Split AC', 'Attached Bathroom', 'Ergonomic Workstations', 'Geyser', 'Wi-Fi'],
      isActive: true
    },
    {
      pgId: 'simran_pg',
      roomNumber: '301',
      floor: 3,
      capacity: 2,
      baseRent: 5000,
      amenities: ['Non-AC Budget', 'Terrace Access', 'Common Washroom', 'Study Table', 'Wi-Fi'],
      isActive: true
    },
    {
      pgId: 'royal_pg',
      roomNumber: 'R-101',
      floor: 1,
      capacity: 2,
      baseRent: 6500,
      amenities: ['AC Suite', 'Attached Bath', 'Power Backup', 'Smart TV'],
      isActive: true
    }
  ];
  const savedRooms = await Room.insertMany(roomsData);
  const roomMap = {};
  savedRooms.forEach(r => { roomMap[r.roomNumber] = r; });

  // 3. Tenants
  console.log('Creating Tenants with real Indian profiles...');
  const tenantsData = [
    // Room 101 - Pooja (Vacation Scenario A) & Neha (Full Month)
    {
      pgId: 'simran_pg',
      name: 'Pooja Sharma',
      phone: '9876543211',
      email: 'pooja@gmail.com',
      role: 'tenant',
      room: roomMap['101']._id,
      roomNumber: '101',
      bed: 'Bed 1',
      monthlyRent: 6000,
      joiningDate: new Date('2026-01-10'),
      status: 'Active',
      vacations: [
        {
          startDate: new Date('2026-10-01'),
          endDate: new Date('2026-10-15'),
          days: 15,
          billingMonth: 10,
          billingYear: 2026,
          reason: 'Diwali Festival Family Visit (15 Days Vacation)'
        }
      ]
    },
    {
      pgId: 'simran_pg',
      name: 'Neha Verma',
      phone: '9876543212',
      email: 'neha@gmail.com',
      role: 'tenant',
      room: roomMap['101']._id,
      roomNumber: '101',
      bed: 'Bed 2',
      monthlyRent: 6000,
      joiningDate: new Date('2026-01-10'),
      status: 'Active',
      vacations: []
    },

    // Room 102 - Aarav (Mid-Month Join Nov 20 - Scenario B) & Rohan (Leaving Nov 20 - Scenario C)
    {
      pgId: 'simran_pg',
      name: 'Aarav Patel',
      phone: '9876543213',
      email: 'aarav@gmail.com',
      role: 'tenant',
      room: roomMap['102']._id,
      roomNumber: '102',
      bed: 'Bed 1',
      monthlyRent: 5500,
      joiningDate: new Date('2026-11-20'),
      status: 'Active',
      vacations: []
    },
    {
      pgId: 'simran_pg',
      name: 'Rohan Gupta',
      phone: '9876543214',
      email: 'rohan@gmail.com',
      role: 'tenant',
      room: roomMap['102']._id,
      roomNumber: '102',
      bed: 'Bed 2',
      monthlyRent: 5500,
      joiningDate: new Date('2026-02-01'),
      leavingDate: new Date('2026-11-20'),
      isPermanentDeparture: true,
      status: 'Moved Out',
      vacations: []
    },

    // Room 201 - Ananya Iyer & Priya Nair
    {
      pgId: 'simran_pg',
      name: 'Ananya Iyer',
      phone: '9876543215',
      email: 'ananya@gmail.com',
      role: 'tenant',
      room: roomMap['201']._id,
      roomNumber: '201',
      bed: 'Bed 1',
      monthlyRent: 7000,
      joiningDate: new Date('2026-03-01'),
      status: 'Active',
      vacations: []
    },
    {
      pgId: 'simran_pg',
      name: 'Priya Nair',
      phone: '9876543216',
      email: 'priya@gmail.com',
      role: 'tenant',
      room: roomMap['201']._id,
      roomNumber: '201',
      bed: 'Bed 2',
      monthlyRent: 7000,
      joiningDate: new Date('2026-03-01'),
      status: 'Active',
      vacations: []
    },

    // Room 202 - Rahul Deshmukh & Kartik Sharma
    {
      pgId: 'simran_pg',
      name: 'Rahul Deshmukh',
      phone: '9876543217',
      email: 'rahul@gmail.com',
      role: 'tenant',
      room: roomMap['202']._id,
      roomNumber: '202',
      bed: 'Bed 1',
      monthlyRent: 6500,
      joiningDate: new Date('2026-04-15'),
      status: 'Active',
      vacations: []
    },
    {
      pgId: 'simran_pg',
      name: 'Kartik Sharma',
      phone: '9876543218',
      email: 'kartik@gmail.com',
      role: 'tenant',
      room: roomMap['202']._id,
      roomNumber: '202',
      bed: 'Bed 2',
      monthlyRent: 6500,
      joiningDate: new Date('2026-04-15'),
      status: 'Active',
      vacations: []
    },

    // Room 301 - Suresh Reddy (1 bed vacant)
    {
      pgId: 'simran_pg',
      name: 'Suresh Reddy',
      phone: '9876543219',
      email: 'suresh@gmail.com',
      role: 'tenant',
      room: roomMap['301']._id,
      roomNumber: '301',
      bed: 'Bed 1',
      monthlyRent: 5000,
      joiningDate: new Date('2026-06-01'),
      status: 'Active',
      vacations: []
    }
  ];
  const savedTenants = await Tenant.insertMany(tenantsData);
  const tenantMap = {};
  savedTenants.forEach(t => { tenantMap[t.name] = t; });

  // 4. Bills with exact Indian PG calculations
  console.log('Generating Bills for November 2026...');

  // Bill 1: Room 101 (Rent: Nov 2026, Elec: Oct 2026 ₹3,000)
  // Pooja stayed 15 days in Oct, Neha stayed 30 days. Total stay days = 45.
  // Pooja elec = (3000 * 15)/45 = 1000. Rent = 6000 (Rule 2). Total = 7000.
  // Neha elec = (3000 * 30)/45 = 2000. Rent = 6000 (Rule 1). Total = 8000.
  const bill101 = await Bill.create({
    pgId: 'simran_pg',
    billingMonth: 11,
    billingYear: 2026,
    billDate: new Date('2026-11-01'),
    room: roomMap['101']._id,
    roomNumber: '101',
    totalRoomElectricityBill: 3000,
    electricityMonth: 10,
    electricityYear: 2026,
    totalRoomAmount: 15000,
    notes: 'November 2026 Rent + October 2026 Electricity Bill (Diwali vacation applied for Pooja)',
    tenantsBreakdown: [
      {
        tenant: tenantMap['Pooja Sharma']._id,
        tenantName: 'Pooja Sharma',
        phone: '9876543211',
        bed: 'Bed 1',
        baseMonthlyRent: 6000,
        rentStayDays: 30,
        totalMonthDays: 30,
        rentPayable: 6000,
        rentRule: 'Rule 2: Full Monthly Rent (Vacation does not reduce rent)',
        rentNote: 'Full month rent ₹6,000. Per Rule 2, temporary home vacation does not reduce rent.',
        electricityStayDays: 15,
        electricityShare: 1000,
        electricityFormula: '(₹3,000 × 15 days) / 45 total days = ₹1,000 (33.3%)',
        totalAmountPayable: 7000,
        paymentStatus: 'Pending Verification',
        paidAmount: 7000,
        paymentMethod: 'UPI',
        paymentDate: new Date('2026-11-05T10:30:00Z')
      },
      {
        tenant: tenantMap['Neha Verma']._id,
        tenantName: 'Neha Verma',
        phone: '9876543212',
        bed: 'Bed 2',
        baseMonthlyRent: 6000,
        rentStayDays: 30,
        totalMonthDays: 30,
        rentPayable: 6000,
        rentRule: 'Rule 1: Normal Month (Full Rent)',
        rentNote: 'Full month rent for 30 days = ₹6,000',
        electricityStayDays: 30,
        electricityShare: 2000,
        electricityFormula: '(₹3,000 × 30 days) / 45 total days = ₹2,000 (66.7%)',
        totalAmountPayable: 8000,
        paymentStatus: 'Unpaid',
        paidAmount: 0,
        paymentMethod: 'None'
      }
    ]
  });

  // Bill 2: Room 102 (Rent: Nov 2026, Elec: Oct 2026 ₹2,200)
  // Aarav joined Nov 20: 11 stay days = (5500 * 11)/30 = 2016.67. Elec = 0. Total = 2016.67
  // Rohan moved out Nov 20: 20 stay days = (5500 * 20)/30 = 3666.67. Elec (30 days Oct) = 2200. Total = 5866.67
  const bill102 = await Bill.create({
    pgId: 'simran_pg',
    billingMonth: 11,
    billingYear: 2026,
    billDate: new Date('2026-11-01'),
    room: roomMap['102']._id,
    roomNumber: '102',
    totalRoomElectricityBill: 2200,
    electricityMonth: 10,
    electricityYear: 2026,
    totalRoomAmount: 7883.34,
    notes: 'Prorated Billing for Mid-Month Joining (Aarav) and Departure (Rohan)',
    tenantsBreakdown: [
      {
        tenant: tenantMap['Aarav Patel']._id,
        tenantName: 'Aarav Patel',
        phone: '9876543213',
        bed: 'Bed 1',
        baseMonthlyRent: 5500,
        rentStayDays: 11,
        totalMonthDays: 30,
        rentPayable: 2016.67,
        rentRule: 'Rule 3: New Tenant Joined on day 20',
        rentNote: 'Joined on 2026-11-20. Rent prorated: ₹5,500 × 11/30 days = ₹2,016.67',
        electricityStayDays: 0,
        electricityShare: 0,
        electricityFormula: 'Joined in November; ₹0 electricity share for October billing cycle',
        totalAmountPayable: 2016.67,
        paymentStatus: 'Unpaid',
        paidAmount: 0,
        paymentMethod: 'None'
      },
      {
        tenant: tenantMap['Rohan Gupta']._id,
        tenantName: 'Rohan Gupta',
        phone: '9876543214',
        bed: 'Bed 2',
        baseMonthlyRent: 5500,
        rentStayDays: 20,
        totalMonthDays: 30,
        rentPayable: 3666.67,
        rentRule: 'Rule 4: Permanently Leaving on day 20 (Moved Out)',
        rentNote: 'Permanently moving on 2026-11-20. Rent prorated: ₹5,500 × 20/30 days = ₹3,666.67',
        electricityStayDays: 30,
        electricityShare: 2200,
        electricityFormula: '(₹2,200 × 30 days) / 30 total days = ₹2,200 (100%)',
        totalAmountPayable: 5866.67,
        paymentStatus: 'Paid',
        paidAmount: 5866.67,
        paymentMethod: 'Cash',
        paymentDate: new Date('2026-11-04T12:00:00Z')
      }
    ]
  });

  // Bill 3: Room 201 (Rent: Nov 2026, Elec: Oct 2026 ₹3,400) - Both paid via UPI
  const bill201 = await Bill.create({
    pgId: 'simran_pg',
    billingMonth: 11,
    billingYear: 2026,
    billDate: new Date('2026-11-01'),
    room: roomMap['201']._id,
    roomNumber: '201',
    totalRoomElectricityBill: 3400,
    electricityMonth: 10,
    electricityYear: 2026,
    totalRoomAmount: 17400,
    notes: 'Premium AC Room 201 - Full Month Rent & Electricity',
    tenantsBreakdown: [
      {
        tenant: tenantMap['Ananya Iyer']._id,
        tenantName: 'Ananya Iyer',
        phone: '9876543215',
        bed: 'Bed 1',
        baseMonthlyRent: 7000,
        rentStayDays: 30,
        totalMonthDays: 30,
        rentPayable: 7000,
        rentRule: 'Rule 1: Normal Month (Full Rent)',
        rentNote: 'Full month charge = ₹7,000',
        electricityStayDays: 30,
        electricityShare: 1700,
        electricityFormula: '(₹3,400 × 30 days) / 60 total days = ₹1,700 (50%)',
        totalAmountPayable: 8700,
        paymentStatus: 'Paid',
        paidAmount: 8700,
        paymentMethod: 'UPI',
        paymentDate: new Date('2026-11-02T09:15:00Z')
      },
      {
        tenant: tenantMap['Priya Nair']._id,
        tenantName: 'Priya Nair',
        phone: '9876543216',
        bed: 'Bed 2',
        baseMonthlyRent: 7000,
        rentStayDays: 30,
        totalMonthDays: 30,
        rentPayable: 7000,
        rentRule: 'Rule 1: Normal Month (Full Rent)',
        rentNote: 'Full month charge = ₹7,000',
        electricityStayDays: 30,
        electricityShare: 1700,
        electricityFormula: '(₹3,400 × 30 days) / 60 total days = ₹1,700 (50%)',
        totalAmountPayable: 8700,
        paymentStatus: 'Paid',
        paidAmount: 8700,
        paymentMethod: 'UPI',
        paymentDate: new Date('2026-11-03T11:45:00Z')
      }
    ]
  });

  // Bill 4: Room 202 (Rent: Nov 2026, Elec: Oct 2026 ₹2,800)
  const bill202 = await Bill.create({
    pgId: 'simran_pg',
    billingMonth: 11,
    billingYear: 2026,
    billDate: new Date('2026-11-01'),
    room: roomMap['202']._id,
    roomNumber: '202',
    totalRoomElectricityBill: 2800,
    electricityMonth: 10,
    electricityYear: 2026,
    totalRoomAmount: 15800,
    notes: 'AC Room 202 - Workstation Desks',
    tenantsBreakdown: [
      {
        tenant: tenantMap['Rahul Deshmukh']._id,
        tenantName: 'Rahul Deshmukh',
        phone: '9876543217',
        bed: 'Bed 1',
        baseMonthlyRent: 6500,
        rentStayDays: 30,
        totalMonthDays: 30,
        rentPayable: 6500,
        rentRule: 'Rule 1: Normal Month (Full Rent)',
        rentNote: 'Full month rent = ₹6,500',
        electricityStayDays: 30,
        electricityShare: 1400,
        electricityFormula: '(₹2,800 × 30 days) / 60 total days = ₹1,400 (50%)',
        totalAmountPayable: 7900,
        paymentStatus: 'Paid',
        paidAmount: 7900,
        paymentMethod: 'Cash',
        paymentDate: new Date('2026-11-02T16:00:00Z')
      },
      {
        tenant: tenantMap['Kartik Sharma']._id,
        tenantName: 'Kartik Sharma',
        phone: '9876543218',
        bed: 'Bed 2',
        baseMonthlyRent: 6500,
        rentStayDays: 30,
        totalMonthDays: 30,
        rentPayable: 6500,
        rentRule: 'Rule 1: Normal Month (Full Rent)',
        rentNote: 'Full month rent = ₹6,500',
        electricityStayDays: 30,
        electricityShare: 1400,
        electricityFormula: '(₹2,800 × 30 days) / 60 total days = ₹1,400 (50%)',
        totalAmountPayable: 7900,
        paymentStatus: 'Pending Verification',
        paidAmount: 7900,
        paymentMethod: 'UPI',
        paymentDate: new Date('2026-11-06T14:20:00Z')
      }
    ]
  });

  // 5. Payment Proofs
  console.log('Adding verified payment proofs and UPI transaction IDs...');
  await PaymentProof.insertMany([
    {
      pgId: 'simran_pg',
      billId: bill101._id,
      tenantId: tenantMap['Pooja Sharma']._id,
      tenantName: 'Pooja Sharma',
      roomNumber: '101',
      amount: 7000,
      paymentMethod: 'UPI',
      screenshotUrl: 'https://images.unsplash.com/photo-1556742049-0a67e5572263?auto=format&fit=crop&w=400&q=80',
      utrNumber: 'UPI-HDFC-984210452391',
      cashNote: '',
      submissionDate: new Date('2026-11-05T10:30:00Z'),
      status: 'Pending',
      ownerRemark: ''
    },
    {
      pgId: 'simran_pg',
      billId: bill102._id,
      tenantId: tenantMap['Rohan Gupta']._id,
      tenantName: 'Rohan Gupta',
      roomNumber: '102',
      amount: 5866.67,
      paymentMethod: 'Cash',
      screenshotUrl: '',
      utrNumber: '',
      cashNote: 'Handed over cash ₹5,870 directly to Simran Kaur at the reception on 4th Nov.',
      submissionDate: new Date('2026-11-04T12:00:00Z'),
      status: 'Approved',
      ownerRemark: 'Cash ₹5,867 received in full. Verified and move-out clearance given.',
      verifiedAt: new Date('2026-11-04T13:00:00Z')
    },
    {
      pgId: 'simran_pg',
      billId: bill201._id,
      tenantId: tenantMap['Ananya Iyer']._id,
      tenantName: 'Ananya Iyer',
      roomNumber: '201',
      amount: 8700,
      paymentMethod: 'UPI',
      screenshotUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=400&q=80',
      utrNumber: 'GPay-ICICI-665421990812',
      cashNote: '',
      submissionDate: new Date('2026-11-02T09:15:00Z'),
      status: 'Approved',
      ownerRemark: 'Received on GPay. Verified with bank statement.',
      verifiedAt: new Date('2026-11-02T10:00:00Z')
    },
    {
      pgId: 'simran_pg',
      billId: bill201._id,
      tenantId: tenantMap['Priya Nair']._id,
      tenantName: 'Priya Nair',
      roomNumber: '201',
      amount: 8700,
      paymentMethod: 'UPI',
      screenshotUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=400&q=80',
      utrNumber: 'Paytm-SBIN-889021345610',
      cashNote: '',
      submissionDate: new Date('2026-11-03T11:45:00Z'),
      status: 'Approved',
      ownerRemark: 'Verified and approved.',
      verifiedAt: new Date('2026-11-03T12:30:00Z')
    },
    {
      pgId: 'simran_pg',
      billId: bill202._id,
      tenantId: tenantMap['Rahul Deshmukh']._id,
      tenantName: 'Rahul Deshmukh',
      roomNumber: '202',
      amount: 7900,
      paymentMethod: 'Cash',
      screenshotUrl: '',
      utrNumber: '',
      cashNote: 'Paid ₹7,900 cash in hand at the PG office on 2nd November evening.',
      submissionDate: new Date('2026-11-02T16:00:00Z'),
      status: 'Approved',
      ownerRemark: 'Cash ₹7,900 received and receipt provided.',
      verifiedAt: new Date('2026-11-02T16:30:00Z')
    },
    {
      pgId: 'simran_pg',
      billId: bill202._id,
      tenantId: tenantMap['Kartik Sharma']._id,
      tenantName: 'Kartik Sharma',
      roomNumber: '202',
      amount: 7900,
      paymentMethod: 'UPI',
      screenshotUrl: 'https://images.unsplash.com/photo-1556742049-0a67e5572263?auto=format&fit=crop&w=400&q=80',
      utrNumber: 'PhonePe-AXIS-445129087612',
      cashNote: '',
      submissionDate: new Date('2026-11-06T14:20:00Z'),
      status: 'Pending',
      ownerRemark: ''
    }
  ]);

  // 6. Tenant Dispute / Query Tickets
  console.log('Adding tenant query and dispute tickets...');
  await Query.insertMany([
    {
      pgId: 'simran_pg',
      tenantId: String(tenantMap['Pooja Sharma']._id),
      tenantName: 'Pooja Sharma',
      roomNumber: '101',
      category: 'Electricity Split Discrepancy',
      subject: 'Diwali 15-day vacation deduction for October electricity bill',
      description: 'Hi Simran Ma\'am, I was away in Delhi for 15 days from Oct 1 to Oct 15 for Diwali. Could you please confirm that my electricity share is calculated for 15 stay days only ((3000 * 15)/45 = ₹1,000) and not the full ₹1,500?',
      billPeriod: 'October/November 2026',
      status: 'In Review',
      ownerResponse: 'Hi Pooja, yes! Your 15 days stay has been applied correctly to the formula. Your electricity share is verified as ₹1,000. Rent remains ₹6,000 per PG policy.',
      createdAt: new Date('2026-11-02T11:00:00Z')
    },
    {
      pgId: 'simran_pg',
      tenantId: String(tenantMap['Aarav Patel']._id),
      tenantName: 'Aarav Patel',
      roomNumber: '102',
      category: 'Overcharged Rent',
      subject: 'Mid-month joining rent proration confirmation',
      description: 'Hello, I moved into Room 102 on 20th November. Requesting confirmation that my rent is prorated for 11 days (20th to 30th Nov) which comes to ₹2,016.67, with ₹0 electricity for October.',
      billPeriod: 'November 2026',
      status: 'Resolved',
      ownerResponse: 'Confirmed Aarav! Rule 3 is applied: Base rent ₹5,500 × 11 / 30 = ₹2,016.67. Zero electricity charges for October.',
      resolvedAt: new Date('2026-11-03T15:30:00Z'),
      createdAt: new Date('2026-11-03T10:00:00Z')
    },
    {
      pgId: 'simran_pg',
      tenantId: String(tenantMap['Kartik Sharma']._id),
      tenantName: 'Kartik Sharma',
      roomNumber: '202',
      category: 'Room Maintenance / Facilities',
      subject: 'Bathroom geyser heating inspection',
      description: 'Hi Simran Ma\'am, the geyser in Room 202 takes around 25 minutes to heat water in the morning. Could you please have the electrician inspect the heating coil?',
      billPeriod: 'November 2026',
      status: 'Open',
      ownerResponse: '',
      createdAt: new Date('2026-11-06T08:30:00Z')
    }
  ]);

  // 7. Users for Authentication with Distinct Credentials
  console.log('Creating auth accounts for Admins, Owners, and Tenants with distinct credentials...');
  const usersData = [
    {
      name: 'Super Admin',
      email: 'admin@habitat.com',
      password: 'Admin@Habitat2026',
      phone: '+91 99999 88888',
      role: 'admin',
      pgId: 'all'
    },
    {
      name: 'Simran Kaur',
      email: 'simran@habitat.com',
      password: 'Simran@Owner2026',
      phone: '+91 98765 12345',
      role: 'owner',
      pgId: 'simran_pg',
      pgName: 'Simran PG & Luxury Co-Living'
    },
    {
      name: 'Simran Kaur (Alias)',
      email: 'simran@simranpg.com',
      password: 'Simran@Owner2026',
      phone: '+91 98765 12345',
      role: 'owner',
      pgId: 'simran_pg',
      pgName: 'Simran PG & Luxury Co-Living'
    },
    {
      name: 'Vikram Malhotra',
      email: 'vikram@habitat.com',
      password: 'Vikram@Owner2026',
      phone: '+91 98111 22233',
      role: 'owner',
      pgId: 'royal_pg',
      pgName: 'Royal Living Executive PG'
    },
    {
      name: 'Vikram Malhotra (Alias)',
      email: 'vikram@royalpg.com',
      password: 'Vikram@Owner2026',
      phone: '+91 98111 22233',
      role: 'owner',
      pgId: 'royal_pg',
      pgName: 'Royal Living Executive PG'
    },
    {
      name: 'Pooja Sharma',
      email: 'pooja@gmail.com',
      password: 'Pooja@Room101',
      phone: '9876543211',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '101',
      bed: 'Bed 1',
      assigned: true,
      monthlyRent: 6000
    },
    {
      name: 'Neha Verma',
      email: 'neha@gmail.com',
      password: 'Neha@Room101',
      phone: '9876543212',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '101',
      bed: 'Bed 2',
      assigned: true,
      monthlyRent: 6000
    },
    {
      name: 'Aarav Patel',
      email: 'aarav@gmail.com',
      password: 'Aarav@Room102',
      phone: '9876543213',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '102',
      bed: 'Bed 1',
      assigned: true,
      monthlyRent: 5500
    },
    {
      name: 'Rohan Gupta',
      email: 'rohan@gmail.com',
      password: 'Rohan@Room102',
      phone: '9876543214',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '102',
      bed: 'Bed 2',
      assigned: true,
      monthlyRent: 5500
    },
    {
      name: 'Ananya Iyer',
      email: 'ananya@gmail.com',
      password: 'Ananya@Room201',
      phone: '9876543215',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '201',
      bed: 'Bed 1',
      assigned: true,
      monthlyRent: 7000
    },
    {
      name: 'Priya Nair',
      email: 'priya@gmail.com',
      password: 'Priya@Room201',
      phone: '9876543216',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '201',
      bed: 'Bed 2',
      assigned: true,
      monthlyRent: 7000
    },
    {
      name: 'Rahul Deshmukh',
      email: 'rahul@gmail.com',
      password: 'Rahul@Room202',
      phone: '9876543217',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '202',
      bed: 'Bed 1',
      assigned: true,
      monthlyRent: 6500
    },
    {
      name: 'Kartik Sharma',
      email: 'kartik@gmail.com',
      password: 'Kartik@Room202',
      phone: '9876543218',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '202',
      bed: 'Bed 2',
      assigned: true,
      monthlyRent: 6500
    },
    {
      name: 'Suresh Reddy',
      email: 'suresh@gmail.com',
      password: 'Suresh@Room301',
      phone: '9876543219',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '301',
      bed: 'Bed 1',
      assigned: true,
      monthlyRent: 5000
    },
    {
      name: 'Tanya Sen',
      email: 'tanya@gmail.com',
      password: 'Tanya@New2026',
      phone: '9812345670',
      role: 'tenant',
      pgId: 'simran_pg',
      roomNumber: '',
      bed: '',
      assigned: false, // New tenant awaiting room allocation
      monthlyRent: 5500
    }
  ];
  await User.insertMany(usersData);

  console.log('✅ ALL SAMPLE DATA INSERTED INTO MONGODB ATLAS SUCCESSFULLY!');
  console.log('Summary of inserted records:');
  console.log(`- Owners: ${ownerSettingsList.length}`);
  console.log(`- Rooms: ${roomsData.length}`);
  console.log(`- Tenants: ${tenantsData.length}`);
  console.log(`- Bills: 4 (with full stay-days split calculations)`);
  console.log(`- Payment Proofs: 6 (UPI & Cash)`);
  console.log(`- Dispute Queries: 3`);
  console.log(`- Users: ${usersData.length}`);

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed Error:', err);
  process.exit(1);
});
