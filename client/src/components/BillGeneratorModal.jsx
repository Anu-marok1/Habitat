import React, { useState, useEffect } from 'react';
import { X, Receipt, Calculator, Check, ArrowRight, Zap, Info } from 'lucide-react';
import { api } from '../services/api';

export default function BillGeneratorModal({ isOpen, onClose, onGenerated, rooms = [], defaultRoom = '' }) {
  const [formData, setFormData] = useState({
    roomNumber: defaultRoom || (rooms[0]?.roomNumber || '101'),
    billingMonth: 11, // November 2026
    billingYear: 2026,
    totalRoomElectricityBill: 3000,
    overrideDaysInMonth: 30,
    notes: 'November Rent & October Electricity Bill'
  });

  const [preview, setPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && formData.roomNumber) {
      handlePreview();
    }
  }, [isOpen, formData.roomNumber, formData.billingMonth, formData.billingYear, formData.totalRoomElectricityBill]);

  if (!isOpen) return null;

  const handlePreview = async () => {
    try {
      setLoadingPreview(true);
      setError('');
      const res = await api.previewBill(formData);
      if (res.success) {
        setPreview(res.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      setError('');
      const res = await api.generateBill(formData);
      if (res.success) {
        if (onGenerated) onGenerated(res.data);
        onClose();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-sm">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Generate Monthly Room Bill & Electricity Split</h3>
              <p className="text-xs text-slate-500">Rent is for current month • Electricity is for previous month</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Input Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Room *</label>
              <select
                value={formData.roomNumber}
                onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {rooms.map((r) => (
                  <option key={r._id || r.roomNumber} value={r.roomNumber}>
                    Room {r.roomNumber} ({r.occupants?.length || 0}/2 Occupied)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Month (Rent)</label>
              <select
                value={formData.billingMonth}
                onChange={(e) => setFormData({ ...formData, billingMonth: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-white"
              >
                {[
                  '1 - January', '2 - February', '3 - March', '4 - April',
                  '5 - May', '6 - June', '7 - July', '8 - August',
                  '9 - September', '10 - October', '11 - November', '12 - December'
                ].map((m, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Room Electricity Bill (₹) *</label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={formData.totalRoomElectricityBill}
                  onChange={(e) => setFormData({ ...formData, totalRoomElectricityBill: Number(e.target.value) })}
                  className="w-full pl-7 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 font-extrabold text-teal-800"
                />
                <span className="absolute left-2.5 top-2.5 text-xs text-slate-400 font-bold">₹</span>
              </div>
            </div>
          </div>

          {/* Quick Scenario Preset Buttons */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Quick Evaluation Scenario Presets:</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, roomNumber: '101', totalRoomElectricityBill: 3000, billingMonth: 11, billingYear: 2026 })}
                className="text-xs bg-white border border-slate-200 hover:border-teal-500 px-3 py-1.5 rounded-xl text-slate-700 font-bold shadow-sm"
              >
                Room 101 (Scenario A: Pooja 15-day vacation vs Neha 30 days)
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, roomNumber: '102', totalRoomElectricityBill: 2000, billingMonth: 11, billingYear: 2026 })}
                className="text-xs bg-white border border-slate-200 hover:border-teal-500 px-3 py-1.5 rounded-xl text-slate-700 font-bold shadow-sm"
              >
                Room 102 (Scenario B & C: Joined 20th vs Left 20th)
              </button>
            </div>
          </div>

          {/* Real-time Calculation Breakdown Preview */}
          {loadingPreview ? (
            <div className="py-8 text-center text-xs text-slate-400 animate-pulse font-medium">
              Calculating rent proration and electricity split...
            </div>
          ) : preview ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Calculated Split Breakdown</span>
                </h4>
                <span className="text-xs text-teal-800 font-bold bg-teal-50 px-2.5 py-0.5 rounded-lg border border-teal-200">
                  Electricity Month: {preview.electricityMonth}/{preview.electricityYear}
                </span>
              </div>

              {preview.tenantsBreakdown.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                  No active or departing tenants found assigned to Room {formData.roomNumber}.
                </div>
              ) : (
                <div className="space-y-3">
                  {preview.tenantsBreakdown.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-2 hover:border-teal-300 transition"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-bold text-slate-900">{item.tenantName}</span>
                          <span className="ml-2 text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                            {item.bed}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Total Payable</span>
                          <span className="text-base font-black text-teal-700">₹{item.totalAmountPayable}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100">
                        {/* Rent Breakdown */}
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <div className="flex justify-between font-bold text-slate-700 mb-1">
                            <span>Current Month Rent:</span>
                            <span className="text-teal-700">₹{item.rentPayable}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 font-semibold">{item.rentRule}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{item.rentNote}</p>
                        </div>

                        {/* Electricity Share Breakdown */}
                        <div className="bg-amber-50/50 p-2.5 rounded-xl border border-amber-100/70">
                          <div className="flex justify-between font-bold text-amber-900 mb-1">
                            <span>Electricity Share ({item.electricityStayDays} stay days):</span>
                            <span className="text-amber-700 font-extrabold">₹{item.electricityShare}</span>
                          </div>
                          <p className="text-[11px] text-amber-800 font-mono">{item.electricityFormula}</p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Summary Totals */}
                  <div className="p-3.5 bg-teal-50/80 rounded-2xl border border-teal-200 flex items-center justify-between text-xs font-bold text-teal-900">
                    <span>Total Room Revenue Generated (Both Roommates):</span>
                    <span className="text-base font-black text-teal-800">₹{preview.totalRoomAmount}</span>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end space-x-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleGenerate}
            disabled={isSubmitting || !preview || preview.tenantsBreakdown.length === 0}
            className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 rounded-xl shadow-md transition disabled:opacity-50 flex items-center space-x-1.5"
          >
            <Check className="w-4 h-4" />
            <span>{isSubmitting ? 'Generating...' : 'Save & Publish Bill'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
