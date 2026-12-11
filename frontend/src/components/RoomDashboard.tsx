'use client';

import { useState, useEffect } from 'react';
import { Bed, Plus, Users, CheckCircle2, Building, Trash2, DoorOpen, Sparkles, Layers } from 'lucide-react';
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
      const res = await fetch('/api/room', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setRooms(await res.json());
      }
    } catch {
      toast.error('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const totalBeds = rooms.reduce((acc, room) => acc + (room.capacity || 0), 0);
  const occupiedBeds = rooms.reduce((acc, room) => acc + (room.beds?.filter((b: any) => b.status === 'OCCUPIED').length || 0), 0);
  const availableBeds = rooms.reduce((acc, room) => acc + (room.beds?.filter((b: any) => b.status === 'AVAILABLE').length || 0), 0);

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomNo.trim() || !newFloor.trim()) return toast.error('Please fill all required room fields');
    try {
      const res = await fetch('/api/room', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({
          roomNumber: newRoomNo.trim(),
          type: newCategory,
          floor: newFloor.trim(),
          capacity: newCapacity
        })
      });
      if (res.ok) {
        toast.success(`Room ${newRoomNo} created successfully!`);
        setNewRoomNo('');
        setNewFloor('');
        setNewCapacity(1);
        setShowAddForm(false);
        fetchRooms();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to add room');
      }
    } catch {
      toast.error('Error adding room');
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm('Are you sure you want to delete this room? This action cannot be undone.')) return;
    try {
      const res = await fetch(`/api/room/${roomId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Room deleted successfully!');
        fetchRooms();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to delete room');
      }
    } catch {
      toast.error('Error deleting room');
    }
  };

  if (loading) return (
    <div className="flex h-48 items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-500 pb-12">
      
      {/* Header - Mobile First & Dark Mode Ready */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <DoorOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
              Room <span className="text-emerald-600 dark:text-emerald-400">Management</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
              Manage hospital wards, ICU, private suites, floors & bed capacities.
            </p>
          </div>
        </div>

        <button 
          onClick={() => setShowAddForm(!showAddForm)} 
          className="w-full sm:w-auto bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center hover:bg-emerald-700 shadow-sm transition-all"
        >
          <Plus className={`w-4 h-4 mr-2 transition-transform duration-300 ${showAddForm ? 'rotate-45' : ''}`} /> 
          {showAddForm ? 'Close Form' : 'Add New Room'}
        </button>
      </div>

      {/* Add Room Expandable Form */}
      {showAddForm && (
        <form onSubmit={handleAddRoom} className="bg-white dark:bg-slate-950 p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-4 items-end animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex-1 min-w-[140px]">
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Room No. *</label>
            <input 
              type="text" 
              value={newRoomNo} 
              onChange={e => setNewRoomNo(e.target.value)} 
              placeholder="e.g. 101" 
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-sm outline-none focus:ring-2 focus:ring-emerald-500" 
              required 
            />
          </div>

          <div className="flex-1 min-w-[180px]">
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Category *</label>
            <select 
              value={newCategory} 
              onChange={e => setNewCategory(e.target.value)} 
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-sm outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="GENERAL_WARD">General Ward</option>
              <option value="SEMI_PRIVATE">Semi Special Ward</option>
              <option value="PRIVATE_ROOM">Special Private Suite</option>
              <option value="ICU">Intensive Care Unit (ICU)</option>
              <option value="OPERATION_THEATER">Operation Theater (OT)</option>
            </select>
          </div>

          <div className="flex-[0.5] min-w-[120px]">
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Bed Capacity *</label>
            <input 
              type="number" 
              min="1" 
              max="50" 
              value={newCapacity} 
              onChange={e => setNewCapacity(Number(e.target.value))} 
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-sm outline-none focus:ring-2 focus:ring-emerald-500" 
              required 
            />
          </div>

          <div className="flex-1 min-w-[140px]">
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">Floor *</label>
            <input 
              type="text" 
              value={newFloor} 
              onChange={e => setNewFloor(e.target.value)} 
              placeholder="e.g. 1st Floor / Wing A" 
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-medium text-sm outline-none focus:ring-2 focus:ring-emerald-500" 
              required 
            />
          </div>

          <button 
            type="submit" 
            className="w-full sm:w-auto bg-emerald-600 text-white px-7 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-emerald-700 transition-all h-[42px] flex items-center justify-center min-w-[130px]"
          >
            Save Room
          </button>
        </form>
      )}

      {/* KPI Counters - Mobile First Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-xl">
            <Bed className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Ward Beds</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white mt-0.5">{totalBeds} Beds</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Available Beds</div>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{availableBeds} Ready</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Occupied Beds</div>
            <div className="text-2xl font-black text-slate-800 dark:text-white mt-0.5">{occupiedBeds} Admitted</div>
          </div>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {rooms.map(room => {
          const availableInRoom = room.beds?.filter((b: any) => b.status === 'AVAILABLE').length || 0;
          return (
            <div key={room.id} className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between">
              
              {/* Room Card Header */}
              <div className="p-4 bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/80 flex flex-wrap justify-between items-center gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="bg-white dark:bg-slate-950 p-2 rounded-xl shadow-sm border border-slate-200/60 dark:border-slate-800 text-emerald-600 dark:text-emerald-400 shrink-0">
                    <Building className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base truncate">Room {room.roomNumber}</h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">{room.type.replace('_', ' ')} • {room.floor}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className={`text-xs font-bold px-2.5 py-1 rounded-lg border shadow-sm ${
                    availableInRoom > 0 
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' 
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800'
                  }`}>
                    {availableInRoom} / {room.capacity} Available
                  </div>
                  <button 
                    onClick={() => handleDeleteRoom(room.id)} 
                    className="p-1.5 bg-white dark:bg-slate-900 text-rose-500 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shadow-sm" 
                    title="Delete Room"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Bed Grid Inside Room */}
              <div className="p-5">
                {(!room.beds || room.beds.length === 0) ? (
                  <p className="text-xs text-slate-400 text-center py-4">No beds added yet in this room.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {room.beds.map((bed: any) => {
                      const activeAlloc = bed.allocations?.find((a: any) => a.status === 'ACTIVE' || a.status === 'DISCHARGE_RECOMMENDED');
                      const isDischargeRecommended = activeAlloc?.status === 'DISCHARGE_RECOMMENDED';
                      
                      let borderStyle = 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50/70';
                      let iconColor = 'text-emerald-600 dark:text-emerald-400';
                      let statusText = bed.status;
                      let textColor = 'text-emerald-700 dark:text-emerald-400';
                      
                      if (activeAlloc) {
                        if (isDischargeRecommended) {
                          borderStyle = 'border-amber-200 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20';
                          iconColor = 'text-amber-500';
                          statusText = 'READY TO RELEASE';
                          textColor = 'text-amber-700 dark:text-amber-400';
                        } else {
                          borderStyle = 'border-rose-200 dark:border-rose-800/60 bg-rose-50/40 dark:bg-rose-950/20';
                          iconColor = 'text-rose-500';
                          statusText = 'OCCUPIED';
                          textColor = 'text-rose-700 dark:text-rose-400';
                        }
                      } else if (bed.status === 'CLEANING') {
                        borderStyle = 'border-blue-200 dark:border-blue-800/60 bg-blue-50/40 dark:bg-blue-950/20';
                        iconColor = 'text-blue-500';
                        textColor = 'text-blue-700 dark:text-blue-400';
                      } else if (bed.status === 'MAINTENANCE') {
                        borderStyle = 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40';
                        iconColor = 'text-slate-400';
                        textColor = 'text-slate-500';
                      }

                      return (
                        <div 
                          key={bed.id} 
                          className={`relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${borderStyle}`}
                        >
                          <Bed className={`w-5 h-5 mb-1.5 ${iconColor}`} />
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Bed {bed.bedNumber}</span>
                          <span className={`text-[9px] font-bold uppercase tracking-wider mt-0.5 ${textColor}`}>
                            {statusText}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {rooms.length === 0 && !loading && (
          <div className="col-span-full py-10 sm:py-12 text-center bg-white dark:bg-slate-950 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-5 sm:p-8">
            <DoorOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 dark:text-white">No rooms configured</h3>
            <p className="text-slate-500 text-xs mt-1 mb-4">Add your first hospital room or ward to start managing bed allocations.</p>
            <button 
              onClick={() => setShowAddForm(true)} 
              className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center hover:bg-emerald-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Create First Room
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
