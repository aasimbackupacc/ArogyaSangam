'use client';

import { useState, useEffect } from 'react';
import { BedDouble, Plus, Search, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function BedDashboard() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [newBedNo, setNewBedNo] = useState('');
  const [newBedCharge, setNewBedCharge] = useState(0);

  // Edit State
  const [editingBedId, setEditingBedId] = useState<string | null>(null);
  const [editBedNo, setEditBedNo] = useState('');
  const [editBedCharge, setEditBedCharge] = useState(0);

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

  useEffect(() => {
    fetchRooms();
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

  if (loading) return <div className="p-8 text-center text-slate-500">Loading beds...</div>;

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);
  const allBeds = rooms.flatMap(room => room.beds.map((bed: any) => ({ ...bed, room })));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 flex items-center">
          <BedDouble className="w-6 h-6 mr-3 text-indigo-600" /> Bed Management
        </h2>
        <p className="text-slate-500 text-sm mt-1">Manage individual hospital beds, capacities, and pricing.</p>
      </div>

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
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Bed Charge</label>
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

      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">#</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Room No.</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Bed No.</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Bed Charge</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Occupied By</th>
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
                const activeAllocation = bed.allocations?.find((a: any) => a.status === 'ACTIVE');
                const isEditing = editingBedId === bed.id;

                return (
                  <tr key={bed.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-500">{index + 1}</td>
                    <td className="px-6 py-4 text-sm font-bold text-indigo-600">{bed.room.roomNumber}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{bed.room.type.replace('_', ' ')}</td>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input type="text" value={editBedNo} onChange={e => setEditBedNo(e.target.value)} className="w-20 px-2 py-1 rounded border border-slate-300 text-sm" />
                      ) : (
                        <span className="text-sm font-semibold text-slate-800">{bed.bedNumber}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input type="number" value={editBedCharge} onChange={e => setEditBedCharge(Number(e.target.value))} className="w-24 px-2 py-1 rounded border border-slate-300 text-sm" />
                      ) : (
                        <span className="text-sm text-slate-600 font-medium">₹ {bed.pricePerDay || 0}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {activeAllocation ? (
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                          <span className="text-sm font-semibold text-rose-600">Patient #{activeAllocation.patientId.slice(-4)}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-slate-400 italic">None</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isEditing ? (
                          <>
                            <button onClick={() => handleUpdateBed(bed.id)} className="text-xs font-bold bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-200 transition-colors">Save</button>
                            <button onClick={() => setEditingBedId(null)} className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-200 transition-colors">Cancel</button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => { setEditingBedId(bed.id); setEditBedNo(bed.bedNumber); setEditBedCharge(bed.pricePerDay || 0); }} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit Bed">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteBed(bed.id)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete Bed">
                              <Trash2 className="w-4 h-4" />
                            </button>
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
    </div>
  );
}
