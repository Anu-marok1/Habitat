import React, { useState } from 'react';
import { X, HelpCircle, AlertTriangle, Send, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export default function QueryModal({ isOpen, onClose, tenant, onSubmitted }) {
  const [category, setCategory] = useState('Overcharged Rent');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [billPeriod, setBillPeriod] = useState('Current Month (November 2026)');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      setError('Please provide a subject and detailed description of your query/issue.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      const res = await api.submitQuery({
        tenantId: tenant._id || tenant.id,
        tenantName: tenant.name,
        roomNumber: tenant.roomNumber || '101',
        pgId: tenant.pgId || 'simran_pg',
        category,
        subject,
        description,
        billPeriod
      });

      if (res.success) {
        if (onSubmitted) onSubmitted(res.data);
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
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Raise a Billing Query / Dispute</h3>
              <p className="text-[11px] text-slate-500">Report overcharged rent, electricity split disputes, or calculation issues</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs font-medium rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="Overcharged Rent">Overcharged Rent (Mid-month or Proration Discrepancy)</option>
              <option value="Electricity Split Discrepancy">Electricity Split Discrepancy (Stay days not matching)</option>
              <option value="Stay Days Calculation Incorrect">Stay Days Calculation Incorrect (Vacation days not deducted)</option>
              <option value="Payment Proof Verification Delay">Payment Proof Verification Delay</option>
              <option value="Room Maintenance / Facilities">Room Maintenance / Facilities</option>
              <option value="Other">Other Query</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Billing Period</label>
              <input
                type="text"
                value={billPeriod}
                onChange={(e) => setBillPeriod(e.target.value)}
                placeholder="e.g. November 2026"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Room & Bed</label>
              <input
                type="text"
                value={`Room ${tenant.roomNumber || '101'} (${tenant.bed || 'Bed 1'})`}
                readOnly
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Vacation days in October not reflected in electricity bill"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Explanation *</label>
            <textarea
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please explain the discrepancy clearly: e.g. I was home for 15 days, but my bill shows 30 stay days..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
              required
            ></textarea>
          </div>

          <div className="bg-brand-50/70 p-3 rounded-xl border border-brand-100 text-xs text-brand-900">
            <p className="font-semibold">Notice:</p>
            <p className="text-[11px] text-brand-800 mt-0.5">
              Your dispute will be directly delivered to the PG Owner dashboard for verification and resolution.
            </p>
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
              className="px-5 py-2 text-xs font-bold text-white bg-brand-700 hover:bg-brand-800 rounded-xl shadow-md transition flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Query'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
