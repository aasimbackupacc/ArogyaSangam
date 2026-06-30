'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Search, Plus, User, Bed, Calendar, Clipboard, Check } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface NewAdmissionProps {
  basePath: string;
}

export function IpdNewAdmission({ basePath }: NewAdmissionProps) {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // Selection States
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [selectedBedId, setSelectedBedId] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [admittingNotes, setAdmittingNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [patRes, docRes, roomRes] = await Promise.all([
        fetch('http://localhost:3001/room/patients', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:3001/room/doctors', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:3001/room', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (patRes.ok) setPatients(await patRes.json());
      if (docRes.ok) setDoctors(await docRes.json());
      if (roomRes.ok) setRooms(await roomRes.json());
    } catch (e) {
      toast.error('Failed to load data for new admission');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAllocate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !selectedBedId) {
      return toast.error('Please select both a patient and an available bed');
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/room/bed/${selectedBedId}/allocate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          patientId: selectedPatient.id,
          doctorId: selectedDoctorId || null,
          notes: admittingNotes
        })
      });

      if (res.ok) {
        toast.success('Patient admitted and allocated to bed successfully!');
        router.push(basePath);
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to allocate bed');
      }
    } catch (e) {
      toast.error('Network error during bed allocation');
    } finally {
      setSubmitting(false);
    }
  };

  const getAge = (dobString: string) => {
    if (!dobString) return 'N/A';
    return new Date().getFullYear() - new Date(dobString).getFullYear();
  };

  // Filter patients by name/phone
  const filteredPatients = patients.filter(p => {
    const matchName = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchPhone = p.phone?.includes(searchQuery) || p.user?.phone?.includes(searchQuery);
    return matchName || matchPhone;
  });

  // Extract all available beds grouped by Room
  const availableRoomsWithBeds = rooms.map(room => {
    const availableBeds = room.beds.filter((b: any) => b.status === 'AVAILABLE');
    return {
      ...room,
      beds: availableBeds
    };
  }).filter(room => room.beds.length > 0);

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500 font-semibold animate-pulse">
        Loading admission details...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <Button
        variant="ghost"
        onClick={() => {
          if (selectedPatient) {
            setSelectedPatient(null);
            setSelectedBedId('');
            setAdmittingNotes('');
          } else {
            router.push(basePath);
          }
        }}
        className="text-slate-500 hover:text-slate-900 -ml-2"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> 
        {selectedPatient ? 'Back to Patient Selection' : 'Back to IPD Patients'}
      </Button>

      {!selectedPatient ? (
        // Step 1: Select Patient
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
              <Plus className="w-8 h-8 text-indigo-600" /> New Admission
            </h1>
            <p className="text-slate-500 mt-1 text-sm">
              Step 1: Search and select a patient to admit.
            </p>
          </div>

          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by patient name, phone number..."
              className="pl-12 h-[50px] rounded-2xl bg-white border-slate-200/80 shadow-sm focus:border-indigo-500 focus:ring-indigo-200 transition-all font-medium text-slate-700"
            />
          </div>

          <Card className="glass-card shadow-lg border-slate-100/50 overflow-hidden">
            <CardContent className="p-0">
              {filteredPatients.length === 0 ? (
                <div className="p-12 text-center text-slate-400 font-medium">
                  <User className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  No patients found matching your search.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/50 hover:bg-transparent">
                      <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Patient Name</TableHead>
                      <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Gender</TableHead>
                      <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Age</TableHead>
                      <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Phone Number</TableHead>
                      <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100/50">
                    {filteredPatients.map(p => (
                      <TableRow key={p.id} className="hover:bg-slate-50/20 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-800 text-sm">{p.name}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-semibold">{p.gender}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-semibold">{getAge(p.dob)} yrs</td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-semibold">{p.phone || p.user?.phone || 'N/A'}</td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            onClick={() => setSelectedPatient(p)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl px-4 py-2 shadow-sm"
                          >
                            Admit Patient
                          </Button>
                        </td>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        // Step 2: Allocate Bed
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                Select Available Bed
              </h1>
              <p className="text-slate-500 mt-1 text-sm">
                Step 2: Choose from available beds in active hospital rooms.
              </p>
            </div>

            {availableRoomsWithBeds.length === 0 ? (
              <Card className="border-slate-100 shadow-md">
                <CardContent className="p-8 text-center text-slate-500">
                  <Bed className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-slate-700">No beds available</h3>
                  <p className="text-slate-400 text-sm mt-1">
                    All hospital beds are currently occupied, cleaning, or in maintenance.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {availableRoomsWithBeds.map(room => (
                  <Card key={room.id} className="glass-card shadow-md border-slate-100 overflow-hidden">
                    <CardHeader className="bg-slate-50/50 border-b border-slate-100/80 px-6 py-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <CardTitle className="text-base font-bold text-slate-800">
                            Room {room.roomNumber}
                          </CardTitle>
                          <CardDescription className="text-xs text-indigo-600 font-semibold mt-0.5">
                            {room.type.replace('_', ' ')} • Floor {room.floor}
                          </CardDescription>
                        </div>
                        <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold px-2.5 py-1 rounded-md">
                          {room.beds.length} Bed(s) Available
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {room.beds.map((bed: any) => {
                          const isSelected = selectedBedId === bed.id;
                          return (
                            <div
                              key={bed.id}
                              onClick={() => setSelectedBedId(bed.id)}
                              className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                                isSelected
                                  ? 'border-indigo-600 bg-indigo-50/30'
                                  : 'border-slate-100 bg-slate-50/30 hover:border-indigo-200 hover:bg-indigo-50/10'
                              }`}
                            >
                              {isSelected && (
                                <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-white border border-white">
                                  <Check className="w-3 h-3" />
                                </span>
                              )}
                              <Bed className={`w-7 h-7 mb-2 ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`} />
                              <span className="text-sm font-bold text-slate-800">{bed.bedNumber}</span>
                              <span className="text-[10px] font-semibold text-slate-500 mt-1">₹ {bed.pricePerDay || 0}/Day</span>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Allocation Confirmer Panel */}
          <div>
            <Card className="glass-card shadow-lg border-slate-100">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-800">Confirm Admission</CardTitle>
                <CardDescription>Assign attending doctor and logging notes.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAllocate} className="space-y-4">
                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-3 mb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Selected Patient</span>
                      <div className="font-bold text-slate-800 text-sm mt-0.5">{selectedPatient.name}</div>
                      <div className="text-xs text-slate-400 font-medium mt-0.5">{selectedPatient.gender} • {getAge(selectedPatient.dob)} yrs</div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Attending Doctor</Label>
                    <select
                      value={selectedDoctorId}
                      onChange={e => setSelectedDoctorId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-white text-slate-700 font-medium text-sm"
                    >
                      <option value="">Assign Attending Doctor</option>
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Admitting Diagnosis / Notes</Label>
                    <textarea
                      rows={4}
                      value={admittingNotes}
                      onChange={e => setAdmittingNotes(e.target.value)}
                      placeholder="Admitting reason, initial diagnosis, instructions..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-slate-700 font-medium text-sm"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={!selectedBedId || submitting}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-xs font-bold py-3.5 rounded-xl shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Admitting Patient...' : 'Finalize Bed Allocation'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
