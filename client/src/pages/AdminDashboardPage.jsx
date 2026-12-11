import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { Building2, Users, Receipt, Shield, ArrowRight, ExternalLink } from 'lucide-react';

export default function AdminDashboardPage() {
  const { loginAsOwner } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlatformData();
  }, []);

  const loadPlatformData = async () => {
    try {
      setLoading(true);
      const [rRes, tRes, bRes] = await Promise.all([
        api.getRooms({ pgId: 'all' }),
        api.getTenants({ pgId: 'all' }),
        api.getBills({ pgId: 'all' })
      ]);
      if (rRes.success) setRooms(rRes.data);
      if (tRes.success) setTenants(tRes.data);
      if (bRes.success) setBills(bRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const pgs = [
    {
      id: 'simran_pg',
      name: 'Simran PG',
      ownerName: 'Simran Kaur',
      email: 'simran@simranpg.com',
      phone: '+91 98765 12345',
      upiId: 'simranpg@okhdfcbank',
      roomsCount: rooms.filter(r => (r.pgId || 'simran_pg') === 'simran_pg').length || 3,
      tenantsCount: tenants.filter(t => (t.pgId || 'simran_pg') === 'simran_pg').length || 4,
      status: 'Active PG'
    },
    {
      id: 'royal_pg',
      name: 'Royal Living PG',
      ownerName: 'Vikram Malhotra',
      email: 'vikram@royalpg.com',
      phone: '+91 98111 22233',
      upiId: 'royalpg@okaxis',
      roomsCount: rooms.filter(r => r.pgId === 'royal_pg').length || 1,
      tenantsCount: tenants.filter(t => t.pgId === 'royal_pg').length || 1,
      status: 'Active PG'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-brand-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-900/10">
        <div className="flex items-center space-x-2 text-xs font-semibold text-brand-300 mb-2">
          <Shield className="w-4 h-4 text-brand-400" />
          <span>Platform Super Admin • Global Multi-PG Overview</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">All PG Establishments & Performance</h1>
        <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
          Supervise all registered PG properties, independent owner accounts, rooms, and billing across the Habitat network.
        </p>
      </div>

      {/* High level stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Registered PGs"
          value={pgs.length}
          subtitle="Multi-tenant PG owners active"
          icon={Building2}
          color="indigo"
        />
        <StatCard
          title="Total Rooms"
          value={rooms.length}
          subtitle="2-occupant capacity per room"
          icon={Receipt}
          color="purple"
        />
        <StatCard
          title="Total Roommates Enrolled"
          value={tenants.length}
          subtitle="Active & moved-out tenants"
          icon={Users}
          color="emerald"
        />
      </div>

      {/* PG Cards */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Active PG Establishments</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pgs.map(pg => (
            <div key={pg.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4 hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{pg.name}</h3>
                  <p className="text-xs text-slate-500">{pg.ownerName} • {pg.phone}</p>
                </div>
                <span className="badge badge-paid">{pg.status}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl text-xs">
                <div>
                  <span className="text-slate-400 block">Total Rooms</span>
                  <span className="font-bold text-slate-900 text-sm">{pg.roomsCount} Rooms</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Active Tenants</span>
                  <span className="font-bold text-brand-700 text-sm">{pg.tenantsCount} Tenants</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">UPI: {pg.upiId}</span>
                <button
                  onClick={() => {
                    loginAsOwner({
                      id: `owner_${pg.id}`,
                      name: pg.ownerName,
                      email: pg.email,
                      role: 'owner',
                      pgId: pg.id,
                      pgName: pg.name
                    });
                    navigate('/dashboard');
                  }}
                  className="px-4 py-2 text-xs font-bold text-brand-700 hover:text-brand-900 bg-brand-50 hover:bg-brand-100 rounded-xl transition flex items-center space-x-1"
                >
                  <span>Open PG Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
