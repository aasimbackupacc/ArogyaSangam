'use client';

import { useState, useEffect } from 'react';
import { Bed, Plus, Users, ShieldAlert, CheckCircle2, Building, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export function RoomDashboard() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRoomNo, setNewRoomNo] = useState('');
  const [newCategory, setNewCategory] = useState('GENERAL_WARD');
  const [newCapacity, setNewCapacity] = useState(1);
  const [newFloor, setNewFloor] = useState('');

  const fetchRooms = async () => {
    try {
      const res = await fetch('http://localhost:3001/room', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setRooms(await res.json());
      }
    } catch (e) {
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const totalBeds = rooms.reduce((acc, room) => acc + room.capacity, 0);
  const occupiedBeds = rooms.reduce((acc, room) => acc + room.beds.filter((b: any) => b.status === 'OCCUPIED').length, 0);
  const availableBeds = rooms.reduce((acc, room) => acc + room.beds.filter((b: any) => b.status === 'AVAILABLE').length, 0);

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomNo || !newFloor) return toast.error('Please fill all fields');
    try {
      const res = await fetch('http://localhost:3001/room', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({
          roomNumber: newRoomNo,
          type: newCategory,
          floor: newFloor,
          capacity: newCapacity
        })
      });
      if (res.ok) {
        toast.success('Room added!');
        setNewRoomNo('');
        setNewFloor('');
        setNewCapacity(1);
        setShowAddForm(false);
        fetchRooms();
      } else {
        toast.error('Failed to add room');
      }
    } catch (e) {
      toast.error('Error adding room');
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm('Are you sure you want to delete this room? This action cannot be undone.')) return;
    try {
      const res = await fetch(`http://localhost:3001/room/${roomId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Room deleted successfully!');
        fetchRooms();
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to delete room');
      }
    } catch (e) {
      toast.error('Error deleting room');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading rooms...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Room Management</h2>
          <p className="text-slate-500 text-sm mt-1">Manage hospital rooms and bed allocations.</p>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center hover:bg-indigo-700 hover:shadow-md hover:shadow-indigo-200 transition-all">
          <Plus className={`w-4 h-4 mr-2 transition-transform duration-300 ${showAddForm ? 'rotate-45' : ''}`} /> {showAddForm ? 'Cancel' : 'Add Room'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddRoom} className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-wrap gap-5 items-end animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Room No.</label>
            <input type="text" value={newRoomNo} onChange={e => setNewRoomNo(e.target.value)} placeholder="e.g. 101" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-slate-700 font-medium" required />
          </div>
          <div className="flex-1 min-w-[180px]">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
            <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-white text-slate-700 font-medium cursor-pointer">
              <option value="GENERAL_WARD">General Ward</option>
              <option value="SEMI_PRIVATE">Semi Special Ward</option>
              <option value="PRIVATE_ROOM">Special Ward</option>
              <option value="ICU">ICU</option>
              <option value="OPERATION_THEATER">Operation Theater</option>
            </select>
          </div>
          <div className="flex-[0.5] min-w-[120px]">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Bed Capacity</label>
            <input type="number" min="1" max="50" value={newCapacity} onChange={e => setNewCapacity(Number(e.target.value))} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-slate-700 font-medium" required />
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Floor</label>
            <input type="text" value={newFloor} onChange={e => setNewFloor(e.target.value)} placeholder="e.g. 2nd Floor" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-slate-700 font-medium" required />
          </div>
          <button type="submit" className="bg-slate-900 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-slate-200 hover:bg-slate-800 hover:shadow-lg transition-all h-[46px] flex items-center justify-center min-w-[140px]">
            Save Room
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-4 bg-sky-50 text-sky-600 rounded-xl"><Bed className="w-6 h-6" /></div>
          <div>
            <div className="text-sm font-medium text-slate-500">Total Beds</div>
            <div className="text-2xl font-bold text-slate-800">{totalBeds}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl"><CheckCircle2 className="w-6 h-6" /></div>
          <div>
            <div className="text-sm font-medium text-slate-500">Available</div>
            <div className="text-2xl font-bold text-slate-800">{availableBeds}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-4 bg-rose-50 text-rose-600 rounded-xl"><Users className="w-6 h-6" /></div>
          <div>
            <div className="text-sm font-medium text-slate-500">Occupied</div>
            <div className="text-2xl font-bold text-slate-800">{occupiedBeds}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {rooms.map(room => (
          <div key={room.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-lg shadow-sm"><Building className="w-5 h-5 text-indigo-600" /></div>
                <div>
                  <h3 className="font-bold text-slate-800">Room {room.roomNumber}</h3>
                  <div className="text-xs text-slate-500 font-medium">{room.type.replace('_', ' ')} • {room.floor}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-xs font-semibold px-2 py-1 bg-white rounded-md border text-slate-600 shadow-sm">
                  {room.beds.filter((b: any) => b.status === 'AVAILABLE').length} / {room.capacity} Available
                </div>
                <button onClick={() => handleDeleteRoom(room.id)} className="p-1.5 bg-white text-rose-500 rounded-md border border-slate-200 hover:bg-rose-50 hover:border-rose-200 transition-colors shadow-sm" title="Delete Room">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {room.beds.map((bed: any) => {
                  const activeAlloc = bed.allocations?.find((a: any) => a.status === 'ACTIVE' || a.status === 'DISCHARGE_RECOMMENDED');
                  const isDischargeRecommended = activeAlloc?.status === 'DISCHARGE_RECOMMENDED';
                  
                  let borderStyle = 'border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50';
                  let iconColor = 'text-emerald-500';
                  let statusText = bed.status;
                  let textColor = 'text-emerald-600';
                  
                  if (activeAlloc) {
                    if (isDischargeRecommended) {
                      borderStyle = 'border-amber-100 bg-amber-50/50';
                      iconColor = 'text-amber-500';
                      statusText = 'READY TO RELEASE';
                      textColor = 'text-amber-600';
                    } else {
                      borderStyle = 'border-rose-100 bg-rose-50/50';
                      iconColor = 'text-rose-500';
                      statusText = 'OCCUPIED';
                      textColor = 'text-rose-600';
                    }
                  } else if (bed.status === 'CLEANING') {
                    borderStyle = 'border-indigo-100 bg-indigo-50/50';
                    iconColor = 'text-indigo-500';
                    textColor = 'text-indigo-600';
                  } else if (bed.status === 'MAINTENANCE') {
                    borderStyle = 'border-slate-100 bg-slate-50/50';
                    iconColor = 'text-slate-500';
                    textColor = 'text-slate-600';
                  }

                  return (
                    <div key={bed.id} className={`relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${borderStyle}`}>
                      <Bed className={`w-6 h-6 mb-2 ${iconColor}`} />
                      <span className="text-xs font-bold text-slate-700">{bed.bedNumber}</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${textColor}`}>
                        {statusText}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
        {rooms.length === 0 && !loading && (
          <div className="col-span-full py-12 text-center bg-white rounded-2xl border border-slate-100 border-dashed">
            <Bed className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-700">No rooms configured</h3>
            <p className="text-slate-500 text-sm mt-1 mb-4">Add your first room to start managing beds.</p>
            <button onClick={() => setShowAddForm(true)} className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center hover:bg-indigo-700 transition-colors shadow-sm hover:shadow-md">
              <Plus className="w-4 h-4 mr-2" /> Create First Room
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
