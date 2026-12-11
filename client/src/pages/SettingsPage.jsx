import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import QrCodeCard from '../components/QrCodeCard';
import Toast from '../components/Toast';
import { Settings, QrCode, Upload, Check, Building2, Smartphone, Save } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();
  const pgId = user?.pgId || 'simran_pg';

  const [settings, setSettings] = useState({
    ownerName: '',
    pgName: '',
    phone: '',
    email: '',
    upiId: '',
    upiName: '',
    qrCodeUrl: '',
    defaultRent: 5000,
    bankDetails: {
      accountNumber: '',
      ifscCode: '',
      bankName: ''
    }
  });

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadSettings();
  }, [pgId]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await api.getSettings({ pgId });
      if (res.success) {
        setSettings(res.data);
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleQrUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setToast({ type: 'error', message: 'QR Code image must be less than 5MB' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings({ ...settings, qrCodeUrl: reader.result });
        setToast({ type: 'success', message: 'New QR Code image loaded. Click "Save Settings" below to persist.' });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const res = await api.updateSettings({ ...settings, pgId });
      if (res.success) {
        setToast({ type: 'success', message: 'Owner settings and QR Code saved successfully!' });
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-xs text-slate-400 font-semibold">Loading settings...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900">{settings.pgName || 'Simran PG'} Profile & UPI QR Configuration</h1>
        <p className="text-xs text-slate-500 font-medium">
          Configure your UPI ID, customize your QR code scan image, and update PG contact information
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Building2 className="w-4 h-4 text-teal-600" />
                <span>PG & Owner Profile</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">PG Name</label>
                  <input
                    type="text"
                    value={settings.pgName}
                    onChange={(e) => setSettings({ ...settings, pgName: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Name</label>
                  <input
                    type="text"
                    value={settings.ownerName}
                    onChange={(e) => setSettings({ ...settings, ownerName: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
            </div>

            {/* UPI & QR Code Configuration */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Smartphone className="w-4 h-4 text-teal-600" />
                <span>UPI ID & QR Code Settings</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Owner UPI ID *</label>
                  <input
                    type="text"
                    value={settings.upiId}
                    onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
                    placeholder="e.g. simranpg@okhdfcbank"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">UPI Payee Display Name</label>
                  <input
                    type="text"
                    value={settings.upiName}
                    onChange={(e) => setSettings({ ...settings, upiName: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Upload New QR Code */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Upload Custom QR Code Image (or use generated UPI QR)
                </label>
                <div className="flex items-center space-x-4 border-2 border-dashed border-slate-200 rounded-3xl p-4 bg-slate-50/50">
                  <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center flex-shrink-0">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-800">Change your UPI QR Code image anytime</p>
                    <p className="text-[10px] text-slate-400">PNG or JPG photo of your GPay/PhonePe/Paytm QR code</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQrUpload}
                      className="mt-2 text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-teal-600 file:text-white hover:file:bg-teal-700 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center space-x-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving...' : 'Save Settings & QR Code'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Live QR Preview */}
        <div>
          <div className="sticky top-24 space-y-4">
            <QrCodeCard settings={settings} />
          </div>
        </div>
      </div>
    </div>
  );
}
