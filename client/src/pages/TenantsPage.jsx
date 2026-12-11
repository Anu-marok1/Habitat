import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import TenantModal from '../components/TenantModal';
import VacationModal from '../components/VacationModal';
import MoveOutModal from '../components/MoveOutModal';
import Toast from '../components/Toast';
import { Users, UserPlus, Plane, LogOut, CheckCircle, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function TenantsPage() {
  const { user } = useAuth();
  const pgId = user?.pgId || 'simran_pg';
  const pgName = user?.pgName || 'Simran PG';

  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedTenantForVacation, setSelectedTenantForVacation] = useState(null);
  const [selectedTenantForMoveOut, setSelectedTenantForMoveOut] = useState(null);

  useEffect(() => {
    loadData();
  }, [pgId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tRes, rRes] = await Promise.all([
        api.getTenants({ pgId }),
        api.getRooms({ pgId })
      ]);
      if (tRes.success) setTenants(tRes.data);
      if (rRes.success) setRooms(rRes.data);
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const filteredTenants = tenants.filter(t => {
    if (filterStatus === 'Active') return t.status === 'Active';
    if (filterStatus === 'Moved Out') return t.status === 'Moved Out';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{pgName} Roommates & Leave Records</h1>
          <p className="text-xs text-slate-500 font-medium">Record joining dates, temporary vacations (Rule 2), and permanent departures (Rule 4)</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register New Tenant</span>
        </button>
      </div>

      {/* Rules cheat sheet for evaluation */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-3xl space-y-2">
        <div className="flex items-center space-x-2 text-xs font-bold text-slate-700">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span>Roommate Settlement Rules Quick Reference:</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="bg-white p-3 rounded-2xl border border-slate-200">
            <span className="font-bold text-teal-800">Rule 2 (Vacation):</span>
            <p className="mt-0.5 text-[11px]">Temporary vacation only affects electricity days. Full month rent applies.</p>
          </div>
          <div className="bg-white p-3 rounded-2xl border border-slate-200">
            <span className="font-bold text-teal-800">Rule 3 (Mid-Month Join):</span>
            <p className="mt-0.5 text-[11px]">Rent & electricity stay days prorate from join date to end of month.</p>
          </div>
          <div className="bg-white p-3 rounded-2xl border border-slate-200">
            <span className="font-bold text-amber-700">Rule 4 (Move Out):</span>
            <p className="mt-0.5 text-[11px]">Rent prorates from 1st to departure date. Status becomes Moved Out.</p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 pb-2">
        {['All', 'Active', 'Moved Out'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition ${
              filterStatus === status
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {status} ({status === 'All' ? tenants.length : tenants.filter(t => t.status === status).length})
          </button>
        ))}
      </div>

      {/* Tenants Table */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400 font-semibold">Loading tenants...</div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5 text-left">Tenant Name & Contact</th>
                  <th className="px-5 py-3.5 text-left">Room & Bed</th>
                  <th className="px-5 py-3.5 text-left">Joining Date</th>
                  <th className="px-5 py-3.5 text-left">Status / Departure</th>
                  <th className="px-5 py-3.5 text-left">Vacation Records</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredTenants.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/80 transition">
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900 text-sm">{t.name}</div>
                      <div className="text-slate-500 text-[11px]">{t.phone} • {t.email}</div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="font-extrabold text-teal-800">Room {t.roomNumber}</div>
                      <div className="text-slate-500 text-[11px] font-semibold">{t.bed}</div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-slate-700 font-medium">
                      {new Date(t.joiningDate).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      {t.status === 'Active' ? (
                        <span className="badge badge-paid">Active</span>
                      ) : (
                        <div>
                          <span className="badge badge-moved-out">Moved Out</span>
                          {t.leavingDate && (
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              Departed: {new Date(t.leavingDate).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      {t.vacations && t.vacations.length > 0 ? (
                        <div className="space-y-1">
                          {t.vacations.map((v, i) => (
                            <span key={i} className="inline-block badge badge-vacation text-[10px] mr-1">
                              {v.days} days away ({v.reason || 'Vacation'})
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">No vacations recorded</span>
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-right space-x-2">
                      {t.status === 'Active' && (
                        <>
                          <button
                            onClick={() => setSelectedTenantForVacation(t)}
                            className="inline-flex items-center text-xs font-bold text-teal-800 hover:text-teal-950 bg-teal-50 hover:bg-teal-100 px-2.5 py-1.5 rounded-xl border border-teal-200 transition"
                            title="Record temporary leave / vacation (Rule 2)"
                          >
                            <Plane className="w-3.5 h-3.5 mr-1 text-teal-600" />
                            Vacation
                          </button>

                          <button
                            onClick={() => setSelectedTenantForMoveOut(t)}
                            className="inline-flex items-center text-xs font-bold text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-xl border border-amber-200 transition"
                            title="Record permanent move out (Rule 4)"
                          >
                            <LogOut className="w-3.5 h-3.5 mr-1 text-amber-600" />
                            Move Out
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      <TenantModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        rooms={rooms}
        onSave={async (tenantData) => {
          await api.createTenant({ ...tenantData, pgId });
          setToast({ type: 'success', message: 'Tenant registered successfully!' });
          loadData();
        }}
      />

      <VacationModal
        isOpen={!!selectedTenantForVacation}
        tenant={selectedTenantForVacation}
        onClose={() => setSelectedTenantForVacation(null)}
        onSave={async (tenantId, vacData) => {
          await api.recordVacation(tenantId, vacData);
          setToast({ type: 'success', message: 'Vacation recorded! Per Rule 2, rent remains full, only electricity stay days are adjusted.' });
          loadData();
        }}
      />

      <MoveOutModal
        isOpen={!!selectedTenantForMoveOut}
        tenant={selectedTenantForMoveOut}
        onClose={() => setSelectedTenantForMoveOut(null)}
        onSave={async (tenantId, moveData) => {
          await api.recordMoveOut(tenantId, moveData);
          setToast({ type: 'success', message: 'Permanent departure confirmed! Tenant marked as Moved Out and rent is prorated.' });
          loadData();
        }}
      />
    </div>
  );
}
