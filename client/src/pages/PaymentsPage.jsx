import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import { CreditCard, CheckCircle, Clock, XCircle, Eye, AlertCircle, DollarSign, Smartphone } from 'lucide-react';

export default function PaymentsPage() {
  const { user } = useAuth();
  const pgId = user?.pgId || 'simran_pg';
  const pgName = user?.pgName || 'Simran PG';

  const [payments, setPayments] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [selectedProof, setSelectedProof] = useState(null);

  useEffect(() => {
    loadPayments();
  }, [pgId]);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const res = await api.getPayments({ pgId });
      if (res.success) setPayments(res.data);
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (paymentId, status, remark) => {
    try {
      const res = await api.verifyPaymentProof(paymentId, {
        status,
        ownerRemark: remark || `Payment ${status.toLowerCase()} by ${pgName} Owner`
      });
      if (res.success) {
        setToast({ type: 'success', message: `Payment proof ${status.toLowerCase()}!` });
        setSelectedProof(null);
        loadPayments();
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    }
  };

  const filtered = payments.filter(p => {
    if (filter === 'Pending') return p.status === 'Pending';
    if (filter === 'Approved') return p.status === 'Approved';
    if (filter === 'Rejected') return p.status === 'Rejected';
    return true;
  });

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
          <h1 className="text-2xl font-black text-slate-900">{pgName} Payment Proofs & Verification</h1>
          <p className="text-xs text-slate-500 font-medium">Review UPI screenshots and tenant cash payment declarations</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 pb-2">
        {['All', 'Pending', 'Approved', 'Rejected'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition ${
              filter === status
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {status} ({status === 'All' ? payments.length : payments.filter(p => p.status === status).length})
          </button>
        ))}
      </div>

      {/* Proofs Grid / List */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400 font-semibold">Loading payment proofs...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
          <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold">No payment proofs found in this view</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(proof => (
            <div
              key={proof._id}
              className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-card space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900 text-sm">{proof.tenantName}</span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded">
                      Room {proof.roomNumber}
                    </span>
                  </div>
                  <span
                    className={`badge ${
                      proof.status === 'Approved'
                        ? 'badge-paid'
                        : proof.status === 'Rejected'
                        ? 'badge-unpaid'
                        : 'badge-pending'
                    }`}
                  >
                    {proof.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                  <span className="text-slate-500">Amount:</span>
                  <span className="text-base font-black text-teal-800">₹{proof.amount}</span>
                </div>

                {/* Proof content */}
                {proof.paymentMethod === 'Cash' ? (
                  <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 text-xs text-emerald-900 space-y-1">
                    <div className="flex items-center space-x-1.5 font-bold">
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                      <span>Cash In Hand Declaration</span>
                    </div>
                    <p className="italic">"{proof.cashNote}"</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-1.5 text-xs text-teal-800 font-bold">
                      <Smartphone className="w-4 h-4 text-teal-600" />
                      <span>UPI Payment Proof</span>
                    </div>
                    {proof.utrNumber && (
                      <p className="text-xs text-slate-600">
                        UTR: <span className="font-mono font-bold text-slate-900">{proof.utrNumber}</span>
                      </p>
                    )}
                    {proof.screenshotUrl && (
                      <div className="relative group cursor-pointer" onClick={() => setSelectedProof(proof)}>
                        <img
                          src={proof.screenshotUrl}
                          alt="Screenshot"
                          className="h-32 w-full object-cover rounded-2xl border border-slate-200"
                        />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition rounded-2xl flex items-center justify-center text-white text-xs font-bold space-x-1">
                          <Eye className="w-4 h-4" />
                          <span>Click to Zoom</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="text-[11px] text-slate-400">
                  Submitted: {new Date(proof.submissionDate).toLocaleString()}
                </div>
              </div>

              {/* Action Buttons for Owner */}
              {proof.status === 'Pending' && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-end space-x-2">
                  <button
                    onClick={() => handleVerify(proof._id, 'Rejected', 'Invalid payment screenshot or unverified cash')}
                    className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleVerify(proof._id, 'Approved', 'Verified and confirmed')}
                    className="px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 rounded-xl shadow-sm transition"
                  >
                    Approve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Zoom Image Modal */}
      {selectedProof && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-4 space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-bold text-sm text-slate-800">
                Payment Proof - {selectedProof.tenantName} (₹{selectedProof.amount})
              </span>
              <button onClick={() => setSelectedProof(null)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            {selectedProof.screenshotUrl ? (
              <img
                src={selectedProof.screenshotUrl}
                alt="Enlarged Proof"
                className="max-h-[70vh] w-auto mx-auto rounded-2xl object-contain border"
              />
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
