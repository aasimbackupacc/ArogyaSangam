'use client';

import { useState, useEffect } from 'react';
import { BedDouble, Plus, Search, Edit2, Trash2, X, Check, Activity, Clock, Bed, User, Stethoscope } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export function BedDashboard() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');

  // Dropdown Lists
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);

  // Form State - Add Bed
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [newBedNo, setNewBedNo] = useState('');
  const [newBedCharge, setNewBedCharge] = useState(0);

  // Edit State - Bed details
  const [editingBedId, setEditingBedId] = useState<string | null>(null);
  const [editBedNo, setEditBedNo] = useState('');
  const [editBedCharge, setEditBedCharge] = useState(0);

  // Modal State - Allocation
  const [allocationModalBed, setAllocationModalBed] = useState<any | null>(null);
  const [allocPatientId, setAllocPatientId] = useState('');
  const [allocDoctorId, setAllocDoctorId] = useState('');
  const [allocNotes, setAllocNotes] = useState('');

  // Modal State - Discharge Summary / Release
  const [dischargeModalBed, setDischargeModalBed] = useState<any | null>(null);

  const fetchRooms = async () => {
    try {
      const res = await fetch('/api/room', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
        if (data.length > 0 && !selectedRoomId) {
          setSelectedRoomId(data[0].id);
        }
      }
    } catch {
      toast.error('Failed to load beds');
    } finally {
      setLoading(false);
    }
  };

  const fetchLists = async () => {
    try {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      const userObj = userStr ? JSON.parse(userStr) : null;
      const userRole = userObj?.role || '';
      setRole(userRole);

      if (userRole === 'ADMIN') {
        const [patRes, docRes] = await Promise.all([
          fetch('/api/admin/patients', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/admin/doctors', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        if (patRes.ok) setPatients(await patRes.json());
        if (docRes.ok) setDoctors(await docRes.json());
      } else if (userRole === 'RECEPTIONIST') {
        const [patRes, docRes] = await Promise.all([
          fetch('/api/receptionist/patients', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/receptionist/doctors', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        if (patRes.ok) setPatients(await patRes.json());
        if (docRes.ok) setDoctors(await docRes.json());
      } else if (userRole === 'DOCTOR') {
        const patRes = await fetch('/api/doctor/patients', { headers: { Authorization: `Bearer ${token}` } });
        if (patRes.ok) setPatients(await patRes.json());
        const docRes = await fetch('/api/receptionist/doctors', { headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
        if (docRes && docRes.ok) setDoctors(await docRes.json());
      }
    } catch (e) {
      console.error('Error fetching list data', e);
    }
  };

  useEffect(() => {
    fetchRooms();
    fetchLists();
  }, []);

  const handleAddBed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomId || !newBedNo) return toast.error('Please fill required fields');
    try {
      const res = await fetch(`/api/room/${selectedRoomId}/bed`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({
          bedNumber: newBedNo,
          pricePerDay: newBedCharge
        })
      });
      if (res.ok) {
        toast.success(`Bed ${newBedNo} added successfully!`);
        setNewBedNo('');
        setNewBedCharge(0);
        fetchRooms();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to add bed');
      }
    } catch {
      toast.error('Error adding bed');
    }
  };

  const handleDeleteBed = async (bedId: string) => {
    if (!confirm('Are you sure you want to remove this bed?')) return;
    try {
      const res = await fetch(`/api/room/bed/${bedId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Bed removed successfully');
        fetchRooms();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to delete bed');
      }
    } catch {
      toast.error('Error deleting bed');
    }
  };

  const handleUpdateBed = async (bedId: string) => {
    try {
      const res = await fetch(`/api/room/bed/${bedId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({
          bedNumber: editBedNo,
          pricePerDay: editBedCharge
        })
      });
      if (res.ok) {
        toast.success('Bed updated successfully');
        setEditingBedId(null);
        fetchRooms();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to update bed');
      }
    } catch {
      toast.error('Error updating bed');
    }
  };

  const handleAllocatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocationModalBed || !allocPatientId) return toast.error('Please select a patient');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/room/bed/${allocationModalBed.id}/allocate`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          patientId: allocPatientId,
          doctorId: allocDoctorId || null,
          notes: allocNotes,
        })
      });
      if (res.ok) {
        toast.success('Patient allocated to bed successfully!');
        setAllocationModalBed(null);
        setAllocPatientId('');
        setAllocDoctorId('');
        setAllocNotes('');
        fetchRooms();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to allocate bed');
      }
    } catch {
      toast.error('Error allocating patient');
    }
  };

  const handleDischargePatient = async () => {
    if (!dischargeModalBed) return;
    const activeAlloc = dischargeModalBed.allocations?.find((a: any) => a.status === 'ACTIVE' || a.status === 'DISCHARGE_RECOMMENDED');
    if (!activeAlloc) return;

    if (!confirm('Are you sure you want to finalize discharge and release this bed?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/room/bed/${dischargeModalBed.id}/discharge/${activeAlloc.id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Patient discharged and bed is now available.');
        setDischargeModalBed(null);
        fetchRooms();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to discharge patient');
      }
    } catch {
      toast.error('Error releasing bed');
    }
  };

  const handleSetAvailable = async (bedId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/room/bed/${bedId}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ status: 'AVAILABLE' })
      });
      if (res.ok) {
        toast.success('Bed status updated to Available!');
        fetchRooms();
      } else {
        toast.error('Failed to update bed status');
      }
    } catch {
      toast.error('Error updating status');
    }
  };

  if (loading) return (
    <div className="flex h-48 items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>
  );

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);
  const allBeds = rooms.flatMap(room => (room.beds || []).map((bed: any) => ({ ...bed, room })));

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-500 pb-12">
      
      {/* Header - Mobile First & Dark Mode Ready */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <BedDouble className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
              Bed <span className="text-emerald-600 dark:text-emerald-400">Management</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
              Manage hospital beds, daily tariff rates, patient admissions, and discharge releases.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {allBeds.length} Total Registered Beds
          </span>
        </div>
      </div>

      {/* Add Bed Form (Admin / Receptionist) */}
      {(role === 'RECEPTIONIST' || role === 'ADMIN') && (
        <div className="bg-white dark:bg-slate-950 p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800">
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Add Bed to Room</h3>
          
          <form onSubmit={handleAddBed} className="flex flex-wrap gap-4 items-end">
            <div className="flex-[1.5] min-w-[200px]">
              <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Select Room *</label>
              <div className="relative">
                <select 
                  value={selectedRoomId} 
                  onChange={e => setSelectedRoomId(e.target.value)} 
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Select a Room</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>Room {room.roomNumber} - {room.type.replace('_', ' ')} ({room.floor})</option>
                  ))}
                </select>
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <div className="flex-1 min-w-[130px]">
              <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Bed No. *</label>
              <input 
                type="text" 
                value={newBedNo} 
                onChange={e => setNewBedNo(e.target.value)} 
                placeholder="e.g. Bed-1" 
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-sm outline-none focus:ring-2 focus:ring-emerald-500" 
                required 
              />
            </div>

            <div className="flex-1 min-w-[140px]">
              <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Daily Tariff (₹)</label>
              <input 
                type="number" 
                min="0" 
                value={newBedCharge} 
                onChange={e => setNewBedCharge(Number(e.target.value))} 
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-sm outline-none focus:ring-2 focus:ring-emerald-500" 
              />
            </div>

            <button 
              type="submit" 
              disabled={!selectedRoomId} 
              className="w-full sm:w-auto bg-emerald-600 text-white px-7 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-emerald-700 transition-all h-[42px] flex items-center justify-center min-w-[130px] disabled:opacity-50"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Add Bed
            </button>
          </form>

          {selectedRoom && (
            <div className="mt-5 flex flex-wrap gap-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Category</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 inline-block">{selectedRoom.type.replace('_', ' ')}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Capacity</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5 inline-block">{selectedRoom.capacity} Beds</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Floor</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5 inline-block">{selectedRoom.floor}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Beds Mobile Card List (< md) & Desktop Table (md+) */}
      <div className="md:hidden space-y-3">
        {allBeds.length === 0 ? (
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8 text-center text-slate-400 text-xs">
            No beds registered yet. Add a room and then create beds.
          </div>
        ) : allBeds.map((bed: any) => {
          const activeAllocation = bed.allocations?.find((a: any) => a.status === 'ACTIVE' || a.status === 'DISCHARGE_RECOMMENDED');
          const isEditing = editingBedId === bed.id;

          return (
            <div key={bed.id} className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{bed.bedNumber}</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">• Room {bed.room?.roomNumber}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {bed.room?.type?.replace('_', ' ')} • ₹ {bed.pricePerDay || 0}/day
                  </div>
                </div>
                {activeAllocation ? (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    activeAllocation.status === 'DISCHARGE_RECOMMENDED'
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                  }`}>
                    {activeAllocation.status === 'DISCHARGE_RECOMMENDED' ? 'Ready Discharge' : 'Occupied'}
                  </span>
                ) : (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                    bed.status === 'AVAILABLE'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                  }`}>
                    {bed.status}
                  </span>
                )}
              </div>

              {activeAllocation && (
                <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-2.5 text-xs space-y-0.5">
                  <div className="font-bold text-slate-800 dark:text-white">
                    {activeAllocation.patient?.name || `Patient #${activeAllocation.patientId.slice(-4)}`}
                  </div>
                  {activeAllocation.doctor && (
                    <div className="text-[11px] text-slate-500">Dr. {activeAllocation.doctor.name}</div>
                  )}
                </div>
              )}

              {isEditing && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={editBedNo}
                    onChange={e => setEditBedNo(e.target.value)}
                    placeholder="Bed No"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                  />
                  <input
                    type="number"
                    value={editBedCharge}
                    onChange={e => setEditBedCharge(Number(e.target.value))}
                    placeholder="Tariff"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
                  />
                </div>
              )}

              {(role === 'RECEPTIONIST' || role === 'ADMIN') && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!isEditing && bed.status === 'AVAILABLE' && (
                      <button
                        onClick={() => setAllocationModalBed(bed)}
                        className="text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-3 py-1.5 rounded-lg"
                      >
                        Allocate
                      </button>
                    )}
                    {!isEditing && activeAllocation && (
                      <button
                        onClick={() => setDischargeModalBed(bed)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${
                          activeAllocation.status === 'DISCHARGE_RECOMMENDED'
                            ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                            : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {activeAllocation.status === 'DISCHARGE_RECOMMENDED' ? 'Ready to Release' : 'Discharge'}
                      </button>
                    )}
                    {!isEditing && bed.status === 'CLEANING' && (
                      <button
                        onClick={() => handleSetAvailable(bed.id)}
                        className="text-xs font-bold bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-lg"
                      >
                        Mark Ready
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isEditing ? (
                      <>
                        <button onClick={() => handleUpdateBed(bed.id)} className="text-xs font-bold bg-emerald-600 text-white px-3 py-1.5 rounded-lg">Save</button>
                        <button onClick={() => setEditingBedId(null)} className="text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg">Cancel</button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => { setEditingBedId(bed.id); setEditBedNo(bed.bedNumber); setEditBedCharge(bed.pricePerDay || 0); }}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg"
                          title="Edit Bed"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBed(bed.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                          title="Delete Bed"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Beds Table - Dark Mode Ready & Responsive (Desktop) */}
      <div className="hidden md:block bg-white dark:bg-slate-950 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden animate-in fade-in duration-300">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Room</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Bed No.</th>
                <th className="px-5 py-3.5">Tariff (₹/Day)</th>
                <th className="px-5 py-3.5">Status / Occupied Patient</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {allBeds.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400 text-xs">
                    No beds registered yet. Add a room and then create beds.
                  </td>
                </tr>
              ) : allBeds.map((bed: any, index: number) => {
                const activeAllocation = bed.allocations?.find((a: any) => a.status === 'ACTIVE' || a.status === 'DISCHARGE_RECOMMENDED');
                const isEditing = editingBedId === bed.id;

                return (
                  <tr key={bed.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="px-5 py-3.5 text-slate-400 font-mono">{index + 1}</td>
                    <td className="px-5 py-3.5 font-bold text-emerald-600 dark:text-emerald-400">Room {bed.room?.roomNumber}</td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">{bed.room?.type?.replace('_', ' ')}</td>
                    <td className="px-5 py-3.5">
                      {isEditing ? (
                        <input 
                          type="text" 
                          value={editBedNo} 
                          onChange={e => setEditBedNo(e.target.value)} 
                          className="w-20 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold" 
                        />
                      ) : (
                        <span className="font-bold text-slate-800 dark:text-white">{bed.bedNumber}</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {isEditing ? (
                        <input 
                          type="number" 
                          value={editBedCharge} 
                          onChange={e => setEditBedCharge(Number(e.target.value))} 
                          className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium" 
                        />
                      ) : (
                        <span className="font-mono text-slate-700 dark:text-slate-300">₹ {bed.pricePerDay || 0}</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {activeAllocation ? (
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${
                              activeAllocation.status === 'DISCHARGE_RECOMMENDED' ? 'bg-amber-500' : 'bg-rose-500'
                            }`}></span>
                            <span className={`font-bold ${
                              activeAllocation.status === 'DISCHARGE_RECOMMENDED' ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'
                            }`}>
                              {activeAllocation.patient?.name || `Patient #${activeAllocation.patientId.slice(-4)}`}
                            </span>
                          </div>
                          {activeAllocation.doctor && (
                            <div className="text-[10px] text-slate-400 pl-3.5">
                              Dr. {activeAllocation.doctor.name}
                            </div>
                          )}
                          {activeAllocation.status === 'DISCHARGE_RECOMMENDED' && (
                            <div className="text-[10px] text-amber-500 font-bold pl-3.5">
                              ★ Ready for Discharge
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${
                            bed.status === 'AVAILABLE' ? 'bg-emerald-500' : bed.status === 'CLEANING' ? 'bg-blue-400' : 'bg-slate-400'
                          }`}></span>
                          <span className={`font-bold uppercase text-[10px] ${
                            bed.status === 'AVAILABLE' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'
                          }`}>
                            {bed.status}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Allocations & Releases */}
                        {(role === 'RECEPTIONIST' || role === 'ADMIN') && !isEditing && (
                          <>
                            {bed.status === 'AVAILABLE' && (
                              <button
                                onClick={() => setAllocationModalBed(bed)}
                                className="text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-lg transition-all"
                              >
                                Allocate
                              </button>
                            )}
                            {activeAllocation && (
                              <button
                                onClick={() => setDischargeModalBed(bed)}
                                className={`text-xs font-bold px-3 py-1 rounded-lg border transition-all ${
                                  activeAllocation.status === 'DISCHARGE_RECOMMENDED'
                                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                                    : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                                }`}
                              >
                                {activeAllocation.status === 'DISCHARGE_RECOMMENDED' ? 'Ready to Release' : 'Discharge'}
                              </button>
                            )}
                            {bed.status === 'CLEANING' && (
                              <button
                                onClick={() => handleSetAvailable(bed.id)}
                                className="text-xs font-bold bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-lg transition-all"
                              >
                                Mark Ready
                              </button>
                            )}
                          </>
                        )}

                        {/* Bed Settings Edit & Delete */}
                        {(role === 'RECEPTIONIST' || role === 'ADMIN') && (
                          <>
                            {isEditing ? (
                              <>
                                <button onClick={() => handleUpdateBed(bed.id)} className="text-xs font-bold bg-emerald-600 text-white px-2.5 py-1 rounded-lg hover:bg-emerald-700">Save</button>
                                <button onClick={() => setEditingBedId(null)} className="text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-lg">Cancel</button>
                              </>
                            ) : (
                              <>
                                <button 
                                  onClick={() => { setEditingBedId(bed.id); setEditBedNo(bed.bedNumber); setEditBedCharge(bed.pricePerDay || 0); }} 
                                  className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors" 
                                  title="Edit Bed"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteBed(bed.id)} 
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors" 
                                  title="Delete Bed"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Allocate Modal - Dark Mode Ready */}
      {allocationModalBed && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white dark:bg-slate-950 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white">
            <CardHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between py-4 px-5">
              <div>
                <CardTitle className="text-base font-bold">Allocate Patient to Bed</CardTitle>
                <div className="text-xs font-semibold text-slate-400 mt-0.5">Bed {allocationModalBed.bedNumber} • Room {allocationModalBed.room?.roomNumber}</div>
              </div>
              <button onClick={() => setAllocationModalBed(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleAllocatePatient} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Select Patient *</label>
                  <select 
                    required 
                    value={allocPatientId} 
                    onChange={e => setAllocPatientId(e.target.value)} 
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-xs sm:text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Select a Patient</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Attending Doctor</label>
                  <select 
                    value={allocDoctorId} 
                    onChange={e => setAllocDoctorId(e.target.value)} 
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-xs sm:text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Assign Attending Doctor</option>
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Admission Notes / Diagnosis</label>
                  <textarea 
                    rows={3} 
                    value={allocNotes} 
                    onChange={e => setAllocNotes(e.target.value)} 
                    placeholder="Admitting condition, notes, care plan..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setAllocationModalBed(null)} 
                    className="flex-1 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold py-2.5 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl shadow-sm transition-all"
                  >
                    Allocate Bed
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Discharge / Release Modal - Dark Mode Ready */}
      {dischargeModalBed && (() => {
        const activeAlloc = dischargeModalBed.allocations?.find((a: any) => a.status === 'ACTIVE' || a.status === 'DISCHARGE_RECOMMENDED');
        return (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white dark:bg-slate-950 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white">
              <CardHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between py-4 px-5">
                <div>
                  <CardTitle className="text-base font-bold">Bed Occupancy Details</CardTitle>
                  <div className="text-xs font-semibold text-slate-400 mt-0.5">Bed {dischargeModalBed.bedNumber} • Room {dischargeModalBed.room?.roomNumber}</div>
                </div>
                <button onClick={() => setDischargeModalBed(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X className="w-5 h-5" />
                </button>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                {activeAlloc ? (
                  <>
                    <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 p-4 rounded-xl space-y-2.5">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Patient</span>
                        <div className="font-bold text-slate-800 dark:text-white text-sm">{activeAlloc.patient?.name || 'Loading Patient...'}</div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Attending Physician</span>
                        <div className="font-semibold text-slate-700 dark:text-slate-300 text-xs mt-0.5">
                          {activeAlloc.doctor ? `Dr. ${activeAlloc.doctor.name} (${activeAlloc.doctor.specialization})` : 'Not Assigned'}
                        </div>
                      </div>
                      {activeAlloc.notes && (
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Admission Notes</span>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{activeAlloc.notes}</div>
                        </div>
                      )}
                    </div>

                    {activeAlloc.status === 'DISCHARGE_RECOMMENDED' ? (
                      <div className="border border-amber-200 dark:border-amber-800/80 bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-xl space-y-2">
                        <div className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                          <Check className="w-4 h-4" /> Doctor Recommended Discharge
                        </div>
                        {activeAlloc.dischargeDiagnosis && (
                          <div>
                            <span className="text-[10px] text-amber-600 font-bold uppercase tracking-wide block">Diagnosis</span>
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{activeAlloc.dischargeDiagnosis}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 p-3.5 rounded-xl flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-xs text-slate-500 dark:text-slate-400">Waiting for doctor's discharge summary.</span>
                      </div>
                    )}

                    <div className="flex gap-3 pt-2">
                      <button 
                        type="button" 
                        onClick={() => setDischargeModalBed(null)} 
                        className="flex-1 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold py-2.5 rounded-xl transition-all"
                      >
                        Close
                      </button>
                      <button 
                        type="button"
                        onClick={handleDischargePatient}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl shadow-sm transition-all"
                      >
                        Finalize Discharge
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 text-slate-400 text-xs">No active allocation on this bed.</div>
                )}
              </CardContent>
            </Card>
          </div>
        );
      })()}
    </div>
  );
}
