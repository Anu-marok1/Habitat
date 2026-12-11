import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Building2, UserCheck, Shield, ArrowRight, UserPlus, Eye, EyeOff, KeyRound, AlertCircle, CheckCircle2, Sparkles, ArrowLeft, BedDouble } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'tenant';
  const initialMode = searchParams.get('mode') === 'register';
  const selectedRoom = searchParams.get('room') || '';

  const [activeTab, setActiveTab] = useState(initialTab); // 'tenant', 'owner', 'admin'
  const [isRegisterMode, setIsRegisterMode] = useState(initialMode);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['owner', 'tenant', 'admin'].includes(tab)) {
      setActiveTab(tab);
    }
    if (searchParams.get('mode') === 'register') {
      setIsRegisterMode(true);
    }
  }, [searchParams]);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pgName, setPgName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginAsOwner, loginAsTenant, loginAsAdmin } = useAuth();
  const navigate = useNavigate();

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setName('');
    setPhone('');
    setPgName('');
    setUpiId('');
    setError('');
    setSuccessMsg('');
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (!email || !password) {
        setError('Please enter both email and password.');
        setLoading(false);
        return;
      }

      const res = await api.login({ email: email.trim(), password, role: activeTab });

      if (res.success) {
        if (activeTab === 'admin') {
          loginAsAdmin(res.user);
          navigate('/admin');
        } else if (activeTab === 'owner') {
          loginAsOwner(res.user);
          navigate('/dashboard');
        } else {
          loginAsTenant(res.user);
          navigate('/tenant-portal');
        }
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (activeTab === 'owner') {
        if (!name || !pgName || !email || !password) {
          setError('Please fill in all required fields.');
          setLoading(false);
          return;
        }
        const res = await api.registerOwner({
          ownerName: name,
          pgName,
          email: email.trim(),
          password,
          phone,
          upiId
        });
        if (res.success) {
          loginAsOwner(res.user);
          navigate('/dashboard');
        }
      } else {
        // Tenant registration
        if (!name || !email || !password || !phone) {
          setError('Please fill in all required fields.');
          setLoading(false);
          return;
        }
        const res = await api.registerTenant({
          name,
          email: email.trim(),
          password,
          phone,
          pgId: 'simran_pg'
        });
        if (res.success) {
          loginAsTenant(res.user);
          navigate('/tenant-portal');
        }
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const roleConfig = {
    owner: {
      color: 'brand',
      bgActive: 'bg-white text-brand-700 shadow-sm',
      label: 'PG Owner',
      icon: Building2,
      description: 'Full dashboard access — rooms, tenants, bills, payments, QR & UPI settings',
    },
    tenant: {
      color: 'emerald',
      bgActive: 'bg-white text-emerald-700 shadow-sm',
      label: 'Tenant',
      icon: UserCheck,
      description: 'View your bill, stay days, electricity split & submit payment proofs',
    },
    admin: {
      color: 'amber',
      bgActive: 'bg-white text-amber-700 shadow-sm',
      label: 'Admin',
      icon: Shield,
      description: 'Platform-level oversight across all PG establishments',
    }
  };

  const currentRole = roleConfig[activeTab];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      {/* Top navigation link back to welcome page */}
      <div className="sm:mx-auto sm:w-full sm:max-w-lg mb-4 flex justify-between items-center text-xs">
        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 font-bold text-slate-600 hover:text-slate-950 transition bg-white/80 px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Welcome Page</span>
        </Link>
        <span className="text-[11px] text-slate-400 font-medium">Simran PG · Habitat Living</span>
      </div>

      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-14 h-14 mx-auto rounded-3xl bg-gradient-to-tr from-brand-700 via-brand-600 to-slate-900 flex items-center justify-center text-white shadow-xl shadow-brand-700/20 ring-1 ring-brand-500/20">
          <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H15V14C15 13.4477 14.5523 13 14 13H10C9.44772 13 9 13.4477 9 14V21H4C3.44772 21 3 20.5523 3 20V9.5Z" fill="currentColor" fillOpacity="0.85" />
            <circle cx="12" cy="9.5" r="2" fill="#5eead4" />
          </svg>
        </div>
        <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900">
          Habi<span className="text-brand-600">tat</span>
        </h2>
        <p className="mt-1 text-xs text-slate-500 font-medium">
          Smart PG Management & 2-Roommate Electricity Splitting Portal
        </p>

        {selectedRoom && (
          <div className="mt-2.5 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-bold">
            <BedDouble className="w-3.5 h-3.5 text-brand-600" />
            <span>Reserving Bed Preference: Room {selectedRoom}</span>
          </div>
        )}
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 rounded-3xl border border-slate-200 sm:px-10 space-y-5">
          
          {/* Role selector tabs */}
          <div className="flex rounded-2xl bg-slate-100/90 p-1">
            {['owner', 'tenant', 'admin'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => { setActiveTab(tab); setIsRegisterMode(false); resetForm(); }}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5 ${
                  activeTab === tab ? roleConfig[tab].bgActive : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {React.createElement(roleConfig[tab].icon, { className: 'w-4 h-4' })}
                <span>{roleConfig[tab].label}</span>
              </button>
            ))}
          </div>

          {/* Role description badge */}
          <div className="flex items-start space-x-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <KeyRound className="w-4 h-4 text-brand-500 mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-slate-600 leading-relaxed">{currentRole.description}</p>
          </div>

          {/* Toggle between Login and Sign Up (for Tenant and Owner) */}
          {activeTab !== 'admin' && (
            <div className="flex justify-between items-center text-xs pb-1 border-b border-slate-100">
              <span className="font-semibold text-slate-700">
                {isRegisterMode
                  ? activeTab === 'owner' ? 'Register a New PG on Habitat' : 'Create New Tenant Account'
                  : `Sign In as ${activeTab === 'owner' ? 'PG Owner' : 'Tenant'}`}
              </span>
              <button
                type="button"
                onClick={() => { setIsRegisterMode(!isRegisterMode); setError(''); setSuccessMsg(''); }}
                className="text-brand-600 hover:text-brand-800 font-bold underline"
              >
                {isRegisterMode ? 'Already have an account? Log In' : 'New here? Create Account'}
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={isRegisterMode ? handleRegister : handleLogin} className="space-y-4">
            {isRegisterMode && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Simran Kaur"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>

                {activeTab === 'owner' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">PG Name *</label>
                    <input
                      type="text"
                      value={pgName}
                      onChange={(e) => setPgName(e.target.value)}
                      placeholder="e.g. Sunshine PG & Rooms"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    required
                  />
                </div>

                {activeTab === 'owner' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">UPI ID (Optional)</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourpg@okhdfcbank"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  activeTab === 'admin'
                    ? 'admin@habitat.com'
                    : activeTab === 'owner'
                    ? 'simran@habitat.com'
                    : 'pooja@gmail.com'
                }
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 pr-10 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  required
                  autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-xs font-bold rounded-xl text-white bg-brand-700 hover:bg-brand-800 shadow-md shadow-brand-900/15 transition flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center space-x-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  <span>Processing...</span>
                </span>
              ) : (
                <>
                  <span>{isRegisterMode ? 'Complete Registration' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
