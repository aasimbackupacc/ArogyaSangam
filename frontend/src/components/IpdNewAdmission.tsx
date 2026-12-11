'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Search, Plus, User, Bed, Calendar, Clipboard, Check, Loader2 } from 'lucide-react';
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
        fetch('/api/room/patients', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/room/doctors', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/room', { headers: { Authorization: `Bearer ${token}` } })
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
      const res = await fetch(`/api/room/bed/${selectedBedId}/allocate`, {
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
      <div className="flex h-64 items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
        <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading admission roster…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
        className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white -ml-2"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> 
        {selectedPatient ? 'Back to Patient Selection' : 'Back to IPD Patients'}
      </Button>

      {!selectedPatient ? (
        // Step 1: Select Patient
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Plus className="w-6 h-6 text-emerald-500" /> New Inpatient Admission
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Step 1 of 2: Search and select a registered patient to admit to ward
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by patient name or phone number…"
              className="pl-11 h-11 rounded-xl bg-white dark:bg-[#0b1121] border-slate-200 dark:border-slate-800 dark:text-white shadow-sm text-xs sm:text-sm focus-visible:ring-emerald-500"
            />
          </div>

          {/* Mobile Patient Cards (< md) */}
          <div className="block md:hidden space-y-3">
            {filteredPatients.length === 0 ? (
              <div className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-500">
                <User className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="font-semibold text-sm">No patients found</p>
              </div>
            ) : (
              filteredPatients.map(p => (
                <div 
                  key={p.id}
                  className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate">{p.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {p.gender} • {getAge(p.dob)} yrs • {p.phone || p.user?.phone || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => setSelectedPatient(p)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl h-9"
                  >
                    Select Patient & Allocate Bed
                  </Button>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table (md+) */}
          <div className="hidden md:block">
            <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
              <CardContent className="p-0">
                {filteredPatients.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                    <User className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                    No patients found matching your search.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
                          <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Patient Name</TableHead>
                          <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Gender</TableHead>
                          <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Age</TableHead>
                          <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Phone Number</TableHead>
                          <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredPatients.map(p => (
                          <TableRow key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                            <TableCell className="px-6 py-4 font-bold text-slate-900 dark:text-white text-sm">{p.name}</TableCell>
                            <TableCell className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300 font-medium capitalize">{p.gender?.toLowerCase() || '-'}</TableCell>
                            <TableCell className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300 font-medium">{getAge(p.dob)} yrs</TableCell>
                            <TableCell className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300 font-medium">{p.phone || p.user?.phone || 'N/A'}</TableCell>
                            <TableCell className="px-6 py-4 text-right">
                              <Button
                                onClick={() => setSelectedPatient(p)}
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl px-3.5 h-8 shadow-sm shadow-emerald-600/20"
                              >
                                Admit Patient
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        // Step 2: Allocate Bed
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Select Available Ward Bed
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Step 2 of 2: Choose from available beds across hospital wards
              </p>
            </div>

            {availableRoomsWithBeds.length === 0 ? (
              <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl">
                <CardContent className="p-8 text-center text-slate-500 dark:text-slate-400">
                  <Bed className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No beds available</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    All hospital beds are currently occupied or undergoing maintenance.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {availableRoomsWithBeds.map(room => (
                  <Card key={room.id} className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
                    <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-3.5">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <div className="min-w-0">
                          <CardTitle className="text-sm font-bold text-slate-800 dark:text-white truncate">
                            Room {room.roomNumber}
                          </CardTitle>
                          <CardDescription className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 truncate">
                            {room.type?.replace('_', ' ')} • Floor {room.floor}
                          </CardDescription>
                        </div>
                        <span className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0">
                          {room.beds.length} Bed(s) Free
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {room.beds.map((bed: any) => {
                          const isSelected = selectedBedId === bed.id;
                          return (
                            <div
                              key={bed.id}
                              onClick={() => setSelectedBedId(bed.id)}
                              className={`relative flex flex-col items-center justify-center p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                                isSelected
                                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 shadow-sm'
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:border-emerald-300 dark:hover:border-emerald-700'
                              }`}
                            >
                              {isSelected && (
                                <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                                  <Check className="w-2.5 h-2.5" />
                                </span>
                              )}
                              <Bed className={`w-6 h-6 mb-1.5 ${isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                              <span className="text-xs font-bold text-slate-800 dark:text-white">{bed.bedNumber}</span>
                              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">₹ {bed.pricePerDay || 0}/Day</span>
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
            <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl">
              <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 sm:p-5">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Confirm Admission</CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400">Assign attending doctor and clinical notes</CardDescription>
              </CardHeader>
              <CardContent className="p-4 sm:p-5">
                <form onSubmit={handleAllocate} className="space-y-4">
                  <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Selected Patient</span>
                    <div className="font-bold text-slate-800 dark:text-white text-sm">{selectedPatient.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {selectedPatient.gender} • {getAge(selectedPatient.dob)} yrs • {selectedPatient.phone}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Attending Doctor</Label>
                    <select
                      value={selectedDoctorId}
                      onChange={e => setSelectedDoctorId(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-medium text-xs sm:text-sm focus:border-emerald-500 outline-none"
                    >
                      <option value="">Assign Attending Doctor</option>
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Initial Diagnosis / Notes</Label>
                    <textarea
                      rows={3}
                      value={admittingNotes}
                      onChange={e => setAdmittingNotes(e.target.value)}
                      placeholder="Admission reason, preliminary diagnosis, dietary or nursing instructions…"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-medium text-xs sm:text-sm focus:border-emerald-500 outline-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={!selectedBedId || submitting}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3 rounded-xl shadow-sm shadow-emerald-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Admitting Patient…' : 'Finalize Bed Allocation'}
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
