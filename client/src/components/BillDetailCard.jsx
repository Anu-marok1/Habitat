import React from 'react';
import { Receipt, Zap, User, CheckCircle, Clock, AlertCircle, Check, Eye } from 'lucide-react';

export default function BillDetailCard({ bill, onUpdateStatus, onViewProof, isOwner = true }) {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Paid':
        return <span className="badge badge-paid"><CheckCircle className="w-3 h-3 mr-1" /> Paid in Full</span>;
      case 'Pending Verification':
        return <span className="badge badge-pending"><Clock className="w-3 h-3 mr-1" /> Verification Pending</span>;
      default:
        return <span className="badge badge-unpaid"><AlertCircle className="w-3 h-3 mr-1" /> Unpaid</span>;
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-card hover:shadow-lg transition-all duration-300">
      {/* Bill Card Header */}
      <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-teal-50/30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white font-black text-base flex items-center justify-center shadow-md shadow-teal-700/20">
            {bill.roomNumber}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">Room {bill.roomNumber} • Monthly Settlement</h3>
            <p className="text-xs text-slate-500 font-medium">
              Billing Cycle: Month {bill.billingMonth}/{bill.billingYear} • Electricity Period: Month {bill.electricityMonth}/{bill.electricityYear}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-5">
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Room Electricity Bill</span>
            <span className="text-sm font-extrabold text-amber-700">₹{bill.totalRoomElectricityBill}</span>
          </div>
          <div className="text-right pl-5 border-l border-slate-200">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total Room Settlement</span>
            <span className="text-base font-black text-teal-800">₹{bill.totalRoomAmount}</span>
          </div>
        </div>
      </div>

      {/* Tenants Breakdown */}
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {bill.tenantsBreakdown.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 hover:bg-white hover:border-teal-200 transition-all flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 text-sm">{item.tenantName}</span>
                      <span className="text-[10px] font-bold bg-white text-slate-600 px-2 py-0.5 rounded-md border border-slate-200">
                        {item.bed}
                      </span>
                    </div>
                    {item.phone && <p className="text-xs text-slate-500 mt-0.5">{item.phone}</p>}
                  </div>
                  <div>{getStatusBadge(item.paymentStatus)}</div>
                </div>

                {/* Calculation breakdown */}
                <div className="mt-3 space-y-2 text-xs">
                  {/* Rent item */}
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200/80">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>Current Month Rent ({item.rentStayDays}/{item.totalMonthDays} days):</span>
                      <span className="text-teal-700 font-black">₹{item.rentPayable}</span>
                    </div>
                    <p className="text-[11px] text-teal-800 font-semibold mt-0.5">{item.rentRule}</p>
                    <p className="text-[10px] text-slate-400">{item.rentNote}</p>
                  </div>

                  {/* Electricity item */}
                  <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/70">
                    <div className="flex justify-between font-bold text-amber-950">
                      <span>Electricity Share ({item.electricityStayDays} stay days):</span>
                      <span className="text-amber-700 font-black">₹{item.electricityShare}</span>
                    </div>
                    <p className="text-[11px] text-amber-900 font-mono mt-0.5 font-medium">{item.electricityFormula}</p>
                  </div>
                </div>
              </div>

              {/* Amount and Owner action controls */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Amount Due</span>
                  <span className="text-lg font-black text-slate-900">₹{item.totalAmountPayable}</span>
                </div>

                {isOwner && (
                  <div className="flex items-center space-x-2">
                    {item.paymentProofId && (
                      <button
                        onClick={() => onViewProof && onViewProof(item.paymentProofId, item)}
                        className="text-xs inline-flex items-center text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100/80 px-2.5 py-1.5 rounded-xl border border-teal-200/80 font-bold transition"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Proof
                      </button>
                    )}

                    {item.paymentStatus !== 'Paid' ? (
                      <button
                        onClick={() =>
                          onUpdateStatus &&
                          onUpdateStatus(bill._id, item.tenant, 'Paid', item.totalAmountPayable, 'Cash')
                        }
                        className="text-xs inline-flex items-center text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 px-3.5 py-1.5 rounded-xl font-bold shadow-sm transition"
                      >
                        <Check className="w-3.5 h-3.5 mr-1" />
                        Mark Paid
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          onUpdateStatus &&
                          onUpdateStatus(bill._id, item.tenant, 'Unpaid', 0, 'None')
                        }
                        className="text-xs font-semibold text-slate-400 hover:text-rose-600 underline"
                      >
                        Reopen
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
