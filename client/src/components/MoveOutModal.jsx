import React, { useState } from 'react';
import { X, LogOut, AlertTriangle } from 'lucide-react';

export default function MoveOutModal({ isOpen, onClose, onSave, tenant }) {
  const [leavingDate, setLeavingDate] = useState(new Date().toISOString().slice(0, 10));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !tenant) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!leavingDate) {
      setError('Please provide permanent leaving date');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSave(tenant._id, { leavingDate });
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
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-amber-50">
          <div className="flex items-center space-x-2">
            <LogOut className="w-5 h-5 text-amber-600" />
            <div>
              <h3 className="font-bold text-slate-900 text-base">Permanent Departure / Move Out</h3>
              <p className="text-xs text-slate-500">{tenant.name} • Room {tenant.roomNumber}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Rule 4 Notice */}
        <div className="p-4 bg-amber-50/70 border-b border-amber-100 text-amber-900 text-xs space-y-1">
          <div className="flex items-center space-x-1.5 font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>Rule 4: Permanent Departure Rules</span>
          </div>
          <p>
            • Rent will be calculated only from 1st of the month up to departure date.<br />
            • Electricity will be calculated only up to departure date.<br />
            • Tenant will be marked <strong>"Moved Out"</strong> and won't be billed in subsequent months.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Permanent Departure Date *</label>
            <input
              type="date"
              value={leavingDate}
              onChange={(e) => setLeavingDate(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-200"
            />
            <p className="text-[11px] text-slate-500 mt-1">Example: 2026-11-20 (Scenario C)</p>
          </div>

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
              className="px-5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-sm transition disabled:opacity-50"
            >
              {isSubmitting ? 'Confirming...' : 'Confirm Move Out'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
