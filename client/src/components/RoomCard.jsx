import React from 'react';
import { Users, Bed, Check, Sparkles, Receipt, Plus, Zap } from 'lucide-react';

export default function RoomCard({ room, onGenerateBill, onAddTenant }) {
  const occupants = room.occupants || [];
  const capacity = room.capacity || 2;
  const isFull = occupants.length >= capacity;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-card hover:shadow-lg hover:border-teal-300/80 transition-all duration-300 flex flex-col justify-between group">
      <div>
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-b from-slate-50/80 to-white">
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white font-black text-lg flex items-center justify-center shadow-md shadow-teal-700/20 ring-2 ring-teal-500/10 group-hover:scale-105 transition-transform">
              {room.roomNumber}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center space-x-1.5">
                <span>Room {room.roomNumber}</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">Floor {room.floor} • 2-Sharing Double Room</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Base Rent</span>
            <span className="text-base font-black text-teal-800">
              ₹{room.baseRent} <span className="text-[11px] font-normal text-slate-400">/ person</span>
            </span>
          </div>
        </div>

        {/* Body: Roommates / Beds */}
        <div className="p-5 space-y-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span className="flex items-center space-x-1.5 text-slate-600">
              <Bed className="w-4 h-4 text-teal-600" />
              <span>Roommates ({occupants.length}/{capacity})</span>
            </span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${isFull ? 'bg-amber-50 text-amber-700 border border-amber-200/60' : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'}`}>
              {isFull ? 'Fully Occupied' : `${capacity - occupants.length} Bed Available`}
            </span>
          </div>

          {/* Bed 1 & Bed 2 Slots */}
          <div className="space-y-2">
            {['Bed 1', 'Bed 2'].map((bedLabel, idx) => {
              const tenant = occupants.find(t => t.bed === bedLabel) || occupants[idx];
              return (
                <div
                  key={bedLabel}
                  className={`p-3 rounded-2xl border transition-all duration-200 flex items-center justify-between ${
                    tenant
                      ? 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-50'
                      : 'border-dashed border-slate-300 bg-slate-50/30 hover:border-teal-400/80'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                        tenant
                          ? 'bg-teal-100/80 text-teal-800 border border-teal-200/60'
                          : 'bg-slate-200/70 text-slate-400'
                      }`}
                    >
                      {bedLabel === 'Bed 1' ? 'B1' : 'B2'}
                    </div>
                    <div>
                      {tenant ? (
                        <div>
                          <p className="text-xs font-bold text-slate-900">{tenant.name}</p>
                          <p className="text-[11px] text-slate-500 font-medium">
                            {tenant.phone} • Joined {new Date(tenant.joiningDate).toLocaleDateString()}
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-xs font-semibold text-slate-500">{bedLabel} Available</p>
                          <p className="text-[10px] text-slate-400">Ready for new tenant assignment</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {tenant ? (
                    <span className="badge badge-paid text-[11px]">
                      Active
                    </span>
                  ) : (
                    <button
                      onClick={() => onAddTenant && onAddTenant(room.roomNumber, bedLabel)}
                      className="inline-flex items-center text-xs font-bold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100/80 px-2.5 py-1 rounded-xl border border-teal-200/80 transition"
                    >
                      <Plus className="w-3.5 h-3.5 mr-0.5" />
                      Assign
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Innovative Feature: Roommate Proportional Split Ratio Pill */}
          {occupants.length >= 2 && (
            <div className="p-2.5 rounded-xl bg-teal-50/50 border border-teal-100/80 text-xs flex items-center justify-between text-teal-900">
              <span className="text-[11px] font-semibold flex items-center space-x-1">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>Split Mode: Stay-Days Proportional</span>
              </span>
              <span className="text-[10px] font-bold bg-white px-2 py-0.5 rounded-md border border-teal-200/60 text-teal-700">
                Auto-Calculated
              </span>
            </div>
          )}

          {/* Amenities */}
          {room.amenities && room.amenities.length > 0 && (
            <div className="pt-1">
              <div className="flex flex-wrap gap-1.5">
                {room.amenities.map((item, i) => (
                  <span
                    key={i}
                    className="text-[10px] bg-slate-100/80 text-slate-600 px-2.5 py-0.5 rounded-lg font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between rounded-b-3xl">
        <span className="text-xs font-semibold text-slate-500">2-Roommate settlement</span>
        <button
          onClick={() => onGenerateBill && onGenerateBill(room.roomNumber)}
          className="inline-flex items-center text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 px-4 py-2 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 group"
        >
          <Receipt className="w-3.5 h-3.5 mr-1.5 text-teal-100" />
          <span>Calculate & Bill</span>
        </button>
      </div>
    </div>
  );
}
