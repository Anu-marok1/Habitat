import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import RoomCard from '../components/RoomCard';
import BillGeneratorModal from '../components/BillGeneratorModal';
import TenantModal from '../components/TenantModal';
import AssignRoomModal from '../components/AssignRoomModal';
import Toast from '../components/Toast';
import {
  Building2,
  Users,
  Receipt,
  CreditCard,
  Plus,
  Zap,
  CheckCircle,
  Clock,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  HelpCircle,
  UserPlus,
  Sliders,
  Calculator
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pgId = user?.pgId || 'simran_pg';
  const pgName = user?.pgName || 'Simran PG';

  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [queries, setQueries] = useState([]);
  const [unassignedTenants, setUnassignedTenants] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Modals state
  const [showBillModal, setShowBillModal] = useState(false);
  const [selectedRoomForBill, setSelectedRoomForBill] = useState('');
  const [showTenantModal, setShowTenantModal] = useState(false);
  const [assigningTenant, setAssigningTenant] = useState(null);

  // Response text for resolving query
  const [queryResponses, setQueryResponses] = useState({});

  // Interactive Live Split Simulator Box State
  const [simBill, setSimBill] = useState(3000);
  const [simDays1, setSimDays1] = useState(15);
  const [simDays2, setSimDays2] = useState(30);

  useEffect(() => {
    loadDashboardData();
  }, [pgId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [roomsRes, tenantsRes, billsRes, paymentsRes, queriesRes, unassignedRes, settingsRes] = await Promise.all([
        api.getRooms({ pgId }),
        api.getTenants({ pgId }),
        api.getBills({ pgId }),
        api.getPayments({ pgId }),
        api.getQueries({ pgId }),
        api.getUnassignedTenants(pgId),
        api.getSettings({ pgId })
      ]);

      if (roomsRes.success) setRooms(roomsRes.data);
      if (tenantsRes.success) setTenants(tenantsRes.data);
      if (billsRes.success) setBills(billsRes.data);
      if (paymentsRes.success) setPayments(paymentsRes.data);
      if (queriesRes.success) setQueries(queriesRes.data);
      if (unassignedRes.success) setUnassignedTenants(unassignedRes.data);
      if (settingsRes.success) setSettings(settingsRes.data);
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const activeTenants = tenants.filter(t => t.status === 'Active');
  const totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 2), 0);
  const pendingPayments = payments.filter(p => p.status === 'Pending');
  const openQueries = queries.filter(q => q.status !== 'Resolved');

  let totalBilled = 0;
  let totalCollected = 0;
  bills.forEach(bill => {
    bill.tenantsBreakdown.forEach(item => {
      totalBilled += item.totalAmountPayable || 0;
      if (item.paymentStatus === 'Paid') {
        totalCollected += item.paidAmount || item.totalAmountPayable || 0;
      }
    });
  });

  // Simulator calculation
  const totalSimDays = (Number(simDays1) || 0) + (Number(simDays2) || 0);
  const share1 = totalSimDays > 0 ? Math.round(((simBill * simDays1) / totalSimDays) * 100) / 100 : 0;
  const share2 = totalSimDays > 0 ? Math.round((simBill - share1) * 100) / 100 : 0;

  const handleApprovePayment = async (paymentId) => {
    try {
      const res = await api.verifyPaymentProof(paymentId, {
        status: 'Approved',
        ownerRemark: `Payment verified and approved by ${pgName}`
      });
      if (res.success) {
        setToast({ type: 'success', message: 'Payment approved and marked as Paid!' });
        loadDashboardData();
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    }
  };

  const handleResolveQuery = async (queryId) => {
    const responseText = queryResponses[queryId] || 'Discrepancy reviewed and adjusted according to billing rules.';
    try {
      const res = await api.resolveQuery(queryId, {
        ownerResponse: responseText,
        status: 'Resolved'
      });
      if (res.success) {
        setToast({ type: 'success', message: 'Tenant query resolved and response delivered!' });
        loadDashboardData();
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Loading {pgName} Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Toast notifications */}
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Hero Welcome Banner - Clean, Light, Real-world Design */}
      <div className="relative bg-gradient-to-br from-teal-50/90 via-emerald-50/60 to-white rounded-3xl p-6 sm:p-8 border border-teal-200/80 shadow-card overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-white/90 backdrop-blur-sm px-3.5 py-1 rounded-full text-xs font-bold text-teal-800 border border-teal-200 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{pgName} • Verified Property Portal • Sector 14</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Welcome back, {pgName}
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm max-w-2xl font-medium leading-relaxed">
              Online settlement ledger for monthly room rent, stay-day electricity splitting, and tenant payment verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setSelectedRoomForBill(rooms[0]?.roomNumber || '101');
                setShowBillModal(true);
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-700/20 transition-all flex items-center space-x-2 group"
            >
              <Receipt className="w-4 h-4 text-teal-100 group-hover:rotate-6 transition-transform" />
              <span>Calculate & Split Bill</span>
            </button>
            <button
              onClick={() => setShowTenantModal(true)}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition border border-slate-200 shadow-sm flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4 text-teal-600" />
              <span>Add Tenant</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="PG Occupancy"
          value={`${activeTenants.length} / ${totalCapacity}`}
          subtitle={`${totalCapacity - activeTenants.length} vacant beds across ${rooms.length} rooms`}
          icon={Users}
          color="indigo"
        />
        <StatCard
          title="Total Billed"
          value={`₹${Math.round(totalBilled).toLocaleString()}`}
          subtitle="Rent + Electricity split"
          icon={Receipt}
          color="purple"
        />
        <StatCard
          title="Collected"
          value={`₹${Math.round(totalCollected).toLocaleString()}`}
          subtitle={`₹${Math.round(totalBilled - totalCollected).toLocaleString()} pending`}
          icon={CheckCircle}
          color="emerald"
        />
        <StatCard
          title="Tenant Disputes"
          value={openQueries.length}
          subtitle={`${openQueries.length} open tickets to review`}
          icon={HelpCircle}
          color="amber"
        />
      </div>

      {/* INNOVATIVE FEATURE BOX: LIVE 2-ROOMMATE ELECTRICITY SPLIT SIMULATOR */}
      <div className="bg-white rounded-3xl border border-teal-200/90 p-6 sm:p-7 shadow-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-slate-900 text-base">Interactive Roommate Split Simulator</h3>
                <span className="text-[10px] font-bold bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full border border-teal-200">
                  Live Calculator
                </span>
              </div>
              <p className="text-xs text-slate-500">Test how temporary vacations & stay days instantly adjust roommate electricity shares</p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-3 py-1 rounded-xl border border-teal-100">
            Formula: (Bill × Days) / Total Days
          </span>
        </div>

        {/* Simulator Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <label className="block text-xs font-bold text-slate-700">Room Electricity Bill (₹)</label>
            <input
              type="number"
              step="100"
              value={simBill}
              onChange={(e) => setSimBill(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-extrabold text-teal-800 bg-white rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <p className="text-[10px] text-slate-400">Total room bill to split between roommates</p>
          </div>

          <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-200/60 space-y-2">
            <div className="flex justify-between text-xs font-bold text-teal-900">
              <span>Roommate 1 Stay Days (Pooja):</span>
              <span className="text-teal-700 font-extrabold">{simDays1} Days</span>
            </div>
            <input
              type="range"
              min="0"
              max="31"
              value={simDays1}
              onChange={(e) => setSimDays1(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <p className="text-[10px] text-teal-700">e.g. 15 days stayed (15 days home vacation)</p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/60 space-y-2">
            <div className="flex justify-between text-xs font-bold text-emerald-900">
              <span>Roommate 2 Stay Days (Neha):</span>
              <span className="text-emerald-700 font-extrabold">{simDays2} Days</span>
            </div>
            <input
              type="range"
              min="0"
              max="31"
              value={simDays2}
              onChange={(e) => setSimDays2(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <p className="text-[10px] text-emerald-700">Full month stay (30 days in PG)</p>
          </div>
        </div>

        {/* Live Visualizer Output */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-50 to-teal-50/40 border border-teal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Calculated Proportional Split</span>
            <div className="flex items-center space-x-4">
              <div>
                <span className="text-xs text-slate-600 font-semibold">Roommate 1 Share: </span>
                <span className="text-base font-black text-teal-700">₹{share1}</span>
                <span className="text-[11px] text-slate-400 ml-1">({totalSimDays > 0 ? ((simDays1 / totalSimDays) * 100).toFixed(1) : 0}%)</span>
              </div>
              <div className="pl-4 border-l border-slate-200">
                <span className="text-xs text-slate-600 font-semibold">Roommate 2 Share: </span>
                <span className="text-base font-black text-emerald-700">₹{share2}</span>
                <span className="text-[11px] text-slate-400 ml-1">({totalSimDays > 0 ? ((simDays2 / totalSimDays) * 100).toFixed(1) : 0}%)</span>
              </div>
            </div>
          </div>

          {/* Visual Ratio Bar */}
          <div className="w-full sm:w-64 space-y-1">
            <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden flex">
              <div
                style={{ width: `${totalSimDays > 0 ? (simDays1 / totalSimDays) * 100 : 50}%` }}
                className="bg-teal-600 h-full transition-all duration-300"
                title={`Roommate 1: ₹${share1}`}
              ></div>
              <div
                style={{ width: `${totalSimDays > 0 ? (simDays2 / totalSimDays) * 100 : 50}%` }}
                className="bg-emerald-500 h-full transition-all duration-300"
                title={`Roommate 2: ₹${share2}`}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
              <span>R1: {simDays1}d</span>
              <span>Total: ₹{simBill}</span>
              <span>R2: {simDays2}d</span>
            </div>
          </div>
        </div>
      </div>

      {/* UNASSIGNED TENANTS SECTION */}
      {unassignedTenants.length > 0 && (
        <div className="bg-white rounded-3xl border border-teal-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <UserPlus className="w-5 h-5 text-teal-600" />
              <h3 className="font-bold text-slate-900 text-base">New Tenant Sign-ups Awaiting Room Assignment</h3>
            </div>
            <span className="badge badge-pending">{unassignedTenants.length} Pending Assignment</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {unassignedTenants.map(t => (
              <div key={t._id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">{t.name}</p>
                  <p className="text-[11px] text-slate-500">{t.phone} • {t.email}</p>
                </div>
                <button
                  onClick={() => setAssigningTenant(t)}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm transition"
                >
                  Assign Room
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TENANT QUERIES & OVERCHARGE DISPUTES SECTION */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Tenant Queries & Billing Settlement Disputes</h3>
              <p className="text-xs text-slate-500">Tenants report overcharged rent, electricity split disputes, or stay-day calculations</p>
            </div>
          </div>
          <span className="badge badge-open">{openQueries.length} Open Issues</span>
        </div>

        {queries.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No queries or dispute tickets reported yet.</p>
        ) : (
          <div className="space-y-3">
            {queries.map(q => (
              <div
                key={q._id}
                className="p-4 rounded-2xl border border-slate-200/90 bg-white hover:border-slate-300 transition space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-slate-900">{q.tenantName}</span>
                    <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      Room {q.roomNumber}
                    </span>
                    <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                      {q.category}
                    </span>
                  </div>
                  <span className={`badge ${q.status === 'Resolved' ? 'badge-resolved' : 'badge-open'}`}>
                    {q.status}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-800">{q.subject}</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{q.description}</p>
                </div>

                {q.ownerResponse && (
                  <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-100 text-xs text-emerald-900">
                    <span className="font-bold block mb-0.5">Your Response:</span>
                    <p>{q.ownerResponse}</p>
                  </div>
                )}

                {q.status !== 'Resolved' && (
                  <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type resolution message to tenant (e.g. Discrepancy verified and adjusted)..."
                      value={queryResponses[q._id] || ''}
                      onChange={(e) => setQueryResponses({ ...queryResponses, [q._id]: e.target.value })}
                      className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <button
                      onClick={() => handleResolveQuery(q._id)}
                      className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition whitespace-nowrap"
                    >
                      Resolve & Send Reply
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Payment Proofs Review */}
      {pendingPayments.length > 0 && (
        <div className="bg-white rounded-3xl border border-amber-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-slate-900 text-base">Payment Proofs Awaiting Verification</h3>
            </div>
            <button
              onClick={() => navigate('/payments')}
              className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {pendingPayments.map(proof => (
              <div
                key={proof._id}
                className="p-4 rounded-2xl border border-slate-200 bg-amber-50/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center space-x-3">
                  {proof.screenshotUrl ? (
                    <img
                      src={proof.screenshotUrl}
                      alt="Proof"
                      className="w-14 h-14 rounded-xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs p-2 text-center">
                      Cash Note
                    </div>
                  )}
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 text-sm">{proof.tenantName}</span>
                      <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                        Room {proof.roomNumber}
                      </span>
                      <span className="text-xs font-extrabold text-teal-700">₹{proof.amount}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Method: <span className="font-semibold">{proof.paymentMethod}</span>
                      {proof.utrNumber && ` • UTR: ${proof.utrNumber}`}
                      {proof.cashNote && ` • "${proof.cashNote}"`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleApprovePayment(proof._id)}
                    className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition"
                  >
                    Approve Payment
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rooms Overview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{pgName} Rooms & Occupancy</h3>
            <p className="text-xs text-slate-500">2 roommates per room with automatic proportional electricity splitting</p>
          </div>
          <button
            onClick={() => navigate('/rooms')}
            className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center space-x-1"
          >
            <span>Manage All Rooms</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map(room => (
            <RoomCard
              key={room._id || room.roomNumber}
              room={room}
              onGenerateBill={(roomNum) => {
                setSelectedRoomForBill(roomNum);
                setShowBillModal(true);
              }}
              onAddTenant={() => {
                setShowTenantModal(true);
              }}
            />
          ))}
        </div>
      </div>

      {/* Modals */}
      <BillGeneratorModal
        isOpen={showBillModal}
        onClose={() => setShowBillModal(false)}
        rooms={rooms}
        defaultRoom={selectedRoomForBill}
        onGenerated={(newBill) => {
          setToast({ type: 'success', message: `Bill generated successfully for Room ${newBill.roomNumber}!` });
          loadDashboardData();
        }}
      />

      <TenantModal
        isOpen={showTenantModal}
        onClose={() => setShowTenantModal(false)}
        rooms={rooms}
        onSave={async (tenantData) => {
          const res = await api.createTenant({ ...tenantData, pgId });
          if (res.success) {
            setToast({ type: 'success', message: `Tenant ${tenantData.name} registered successfully in ${pgName}!` });
            loadDashboardData();
          }
        }}
      />

      <AssignRoomModal
        isOpen={!!assigningTenant}
        tenant={assigningTenant}
        rooms={rooms}
        onClose={() => setAssigningTenant(null)}
        onAssigned={async (assignData) => {
          const res = await api.assignRoom(assignData);
          if (res.success) {
            setToast({ type: 'success', message: res.message });
            loadDashboardData();
          }
        }}
      />
    </div>
  );
}
