import React, { useState } from 'react';
import { X, Upload, CheckCircle, AlertCircle, FileText, QrCode, Smartphone, DollarSign } from 'lucide-react';
import { api } from '../services/api';

export default function PaymentProofModal({ isOpen, onClose, onSubmitted, bill, tenant, ownerSettings }) {
  const [method, setMethod] = useState('UPI');
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const [cashNote, setCashNote] = useState(`I paid cash directly to the PG owner in hand on ${new Date().toLocaleDateString()}.`);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !bill || !tenant) return null;

  const tenantBreakdown = bill.tenantsBreakdown.find(t => String(t.tenant) === String(tenant._id || tenant.id)) || {};
  const payableAmount = tenantBreakdown.totalAmountPayable || 5000;

  const handleImageFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        setError('Image file is too large (max 8MB)');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotUrl(reader.result);
        setScreenshotPreview(reader.result);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (method === 'UPI' && !screenshotUrl && !utrNumber) {
      setError('Please upload a payment screenshot or enter your UTR / Transaction ID');
      return;
    }

    if (method === 'Cash' && !cashNote.trim()) {
      setError('Please provide a cash payment note confirming you paid cash directly to the owner');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.submitPaymentProof({
        billId: bill._id,
        tenantId: tenant._id || tenant.id,
        tenantName: tenant.name,
        roomNumber: bill.roomNumber,
        amount: payableAmount,
        paymentMethod: method,
        screenshotUrl: method === 'UPI' ? screenshotUrl : '',
        utrNumber: method === 'UPI' ? utrNumber : '',
        cashNote: method === 'Cash' ? cashNote : '',
        pgId: tenant.pgId || 'simran_pg'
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
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Submit Payment Proof</h3>
            <p className="text-xs text-slate-500">
              Room {bill.roomNumber} • Total Payable: <span className="font-black text-teal-700">₹{payableAmount}</span>
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Payment Method Switcher */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">How did you pay? *</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod('UPI')}
                className={`p-3 rounded-2xl border text-left flex items-center space-x-3 transition ${
                  method === 'UPI'
                    ? 'border-teal-600 bg-teal-50/60 text-teal-900 ring-2 ring-teal-200'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${method === 'UPI' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold">UPI / QR Code</p>
                  <p className="text-[10px] text-slate-500">GPay, PhonePe, Paytm</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMethod('Cash')}
                className={`p-3 rounded-2xl border text-left flex items-center space-x-3 transition ${
                  method === 'Cash'
                    ? 'border-emerald-600 bg-emerald-50/60 text-emerald-900 ring-2 ring-emerald-200'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${method === 'Cash' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold">Cash in Hand</p>
                  <p className="text-[10px] text-slate-500">Directly to PG Owner</p>
                </div>
              </button>
            </div>
          </div>

          {/* UPI Flow */}
          {method === 'UPI' && (
            <div className="space-y-3 pt-1">
              {ownerSettings && (
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Owner UPI ID</span>
                    <span className="font-mono font-bold text-slate-800">{ownerSettings.upiId}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(ownerSettings.upiId)}
                    className="text-xs text-teal-700 hover:underline font-bold"
                  >
                    Copy
                  </button>
                </div>
              )}

              {/* Upload Screenshot */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Upload Payment Screenshot *
                </label>
                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 text-center hover:border-teal-400 transition bg-slate-50/50">
                  {screenshotPreview ? (
                    <div className="space-y-2">
                      <img
                        src={screenshotPreview}
                        alt="Payment Screenshot Preview"
                        className="max-h-36 mx-auto rounded-xl shadow-sm border border-slate-200 object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setScreenshotUrl('');
                          setScreenshotPreview('');
                        }}
                        className="text-xs text-rose-600 hover:underline font-semibold"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-8 h-8 text-slate-400 mx-auto mb-1.5" />
                      <p className="text-xs font-bold text-slate-700">Click to upload screenshot</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">PNG, JPG, or screenshot image up to 8MB</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFile}
                        className="mt-2 text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* UTR / Ref Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  UTR / Transaction ID (Optional)
                </label>
                <input
                  type="text"
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="e.g. 431289012345"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono"
                />
              </div>
            </div>
          )}

          {/* Cash Flow */}
          {method === 'Cash' && (
            <div className="space-y-3 pt-1">
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs text-emerald-900">
                <p className="font-bold">Cash Payment Note:</p>
                <p className="mt-0.5">Please confirm that you gave cash directly to the PG owner.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cash Confirmation Message *
                </label>
                <textarea
                  rows="3"
                  value={cashNote}
                  onChange={(e) => setCashNote(e.target.value)}
                  placeholder='e.g. "I paid cash to you directly in hand on..."'
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                ></textarea>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 rounded-xl shadow-md transition disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Payment Proof'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
