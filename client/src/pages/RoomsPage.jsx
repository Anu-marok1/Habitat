import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import RoomCard from '../components/RoomCard';
import BillGeneratorModal from '../components/BillGeneratorModal';
import TenantModal from '../components/TenantModal';
import Toast from '../components/Toast';
import { Building2, Plus, X, Bed } from 'lucide-react';

export default function RoomsPage() {
  const { user } = useAuth();
  const pgId = user?.pgId || 'simran_pg';
  const pgName = user?.pgName || 'Simran PG';

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Add Room Modal State
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [roomNumber, setRoomNumber] = useState('');
  const [floor, setFloor] = useState(1);
  const [baseRent, setBaseRent] = useState(5000);
  const [capacity, setCapacity] = useState(2);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Bill & Tenant modals
  const [showBillModal, setShowBillModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState('101');
  const [showTenantModal, setShowTenantModal] = useState(false);

  useEffect(() => {
    loadRooms();
  }, [pgId]);

  const loadRooms = async () => {
    try {
      setLoading(true);
      const res = await api.getRooms({ pgId });
      if (res.success) setRooms(res.data);
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!roomNumber.trim()) {
      setToast({ type: 'error', message: 'Room number is required' });
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.createRoom({
        pgId,
        roomNumber: roomNumber.trim(),
        floor: Number(floor),
        capacity: Number(capacity),
        baseRent: Number(baseRent),
        amenities: ['AC', 'Geyser', 'Attached Bathroom', 'Cupboard', 'WiFi']
      });

      if (res.success) {
        setToast({ type: 'success', message: `Room ${roomNumber} created successfully in ${pgName}!` });
        setShowAddRoom(false);
        setRoomNumber('');
        loadRooms();
      }
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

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
          <h1 className="text-2xl font-black text-slate-900">{pgName} Room Management</h1>
          <p className="text-xs text-slate-500 font-medium">Each room is configured for 2 roommates with automated bill splitting</p>
        </div>
        <button
          onClick={() => setShowAddRoom(true)}
          className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Room</span>
        </button>
      </div>

      {/* Rooms Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400 font-semibold">Loading rooms...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <RoomCard
              key={room._id || room.roomNumber}
              room={room}
              onGenerateBill={(rNum) => {
                setSelectedRoom(rNum);
                setShowBillModal(true);
              }}
              onAddTenant={(rNum) => {
                setSelectedRoom(rNum);
                setShowTenantModal(true);
              }}
            />
          ))}
        </div>
      )}

      {/* Add Room Modal */}
      {showAddRoom && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base">Create New Room for {pgName}</h3>
              <button onClick={() => setShowAddRoom(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Room Number *</label>
                <input
                  type="text"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="e.g. 203"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Floor</label>
                  <input
                    type="number"
                    value={floor}
                    onChange={(e) => setFloor(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity</label>
                  <input
                    type="number"
                    value={capacity}
                    readOnly
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-100 text-slate-500 font-bold"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">Fixed 2 roommates</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Base Monthly Rent (₹ per person) *</label>
                <input
                  type="number"
                  value={baseRent}
                  onChange={(e) => setBaseRent(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 font-extrabold text-teal-800"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddRoom(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 rounded-xl shadow-sm transition disabled:opacity-50"
                >
                  {isSubmitting ? 'Creating...' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bill & Tenant Modals */}
      <BillGeneratorModal
        isOpen={showBillModal}
        onClose={() => setShowBillModal(false)}
        rooms={rooms}
        defaultRoom={selectedRoom}
        onGenerated={() => {
          setToast({ type: 'success', message: 'Bill generated successfully!' });
        }}
      />

      <TenantModal
        isOpen={showTenantModal}
        onClose={() => setShowTenantModal(false)}
        rooms={rooms}
        defaultRoom={selectedRoom}
        onSave={async (tenantData) => {
          await api.createTenant({ ...tenantData, pgId });
          setToast({ type: 'success', message: 'Tenant assigned!' });
          loadRooms();
        }}
      />
    </div>
  );
}
