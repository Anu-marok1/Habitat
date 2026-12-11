import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Building2,
  Users,
  Receipt,
  CreditCard,
  QrCode,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Shield,
  User,
  ExternalLink
} from 'lucide-react';

export default function Navbar() {
  const { user, isOwner, isTenant, isAdmin, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  const navItemClass = ({ isActive }) =>
    `inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 ${
      isActive
        ? 'bg-brand-700 text-white shadow-md shadow-brand-900/15'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
    }`;

  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Real Commercial Brand Logo */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate(isOwner ? '/dashboard' : isTenant ? '/tenant-portal' : '/admin')}>
            <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-slate-900 flex items-center justify-center text-white shadow-lg shadow-brand-700/20 ring-1 ring-brand-500/20">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 9.5L12 3L21 9.5V20C21 20.5523 20.5523 21 20 21H15V14C15 13.4477 14.5523 13 14 13H10C9.44772 13 9 13.4477 9 14V21H4C3.44772 21 3 20.5523 3 20V9.5Z" fill="currentColor" fillOpacity="0.85" />
                <circle cx="12" cy="9.5" r="2" fill="#5eead4" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-xl font-black tracking-tight text-slate-900">
                  Habi<span className="text-brand-600">tat</span>
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 -mt-0.5 tracking-tight">
                {user?.pgName || 'Simran PG'} Management
              </p>
            </div>
          </div>

          {/* Navigation Links according to Role */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5">
            {isAdmin ? (
              <NavLink to="/admin" className={navItemClass}>
                <Shield className="w-4 h-4 mr-1.5 text-brand-500" />
                Platform Central
              </NavLink>
            ) : isOwner ? (
              <>
                <NavLink to="/dashboard" className={navItemClass}>
                  <LayoutDashboard className="w-4 h-4 mr-1.5" />
                  Dashboard
                </NavLink>
                <NavLink to="/rooms" className={navItemClass}>
                  <Building2 className="w-4 h-4 mr-1.5" />
                  Rooms
                </NavLink>
                <NavLink to="/tenants" className={navItemClass}>
                  <Users className="w-4 h-4 mr-1.5" />
                  Tenants
                </NavLink>
                <NavLink to="/bills" className={navItemClass}>
                  <Receipt className="w-4 h-4 mr-1.5" />
                  Bills & Split
                </NavLink>
                <NavLink to="/payments" className={navItemClass}>
                  <CreditCard className="w-4 h-4 mr-1.5" />
                  Payments
                </NavLink>
                <NavLink to="/settings" className={navItemClass}>
                  <QrCode className="w-4 h-4 mr-1.5" />
                  QR & UPI
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/tenant-portal" className={navItemClass}>
                  <Receipt className="w-4 h-4 mr-1.5" />
                  My Bill & Stay Days
                </NavLink>
              </>
            )}
          </nav>

          {/* User Profile Menu */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/')}
              className="hidden sm:inline-flex items-center space-x-1 text-xs text-slate-500 hover:text-slate-800 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition"
              title="View Public Welcome Page"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Page</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center space-x-2.5 bg-slate-50 hover:bg-slate-100/90 border border-slate-200/90 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 transition shadow-sm"
              >
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] font-bold ${
                  isAdmin ? 'bg-amber-600' : isOwner ? 'bg-brand-600' : 'bg-emerald-600'
                }`}>
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-slate-900 leading-none">{user?.name}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-none capitalize">
                    {isAdmin ? 'Super Admin' : isOwner ? (user?.pgName || 'PG Owner') : `Tenant · Room ${user?.roomNumber || 'N/A'}`}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200/80 py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                      {isAdmin ? '🛡️ Platform Admin' : isOwner ? '🏢 PG Owner / Landlord' : `🛏️ Room ${user?.roomNumber || 'Unassigned'} (${user?.bed || 'Resident'})`}
                    </div>
                  </div>

                  <div className="px-2 py-1.5">
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        navigate('/');
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 rounded-lg flex items-center space-x-2 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      <span>View Welcome Page</span>
                    </button>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center space-x-2 font-semibold transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
