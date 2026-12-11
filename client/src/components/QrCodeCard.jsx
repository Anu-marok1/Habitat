import React, { useState } from 'react';
import { QrCode, Copy, Check, ExternalLink, Edit, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';

export default function QrCodeCard({ settings, onEditSettings, amount = null }) {
  const [copied, setCopied] = useState(false);

  const upiId = settings?.upiId || 'simranpg@okhdfcbank';
  const upiName = settings?.upiName || 'Simran PG';

  const upiString = amount
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&am=${amount}&cu=INR`
    : `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&cu=INR`;

  const qrImage = settings?.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiString)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden text-center space-y-4">
      {/* Top Card Header */}
      <div className="p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-between">
        <div className="flex items-center space-x-2.5 text-left">
          <div className="w-8 h-8 rounded-xl bg-brand-500/20 text-brand-300 border border-brand-500/30 flex items-center justify-center font-bold">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-white">Instant UPI Direct Pay</h4>
            <p className="text-[10px] text-slate-400 font-medium">Zero transaction fee • Instant verified receipt</p>
          </div>
        </div>

        {onEditSettings && (
          <button
            onClick={onEditSettings}
            className="text-xs text-brand-400 hover:text-brand-300 font-bold inline-flex items-center"
          >
            <Edit className="w-3.5 h-3.5 mr-1" />
            Edit QR
          </button>
        )}
      </div>

      <div className="p-6 space-y-5">
        
        {/* Verified Merchant Badge */}
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Verified Merchant: {upiName}</span>
        </div>

        {/* QR Code Container with Scanner Frame */}
        <div className="relative inline-block p-4 rounded-3xl bg-slate-900/5 border border-slate-200/80 shadow-inner group">
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-stone-200 relative">
            <img
              src={qrImage}
              alt="UPI QR Code"
              className="w-48 h-48 mx-auto rounded-xl object-contain"
            />
          </div>

          <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wider">
            Scan via GPay • PhonePe • Paytm • Cred
          </p>
        </div>

        {/* Copyable UPI Handle Strip */}
        <div className="space-y-1.5 text-left">
          <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
            <span>Official UPI VPA:</span>
            <span>Tap to copy</span>
          </div>

          <div
            onClick={handleCopy}
            className="flex items-center justify-between bg-stone-50 hover:bg-stone-100 border border-stone-200 px-3.5 py-2.5 rounded-xl cursor-pointer transition shadow-sm group"
          >
            <span className="font-mono text-xs font-bold text-slate-900">{upiId}</span>
            <button
              type="button"
              className="p-1 text-slate-400 group-hover:text-brand-600 transition"
              title="Copy UPI ID"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>

          {copied && (
            <p className="text-[11px] text-emerald-600 font-bold text-center animate-pulse pt-0.5">
              ✓ UPI ID copied to clipboard!
            </p>
          )}
        </div>

        {/* Amount Due & Mobile Intent Pay Button */}
        {amount && (
          <div className="pt-4 border-t border-stone-100 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-stone-500 uppercase tracking-wider text-[11px]">Exact Bill Amount:</span>
              <span className="font-black text-xl text-slate-950">₹{amount.toLocaleString()}</span>
            </div>

            <a
              href={upiString}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition flex items-center justify-center space-x-2 shadow-md"
            >
              <Smartphone className="w-4 h-4 text-brand-400" />
              <span>Open in UPI App to Pay</span>
            </a>
          </div>
        )}

      </div>
    </div>
  );
}
