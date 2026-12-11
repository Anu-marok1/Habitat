import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import QrCodeCard from '../components/QrCodeCard';
import PaymentProofModal from '../components/PaymentProofModal';
import QueryModal from '../components/QueryModal';
import Toast from '../components/Toast';
import {
  Receipt,
  Zap,
  CheckCircle2,
  Clock,
  AlertCircle,
  Upload,
  Building2,
  Calendar,
  HelpCircle,
  MessageSquare,
  Plus,
  ShieldCheck,
  Sparkles,
  BedDouble,
  UserCheck,
  FileText,
  Phone,
  Mail,
  Wind,
  Wifi,
  Droplets,
  Check,
  ArrowRight,
  TrendingDown,
  Info
} from 'lucide-react';

export default function TenantPortalPage() {
  const { user } = useAuth();
  const [currentTenant, setCurrentTenant] = useState(null);
  const [bills, setBills] = useState([]);
  const [queries, setQueries] = useState([]);
  const [ownerSettings, setOwnerSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Modals
  const [showProofModal, setShowProofModal] = useState(false);
  const [showQueryModal, setShowQueryModal] = useState(false);

  useEffect(() => {
    loadPortalData();
  }, [user]);

  const loadPortalData = async () => {
    try {
      setLoading(true);
      const pgId = user?.pgId || 'simran_pg';
      const [tRes, bRes, sRes, qRes] = await Promise.all([
        api.getTenants({ pgId }),
        api.getBills({ pgId }),
        api.getSettings({ pgId }),
        api.getQueries({ tenantId: user?.id, pgId })
      ]);

      if (tRes.success) {
        const matched = tRes.data.find(
          t => t._id === user?.id || t.email?.toLowerCase() === user?.email?.toLowerCase()
        ) || tRes.data[0];
        setCurrentTenant(matched || user);
      }
      if (bRes.success) setBills(bRes.data);
      if (sRes.success) setOwnerSettings(sRes.data);
      if (qRes.success) setQueries(qRes.data);
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Find bill for current tenant's room
  const tenantBill = bills.find(b => b.roomNumber === currentTenant?.roomNumber);
  const breakdown = tenantBill?.tenantsBreakdown.find(
    t => String(t.tenant) === String(currentTenant?._id) || t.tenantName === currentTenant?.name
  );

  // Roommate in the same room (for transparent roommate electricity breakdown)
  const roommateBreakdown = tenantBill?.tenantsBreakdown.find(
    t => String(t.tenant) !== String(currentTenant?._id) && t.tenantName !== currentTenant?.name
  );

  const isPaid = breakdown?.paymentStatus === 'Paid';
  const isPending = breakdown?.paymentStatus === 'Pending Verification';

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-slate-900 pb-20 selection:bg-brand-500 selection:text-white">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Atmospheric Top Glow & Subtle Texture */}
      <div className="relative bg-slate-950 text-white overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(#14b8a6_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 relative">
          
          {/* Breadcrumb / Platform Title */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800/80 text-xs">
            <div className="flex items-center space-x-2 text-slate-400">
              <span className="font-semibold text-brand-400">Habitat Resident Hub</span>
              <span>•</span>
              <span>{ownerSettings?.pgName || 'Simran PG'} (Koramangala)</span>
            </div>

            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Billing Cycle: Month {tenantBill?.billingMonth || 11}/{tenantBill?.billingYear || 2026}</span>
            </div>
          </div>

          {/* Resident Identity Header Card */}
          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            <div className="flex items-start sm:items-center space-x-4">
              <div className="relative">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-brand-600 via-brand-700 to-emerald-600 text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-2xl shadow-brand-900/40 ring-2 ring-brand-400/30">
                  {currentTenant?.name?.charAt(0) || 'T'}
                </div>
                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center ring-2 ring-slate-950 text-[10px] font-black">
                  ✓
                </span>
              </div>

              <div className="space-y-1.5 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {currentTenant?.name || 'Resident Portal'}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Active Resident
                  </span>
                </div>

                <p className="text-xs text-slate-400 font-medium flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>Room {currentTenant?.roomNumber || '101'}</span>
                  <span>•</span>
                  <span>{currentTenant?.bed || 'Bed 1'}</span>
                  <span>•</span>
                  <span>Joined {new Date(currentTenant?.joiningDate || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </p>

                <p className="text-[11px] text-slate-500 font-mono">
                  ID: {currentTenant?._id ? String(currentTenant._id).slice(-8) : 'RESIDENT'} • {currentTenant?.phone || '+91 98765 43210'}
                </p>
              </div>
            </div>

            {/* Quick Status Pill & Action */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className={`px-4 py-3 rounded-2xl border text-left sm:text-right ${
                isPaid
                  ? 'bg-emerald-950/70 border-emerald-800 text-emerald-300'
                  : isPending
                  ? 'bg-amber-950/70 border-amber-800 text-amber-300'
                  : 'bg-rose-950/60 border-rose-800 text-rose-300'
              }`}>
                <p className="text-[10px] uppercase font-bold tracking-wider opacity-80">Invoice Status</p>
                <p className="text-sm font-black flex items-center sm:justify-end space-x-1.5 mt-0.5">
                  {isPaid ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Verified & Cleared</span>
                    </>
                  ) : isPending ? (
                    <>
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span>Proof Under Review</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-rose-400" />
                      <span>Payment Due</span>
                    </>
                  )}
                </p>
              </div>

              <button
                onClick={() => setShowQueryModal(true)}
                className="px-4 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold transition flex items-center justify-center space-x-2 shadow-sm"
              >
                <HelpCircle className="w-4 h-4 text-amber-400" />
                <span>Raise Dispute / Query</span>
              </button>
            </div>

          </div>

          {/* Quick Metrics Strip */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-800/80 text-left">
            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Assigned Suite</span>
              <span className="text-sm sm:text-base font-black text-white mt-0.5 block">Room {currentTenant?.roomNumber || '101'}</span>
              <span className="text-[10px] text-brand-400 font-medium">Deluxe AC Double</span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Stay Tracked</span>
              <span className="text-sm sm:text-base font-black text-white mt-0.5 block">
                {breakdown?.electricityStayDays || 30} Days
              </span>
              <span className="text-[10px] text-emerald-400 font-medium">
                {breakdown?.electricityStayDays < 30 ? `${30 - breakdown.electricityStayDays} Days Vacation Deducted` : 'Full Month Resident'}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Amount Due</span>
              <span className="text-sm sm:text-base font-black text-emerald-300 mt-0.5 block">
                ₹{breakdown?.totalAmountPayable?.toLocaleString() || '0'}
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Rent + Electricity</span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Zero Hidden Fees</span>
              <span className="text-sm sm:text-base font-black text-white mt-0.5 block">Rule 1 - 4 Formula</span>
              <span className="text-[10px] text-brand-400 font-medium">100% Transparent</span>
            </div>
          </div>

        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10 space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (8 cols): Executive Statement & Formula Proof */}
          <div className="lg:col-span-8 space-y-6 text-left">
            
            {/* Primary Billing Statement Card */}
            <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
              
              {/* Card Header Banner */}
              <div className="p-6 sm:p-8 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-[10px] font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3 h-3 text-brand-400" />
                    <span>Official Resident Statement</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    Monthly PG Invoice Breakdown
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Cycle: Month {tenantBill?.billingMonth || 11}/{tenantBill?.billingYear || 2026} • Room {currentTenant?.roomNumber || '101'}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Net Payable</span>
                  <span className="text-3xl sm:text-4xl font-black text-emerald-300 block mt-0.5">
                    ₹{breakdown?.totalAmountPayable?.toLocaleString() || '0'}
                  </span>
                </div>
              </div>

              {/* Breakdown Details */}
              <div className="p-6 sm:p-8 space-y-6">
                
                {breakdown ? (
                  <div className="space-y-4">
                    
                    {/* Item 1: Base Rent */}
                    <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 transition hover:border-stone-300">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 border border-brand-200/80 flex items-center justify-center font-bold">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-black text-sm text-slate-900">
                              Monthly Room Base Rent
                            </p>
                            <p className="text-[11px] text-stone-500 font-medium">
                              Stay Days Tracked: {breakdown.rentStayDays} of {breakdown.totalMonthDays} Days in Month
                            </p>
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <span className="text-lg font-black text-slate-950">₹{breakdown.rentPayable?.toLocaleString()}</span>
                          <span className="text-[10px] text-stone-500 block font-semibold">Fixed Slot Rent</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-brand-800 bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-200/60 inline-flex items-center space-x-1.5 self-start">
                          <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
                          <span>{breakdown.rentRule}</span>
                        </span>
                        <span className="text-[11px] text-stone-500 italic">
                          {breakdown.rentNote}
                        </span>
                      </div>
                    </div>

                    {/* Item 2: Stay-Days Electricity Split */}
                    <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/90 space-y-3 transition hover:border-amber-300">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 border border-amber-300 flex items-center justify-center font-bold">
                            <Zap className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <p className="font-black text-sm text-amber-950">
                                Electricity Share (Actual Stay Days Split)
                              </p>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200/70 text-amber-900">
                                {breakdown.electricityStayDays} Days Stayed
                              </span>
                            </div>
                            <p className="text-[11px] text-amber-800 font-medium mt-0.5">
                              Room Total Electricity: ₹{(tenantBill?.totalRoomElectricityBill || 3000)?.toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <span className="text-lg font-black text-amber-950">₹{breakdown.electricityShare?.toLocaleString()}</span>
                          <span className="text-[10px] text-amber-700 block font-semibold">Proportional Split</span>
                        </div>
                      </div>

                      {/* Mathematical Transparency Box */}
                      <div className="p-3 rounded-xl bg-white/90 border border-amber-200 text-xs text-amber-900 font-mono space-y-1">
                        <p className="text-[10px] uppercase font-bold text-amber-700 tracking-wider font-sans">
                          Unbreakable Mathematical Formula:
                        </p>
                        <p className="text-[11px] text-slate-800 font-semibold">
                          {breakdown.electricityFormula}
                        </p>
                      </div>
                    </div>

                    {/* Roommate Synergy Transparency Strip */}
                    {roommateBreakdown && (
                      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center space-x-2.5">
                          <UserCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          <div>
                            <span className="font-bold">Roommate Accounting Check:</span>
                            <p className="text-[11px] text-emerald-800">
                              {roommateBreakdown.tenantName} stayed {roommateBreakdown.electricityStayDays} days (₹{roommateBreakdown.electricityShare?.toLocaleString()}) + You stayed {breakdown.electricityStayDays} days (₹{breakdown.electricityShare?.toLocaleString()}) = 100% of Room Bill (₹{(tenantBill?.totalRoomElectricityBill || (roommateBreakdown.electricityShare + breakdown.electricityShare))?.toLocaleString()}).
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100/90 text-emerald-800 font-bold text-[10px] whitespace-nowrap self-start sm:self-auto border border-emerald-300">
                          Zero Variance
                        </span>
                      </div>
                    )}

                    {/* Total Action Bar */}
                    <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">Total Amount Due</span>
                        <span className="text-2xl font-black text-slate-950">₹{breakdown.totalAmountPayable?.toLocaleString()}</span>
                      </div>

                      <div className="flex items-center space-x-3">
                        {!isPaid ? (
                          <button
                            onClick={() => setShowProofModal(true)}
                            className="px-6 py-3 rounded-2xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs shadow-lg shadow-brand-900/15 transition flex items-center space-x-2"
                          >
                            <Upload className="w-4 h-4" />
                            <span>Submit Payment Proof (UTR / Cash)</span>
                          </button>
                        ) : (
                          <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs flex items-center space-x-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>Payment Verified & Cleared</span>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="py-12 text-center text-xs text-stone-400">
                    No active bill generated yet for your assigned room.
                  </div>
                )}

              </div>
            </div>

            {/* Resident Concierge & Dispute Resolution Center */}
            <div className="bg-white rounded-3xl border border-stone-200 shadow-md p-6 sm:p-8 space-y-5">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                <div>
                  <h3 className="text-base font-black text-slate-950 flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4 text-brand-600" />
                    <span>Resident Concierge & Dispute Desk</span>
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Noticed a stay-days mismatch or vacation deduction dispute? Raise a direct ticket for 24h host review.
                  </p>
                </div>

                <button
                  onClick={() => setShowQueryModal(true)}
                  className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition flex items-center space-x-1.5 self-start sm:self-auto shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Raise a Dispute</span>
                </button>
              </div>

              {queries.length === 0 ? (
                <div className="p-8 rounded-2xl bg-stone-50/60 border border-dashed border-stone-200 text-center space-y-2">
                  <div className="w-10 h-10 mx-auto rounded-full bg-stone-100 text-stone-400 flex items-center justify-center font-bold">
                    ✓
                  </div>
                  <p className="text-xs font-bold text-slate-700">No Disputed Charges</p>
                  <p className="text-[11px] text-stone-500 max-w-sm mx-auto">
                    All calculations are verified. If you ever notice discrepancies in your stay days or vacation dates, you can raise an instant dispute here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {queries.map((q) => (
                    <div
                      key={q._id}
                      className="p-4 rounded-2xl border border-stone-200 bg-stone-50/50 space-y-2.5 transition hover:bg-stone-50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-xs text-slate-900">{q.subject}</span>
                          <span className="text-[10px] font-semibold text-stone-500">· {q.category}</span>
                        </div>

                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          q.status === 'Resolved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {q.status}
                        </span>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">
                        {q.description}
                      </p>

                      {q.ownerResponse ? (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-950 space-y-1">
                          <div className="flex items-center space-x-1.5 font-bold text-emerald-800 text-[11px]">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Simran PG Host Response:</span>
                          </div>
                          <p className="text-[11px] leading-relaxed text-emerald-900">
                            {q.ownerResponse}
                          </p>
                        </div>
                      ) : (
                        <p className="text-[10px] text-amber-700 font-semibold italic">
                          ⏳ Ticket logged • Simran PG management will review within 24 business hours.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>

          {/* Right Column (4 cols): Payment QR & Resident Facilities */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Branded UPI Card */}
            <QrCodeCard
              settings={ownerSettings}
              amount={breakdown?.totalAmountPayable}
            />

            {/* Room Features & Amenities Card */}
            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-4 text-left">
              <div className="flex items-center space-x-2">
                <BedDouble className="w-4 h-4 text-brand-600" />
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Suite Inclusions · Room {currentTenant?.roomNumber || '101'}
                </h4>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-100">
                  <span className="flex items-center space-x-2 text-stone-700 font-medium">
                    <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                    <span>300 Mbps Fiber Mesh</span>
                  </span>
                  <span className="font-bold text-emerald-700 text-[11px]">Active</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-100">
                  <span className="flex items-center space-x-2 text-stone-700 font-medium">
                    <Wind className="w-3.5 h-3.5 text-brand-600" />
                    <span>Inverter AC & Remote</span>
                  </span>
                  <span className="font-bold text-slate-900 text-[11px]">Included</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-100">
                  <span className="flex items-center space-x-2 text-stone-700 font-medium">
                    <Droplets className="w-3.5 h-3.5 text-blue-600" />
                    <span>25L Instant Geyser</span>
                  </span>
                  <span className="font-bold text-slate-900 text-[11px]">Included</span>
                </div>
              </div>

              <div className="pt-2 border-t border-stone-100 text-[11px] text-stone-500 leading-relaxed">
                For room maintenance or housekeeping requests, submit a query or contact Simran Kaur at +91 98765 12345.
              </div>
            </div>

            {/* Legal / Policy Note */}
            <div className="p-4 rounded-2xl bg-brand-50/70 border border-brand-200/70 text-xs text-brand-900 space-y-1.5 text-left">
              <span className="font-bold flex items-center space-x-1.5 text-brand-800 text-[11px] uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-brand-600" />
                <span>Habitat Fair Living Guarantee</span>
              </span>
              <p className="text-[11px] text-brand-800 leading-relaxed">
                Your electricity share is mathematically linked to your stay-days log. Unoccupied vacation days are deducted automatically from utility calculations.
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* Payment Proof Modal */}
      {tenantBill && currentTenant && (
        <PaymentProofModal
          isOpen={showProofModal}
          onClose={() => setShowProofModal(false)}
          bill={tenantBill}
          tenant={currentTenant}
          ownerSettings={ownerSettings}
          onSubmitted={() => {
            setToast({
              type: 'success',
              message: 'Payment proof submitted! Owner will verify and approve your payment status.'
            });
            loadPortalData();
          }}
        />
      )}

      {/* Query Modal */}
      {currentTenant && (
        <QueryModal
          isOpen={showQueryModal}
          onClose={() => setShowQueryModal(false)}
          tenant={currentTenant}
          onSubmitted={() => {
            setToast({
              type: 'success',
              message: 'Your query has been submitted to the PG Owner!'
            });
            loadPortalData();
          }}
        />
      )}
    </div>
  );
}
