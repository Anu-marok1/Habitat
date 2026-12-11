import React, { useState } from 'react';
import { X, Plane, AlertTriangle, Calendar } from 'lucide-react';

export default function VacationModal({ isOpen, onClose, onSave, tenant }) {
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    days: 15,
    billingMonth: 10, // Default to October (previous electricity month)
    billingYear: 2026,
    reason: 'Home visit / Vacation'
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !tenant) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate || !formData.days) {
      setError('Start date, end date, and vacation days are required');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSave(tenant._id, formData);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-purple-50/50">
          <div className="flex items-center space-x-2">
            <Plane className="w-5 h-5 text-purple-600" />
            <div>
              <h3 className="font-bold text-slate-900 text-base">Record Temporary Vacation</h3>
              <p className="text-xs text-slate-500">{tenant.name} • Room {tenant.roomNumber}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Rule 2 Banner */}
        <div className="p-4 bg-purple-50 border-b border-purple-100 text-purple-900 text-xs space-y-1">
          <div className="flex items-center space-x-1.5 font-bold">
            <AlertTriangle className="w-4 h-4 text-purple-700 flex-shrink-0" />
            <span>Rule 2: Temporary Vacation Billing Logic</span>
          </div>
          <p className="text-purple-800">
            • Tenant will pay <strong>FULL monthly rent</strong> (rent is NOT reduced for vacations).<br />
            • Electricity will only be charged for days actually stayed in the PG.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Vacation Start *</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Vacation End *</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Days Away *</label>
              <input
                type="number"
                min="1"
                max="31"
                value={formData.days}
                onChange={(e) => setFormData({ ...formData, days: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Affected Month *</label>
              <select
                value={formData.billingMonth}
                onChange={(e) => setFormData({ ...formData, billingMonth: Number(e.target.value) })}
                className="w-full px-2 py-2 text-xs rounded-xl border border-slate-300 bg-white"
              >
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Month {i + 1}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Year *</label>
              <input
                type="number"
                value={formData.billingYear}
                onChange={(e) => setFormData({ ...formData, billingYear: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reason / Notes</label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="e.g. Diwali Vacation / Exam Holidays"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-200"
            />
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-sm transition disabled:opacity-50"
            >
              {isSubmitting ? 'Recording...' : 'Save Vacation Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
