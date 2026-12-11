import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import BillDetailCard from '../components/BillDetailCard';
import BillGeneratorModal from '../components/BillGeneratorModal';
import Toast from '../components/Toast';
import { Receipt, Plus, Calculator, Zap, Eye, X } from 'lucide-react';

export default function BillsPage() {
  const { user } = useAuth();
  const pgId = user?.pgId || 'simran_pg';
  const pgName = user?.pgName || 'Simran PG';

  const [bills, setBills] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [showGeneratorModal, setShowGeneratorModal] = useState(false);
  const [proofModalData, setProofModalData] = useState(null);

  useEffect(() => {
    loadBills();
  }, [pgId]);

  const loadBills = async () => {
    try {
      setLoading(true);
      const [bRes, rRes] = await Promise.all([
        api.getBills({ pgId }),
        api.getRooms({ pgId })
      ]);
      if (bRes.success) setBills(bRes.data);
      if (rRes.success) setRooms(rRes.data);
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePaymentStatus = async (billId, tenantId, paymentStatus, paidAmount, paymentMethod) => {
    try {
      const res = await api.updateTenantPaymentStatus(billId, {
        tenantId,
        paymentStatus,
        paidAmount,
        paymentMethod
      });
      if (res.success) {
        setToast({ type: 'success', message: `Status updated to ${paymentStatus}` });
        loadBills();
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    }
  };

  const handleViewProof = async (proofId) => {
    try {
      const res = await api.getPayments({ pgId });
      if (res.success) {
        const found = res.data.find(p => p._id === proofId);
        if (found) {
          setProofModalData(found);
        } else {
          setToast({ type: 'warning', message: 'Proof record not found' });
        }
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{pgName} Monthly Settlement & Bills</h1>
          <p className="text-xs text-slate-500 font-medium">
            Rent is billed for the current month • Electricity is billed for the previous month and split proportionally
          </p>
        </div>
        <button
          onClick={() => setShowGeneratorModal(true)}
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
        >
          <Calculator className="w-4 h-4" />
          <span>New Bill / Split Calculator</span>
        </button>
      </div>

      {/* Electricity Splitting Formula Banner */}
      <div className="bg-gradient-to-r from-amber-50 to-teal-50/40 border border-amber-200/80 rounded-3xl p-5 text-xs space-y-2.5 shadow-sm">
        <div className="flex items-center space-x-2 text-amber-950 font-bold">
          <Zap className="w-4 h-4 text-amber-600" />
          <span>Automated Electricity Splitting Formula Applied:</span>
        </div>
        <div className="bg-white/90 p-3 rounded-xl border border-amber-200/80 font-mono text-slate-800 text-center font-bold shadow-inner">
          Individual Electricity Share = (Total Room Electricity Bill × Individual Stay Days) / (Total Stay Days of Both Roommates)
        </div>
        <p className="text-amber-900 text-[11px] leading-relaxed">
          • If both stayed equal days $\rightarrow$ 50-50 equal split.<br />
          • If one was on vacation (Rule 2), joined mid-month (Rule 3), or permanently moved out (Rule 4), the bill is split strictly by actual days stayed.
        </p>
      </div>

      {/* Bills List */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400 font-semibold">Loading bills...</div>
      ) : bills.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
          <Receipt className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold">No bills generated yet for {pgName}</p>
          <p className="text-xs text-slate-400 mt-1">Click "New Bill / Split Calculator" above to generate a bill for any room.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {bills.map(bill => (
            <BillDetailCard
              key={bill._id}
              bill={bill}
              onUpdateStatus={handleUpdatePaymentStatus}
              onViewProof={handleViewProof}
              isOwner={true}
            />
          ))}
        </div>
      )}

      {/* Bill Generator Modal */}
      <BillGeneratorModal
        isOpen={showGeneratorModal}
        onClose={() => setShowGeneratorModal(false)}
        rooms={rooms}
        onGenerated={(newBill) => {
          setToast({ type: 'success', message: `Bill for Room ${newBill.roomNumber} generated successfully!` });
          loadBills();
        }}
      />

      {/* View Proof Detail Modal */}
      {proofModalData && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">Payment Proof Details</h3>
              <button onClick={() => setProofModalData(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Tenant:</span>
                <span className="font-bold text-slate-900">{proofModalData.tenantName} (Room {proofModalData.roomNumber})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid:</span>
                <span className="font-black text-teal-700 text-base">₹{proofModalData.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Method:</span>
                <span className="font-semibold text-slate-800">{proofModalData.paymentMethod}</span>
              </div>

              {proofModalData.utrNumber && (
                <div className="flex justify-between">
                  <span className="text-slate-500">UTR / Ref:</span>
                  <span className="font-mono font-bold text-slate-800">{proofModalData.utrNumber}</span>
                </div>
              )}

              {proofModalData.cashNote && (
                <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 text-emerald-900">
                  <span className="font-bold block mb-1">Cash Payment Note:</span>
                  <p>"{proofModalData.cashNote}"</p>
                </div>
              )}

              {proofModalData.screenshotUrl && (
                <div className="space-y-1">
                  <span className="text-slate-500 block">Uploaded UPI Screenshot:</span>
                  <img
                    src={proofModalData.screenshotUrl}
                    alt="Payment Screenshot"
                    className="max-h-56 mx-auto rounded-xl border border-slate-200 shadow-sm object-contain"
                  />
                </div>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-right">
              <button
                onClick={() => setProofModalData(null)}
                className="px-4 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
