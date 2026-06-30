'use client';

import { useState, useEffect } from 'react';
import { BedDouble, Plus, Search, Edit2, Trash2, X, Check, Activity, Clock } from 'lucide-react';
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
      const res = await fetch('http://localhost:3001/room', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
        if (data.length > 0 && !selectedRoomId) {
          setSelectedRoomId(data[0].id);
        }
      }
    } catch (e) {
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

      if (userRole === 'RECEPTIONIST') {
        const [patRes, docRes] = await Promise.all([
          fetch('http://localhost:3001/receptionist/patients', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('http://localhost:3001/receptionist/doctors', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        if (patRes.ok) setPatients(await patRes.json());
        if (docRes.ok) setDoctors(await docRes.json());
      } else if (userRole === 'DOCTOR') {
        const patRes = await fetch('http://localhost:3001/doctor/patients', { headers: { Authorization: `Bearer ${token}` } });
        if (patRes.ok) setPatients(await patRes.json());
        // Since doctor can also view, fetch receptionist doctors list if possible as fallback
        const docRes = await fetch('http://localhost:3001/receptionist/doctors', { headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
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
      const res = await fetch(`http://localhost:3001/room/${selectedRoomId}/bed`, {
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
        toast.success('Bed added successfully!');
        setNewBedNo('');
        setNewBedCharge(0);
        fetchRooms();
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to add bed');
      }
    } catch (e) {
      toast.error('Error adding bed');
    }
  };

  const handleDeleteBed = async (bedId: string) => {
    if (!confirm('Are you sure you want to delete this bed?')) return;
    try {
      const res = await fetch(`http://localhost:3001/room/bed/${bedId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Bed deleted successfully!');
        fetchRooms();
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to delete bed');
      }
    } catch (e) {
      toast.error('Error deleting bed');
    }
  };

  const handleUpdateBed = async (bedId: string) => {
    try {
      const res = await fetch(`http://localhost:3001/room/bed/${bedId}`, {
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
        toast.success('Bed updated successfully!');
        setEditingBedId(null);
        fetchRooms();
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to update bed');
      }
    } catch (e) {
      toast.error('Error updating bed');
    }
  };

  const handleAllocatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocationModalBed || !allocPatientId) return toast.error('Please select a patient');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/room/bed/${allocationModalBed.id}/allocate`, {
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
        const err = await res.json();
        toast.error(err.message || 'Failed to allocate bed');
      }
    } catch (e) {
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
      const res = await fetch(`http://localhost:3001/room/bed/${dischargeModalBed.id}/discharge/${activeAlloc.id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Patient discharged and bed sent for cleaning.');
        setDischargeModalBed(null);
        fetchRooms();
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to discharge patient');
      }
    } catch (e) {
      toast.error('Error releasing bed');
    }
  };

  const handleSetAvailable = async (bedId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/room/bed/${bedId}/status`, {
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
    } catch (e) {
      toast.error('Error updating status');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading beds...</div>;

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);
  const allBeds = rooms.flatMap(room => room.beds.map((bed: any) => ({ ...bed, room })));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 flex items-center">
          <BedDouble className="w-6 h-6 mr-3 text-indigo-600" /> Bed Management
        </h2>
        <p className="text-slate-500 text-sm mt-1">Manage individual hospital beds, pricing, and occupancy allocations.</p>
      </div>

      {/* Add Bed Form (Admin/Receptionist) */}
      {(role === 'RECEPTIONIST' || role === 'ADMIN') && (
        <div className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
          <form onSubmit={handleAddBed} className="flex flex-wrap gap-5 items-end">
            <div className="flex-[1.5] min-w-[200px]">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Room No.</label>
              <div className="relative">
                <select value={selectedRoomId} onChange={e => setSelectedRoomId(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-white text-slate-700 font-medium appearance-none">
                  <option value="">Select a Room</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>{room.roomNumber} - {room.type.replace('_', ' ')}</option>
                  ))}
                </select>
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              </div>
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Bed No.</label>
              <input type="text" value={newBedNo} onChange={e => setNewBedNo(e.target.value)} placeholder="e.g. 1" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-slate-700 font-medium" required />
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Bed Charge (₹)</label>
              <input type="number" min="0" value={newBedCharge} onChange={e => setNewBedCharge(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-slate-700 font-medium" />
            </div>
            <button type="submit" disabled={!selectedRoomId} className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-indigo-200 hover:bg-indigo-700 hover:shadow-lg transition-all h-[46px] flex items-center justify-center min-w-[140px] disabled:opacity-50 disabled:cursor-not-allowed">
              <Plus className="w-4 h-4 mr-2" /> Add Bed
            </button>
          </form>

          {selectedRoom && (
            <div className="mt-6 flex flex-wrap gap-8 pt-4 border-t border-slate-100">
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Category</span>
                <div className="text-sm font-bold text-indigo-700 mt-1 bg-indigo-50 px-3 py-1 rounded-md inline-block">{selectedRoom.type.replace('_', ' ')}</div>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Bed Capacity</span>
                <div className="text-sm font-bold text-slate-700 mt-1">{selectedRoom.capacity} Beds</div>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Floor</span>
                <div className="text-sm font-bold text-slate-700 mt-1">{selectedRoom.floor}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Beds Table */}
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden animate-in fade-in duration-300">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">#</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Room No.</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Bed No.</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Bed Charge</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status / Occupied By</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allBeds.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500 text-sm">
                    No beds found. Start by adding a room and then a bed.
                  </td>
                </tr>
              ) : allBeds.map((bed: any, index: number) => {
                const activeAllocation = bed.allocations?.find((a: any) => a.status === 'ACTIVE' || a.status === 'DISCHARGE_RECOMMENDED');
                const isEditing = editingBedId === bed.id;

                return (
                  <tr key={bed.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-500">{index + 1}</td>
                    <td className="px-6 py-4 text-sm font-bold text-indigo-600">{bed.room.roomNumber}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{bed.room.type.replace('_', ' ')}</td>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input type="text" value={editBedNo} onChange={e => setEditBedNo(e.target.value)} className="w-20 px-2 py-1 rounded border border-slate-300 text-sm font-semibold" />
                      ) : (
                        <span className="text-sm font-semibold text-slate-800">{bed.bedNumber}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input type="number" value={editBedCharge} onChange={e => setEditBedCharge(Number(e.target.value))} className="w-24 px-2 py-1 rounded border border-slate-300 text-sm font-medium" />
                      ) : (
                        <span className="text-sm text-slate-600 font-semibold">₹ {bed.pricePerDay || 0}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {activeAllocation ? (
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${
                              activeAllocation.status === 'DISCHARGE_RECOMMENDED' ? 'bg-amber-500' : 'bg-rose-500'
                            }`}></span>
                            <span className={`text-sm font-bold ${
                              activeAllocation.status === 'DISCHARGE_RECOMMENDED' ? 'text-amber-600' : 'text-rose-600'
                            }`}>
                              {activeAllocation.patient?.name || `Patient #${activeAllocation.patientId.slice(-4)}`}
                            </span>
                          </div>
                          {activeAllocation.doctor && (
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider pl-4.5">
                              Attending: Dr. {activeAllocation.doctor.name}
                            </div>
                          )}
                          {activeAllocation.status === 'DISCHARGE_RECOMMENDED' && (
                            <div className="text-[10px] text-amber-500 font-bold uppercase pl-4.5">
                              ★ Discharge Recommended
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${
                            bed.status === 'AVAILABLE' ? 'bg-emerald-500' : bed.status === 'CLEANING' ? 'bg-indigo-400' : 'bg-slate-400'
                          }`}></span>
                          <span className="text-sm font-bold uppercase text-slate-600">
                            {bed.status}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Allocations & Releases (Receptionist Mode) */}
                        {role === 'RECEPTIONIST' && !isEditing && (
                          <>
                            {bed.status === 'AVAILABLE' && (
                              <button
                                onClick={() => setAllocationModalBed(bed)}
                                className="text-xs font-bold bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 px-3 py-1.5 rounded-xl transition-all"
                              >
                                Allocate Bed
                              </button>
                            )}
                            {activeAllocation && (
                              <button
                                onClick={() => setDischargeModalBed(bed)}
                                className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                                  activeAllocation.status === 'DISCHARGE_RECOMMENDED'
                                    ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                                    : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                                }`}
                              >
                                {activeAllocation.status === 'DISCHARGE_RECOMMENDED' ? 'Ready to Release' : 'Discharge'}
                              </button>
                            )}
                            {bed.status === 'CLEANING' && (
                              <button
                                onClick={() => handleSetAvailable(bed.id)}
                                className="text-xs font-bold bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-xl transition-all"
                              >
                                Make Available
                              </button>
                            )}
                          </>
                        )}

                        {/* Bed Settings Edit & Delete */}
                        {(role === 'RECEPTIONIST' || role === 'ADMIN') && (
                          <>
                            {isEditing ? (
                              <>
                                <button onClick={() => handleUpdateBed(bed.id)} className="text-xs font-bold bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors">Save</button>
                                <button onClick={() => setEditingBedId(null)} className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-200 transition-colors">Cancel</button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => { setEditingBedId(bed.id); setEditBedNo(bed.bedNumber); setEditBedCharge(bed.pricePerDay || 0); }} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit Bed Settings">
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDeleteBed(bed.id)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete Bed">
                                  <Trash2 className="w-4 h-4" />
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

      {/* Allocate Modal */}
      {allocationModalBed && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-md bg-white rounded-3xl shadow-2xl border-none overflow-hidden animate-in zoom-in-95 duration-200">
            <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between py-4">
              <div>
                <CardTitle className="text-lg font-bold text-slate-800">Allocate Patient</CardTitle>
                <div className="text-xs font-semibold text-slate-400 mt-1">Bed {allocationModalBed.bedNumber} • Room {allocationModalBed.room.roomNumber}</div>
              </div>
              <button onClick={() => setAllocationModalBed(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleAllocatePatient} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Select Patient</label>
                  <select 
                    required 
                    value={allocPatientId} 
                    onChange={e => setAllocPatientId(e.target.value)} 
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-white text-slate-700 font-medium"
                  >
                    <option value="">Select a Patient</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Attending Doctor</label>
                  <select 
                    value={allocDoctorId} 
                    onChange={e => setAllocDoctorId(e.target.value)} 
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-white text-slate-700 font-medium"
                  >
                    <option value="">Assign Attending Doctor</option>
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Initial Diagnosis / Notes</label>
                  <textarea 
                    rows={3} 
                    value={allocNotes} 
                    onChange={e => setAllocNotes(e.target.value)} 
                    placeholder="Admitting reason, instructions, initial diagnosis..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-slate-700 font-medium text-sm"
                  />
                </div>

                <div className="flex gap-4 pt-3">
                  <button 
                    type="button" 
                    onClick={() => setAllocationModalBed(null)} 
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-3 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 rounded-xl shadow-sm transition-all"
                  >
                    Allocate Bed
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Discharge / Release Modal */}
      {dischargeModalBed && (() => {
        const activeAlloc = dischargeModalBed.allocations?.find((a: any) => a.status === 'ACTIVE' || a.status === 'DISCHARGE_RECOMMENDED');
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <Card className="w-full max-w-md bg-white rounded-3xl shadow-2xl border-none overflow-hidden animate-in zoom-in-95 duration-200">
              <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between py-4">
                <div>
                  <CardTitle className="text-lg font-bold text-slate-800">Bed Occupancy Details</CardTitle>
                  <div className="text-xs font-semibold text-slate-400 mt-1">Bed {dischargeModalBed.bedNumber} • Room {dischargeModalBed.room.roomNumber}</div>
                </div>
                <button onClick={() => setDischargeModalBed(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </CardHeader>
              <CardContent className="p-6 space-y-5">
                {activeAlloc ? (
                  <>
                    <div className="bg-slate-50/80 border border-slate-100 p-4.5 rounded-2xl space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Patient</span>
                        <div className="font-bold text-slate-800 text-sm mt-0.5">{activeAlloc.patient?.name || 'Loading Patient...'}</div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Attending Doctor</span>
                        <div className="font-semibold text-slate-700 text-sm mt-0.5">
                          {activeAlloc.doctor ? `Dr. ${activeAlloc.doctor.name} (${activeAlloc.doctor.specialization})` : 'Not Assigned'}
                        </div>
                      </div>
                      {activeAlloc.notes && (
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Admission Notes</span>
                          <div className="text-xs text-slate-500 font-medium mt-0.5 leading-relaxed">{activeAlloc.notes}</div>
                        </div>
                      )}
                    </div>

                    {activeAlloc.status === 'DISCHARGE_RECOMMENDED' ? (
                      <div className="border border-amber-100 bg-amber-50/50 p-4.5 rounded-2xl space-y-3">
                        <div className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                          <Check className="w-4 h-4" /> Doctor Recommended Discharge
                        </div>
                        {activeAlloc.dischargeDiagnosis && (
                          <div>
                            <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wide block">Discharge Diagnosis</span>
                            <span className="text-xs font-semibold text-slate-700">{activeAlloc.dischargeDiagnosis}</span>
                          </div>
                        )}
                        {activeAlloc.treatmentSummary && (
                          <div>
                            <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wide block">Treatment Summary</span>
                            <span className="text-xs font-semibold text-slate-700">{activeAlloc.treatmentSummary}</span>
                          </div>
                        )}
                        {activeAlloc.homeMedicines && (
                          <div>
                            <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wide block">Home Medications</span>
                            <span className="text-xs font-semibold text-slate-700 bg-white px-2.5 py-1.5 rounded-lg border border-amber-100 inline-block mt-0.5">{activeAlloc.homeMedicines}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="border border-slate-100 bg-slate-50/30 p-4.5 rounded-2xl flex items-center gap-2">
                        <Clock className="w-5 h-5 text-slate-400" />
                        <span className="text-xs font-semibold text-slate-500">Waiting for doctor's discharge summary recommendation.</span>
                      </div>
                    )}

                    <div className="flex gap-4 pt-3">
                      <button 
                        type="button" 
                        onClick={() => setDischargeModalBed(null)} 
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-3 rounded-xl transition-all"
                      >
                        Close
                      </button>
                      <button 
                        type="button"
                        onClick={handleDischargePatient}
                        className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 rounded-xl shadow-sm transition-all"
                      >
                        Finalize Discharge
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 text-slate-400 text-sm">No active allocation.</div>
                )}
              </CardContent>
            </Card>
          </div>
        );
      })()}
    </div>
  );
}
