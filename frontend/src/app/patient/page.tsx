'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Download, ShieldCheck } from 'lucide-react';
import { AbhaVerificationModal } from '@/components/abdm/AbhaVerificationModal';

const formatTime12h = (time24?: string) => {
  if (!time24) return '';
  const [hoursStr, minutes] = time24.split(':');
  if (!hoursStr || !minutes) return time24;
  let hours = parseInt(hoursStr, 10);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; 
  return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
};

export default function PatientDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isBookOpen, setIsBookOpen] = useState(false);
  const [bookData, setBookData] = useState({ doctorId: '', date: '', time: '', reason: '' });
  
  // ABDM State
  const [isAbhaModalOpen, setIsAbhaModalOpen] = useState(false);

  // Tabs State
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [profRes, aptRes, docRes] = await Promise.all([
        fetch('/api/patient/profile', { headers }),
        fetch('/api/patient/appointments', { headers }),
        fetch('/api/patient/doctors', { headers })
      ]);

      if (profRes.ok) setProfile(await profRes.json());
      if (aptRes.ok) setAppointments(await aptRes.json());
      if (docRes.ok) setDoctors(await docRes.json());
    } catch (e) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookData.doctorId || !bookData.date || !bookData.time) {
      toast.error('Please fill all required fields');
      return;
    }

    const dateTime = new Date(`${bookData.date}T${bookData.time}`);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/patient/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          doctorId: bookData.doctorId,
          date: dateTime.toISOString(),
          reason: bookData.reason
        }),
      });

      if (res.ok) {
        toast.success('Appointment booked successfully');
        setIsBookOpen(false);
        fetchData(); // refresh list
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to book');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const downloadPrescription = (prescriptionId: string) => {
    const token = localStorage.getItem('token');
    // For simplicity, using window.open might fail if JWT is required in headers.
    // So we fetch it and trigger download via blob.
    fetch(`/api/doctor/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, { // In a real app we'd expose this via patient controller
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prescription-${prescriptionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    })
    .catch(() => toast.error('Failed to download prescription'));
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <AbhaVerificationModal 
        isOpen={isAbhaModalOpen} 
        onClose={() => setIsAbhaModalOpen(false)} 
        onSuccess={(abha) => {
          setProfile({ ...profile, abhaNumber: abha });
          fetchData();
        }} 
      />

      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Welcome, {profile?.name}</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="col-span-1 glass-card overflow-hidden border border-slate-200/60 shadow-md rounded-3xl">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-col items-center p-6 text-center">
            {profile?.profileImage ? (
              <img 
                src={profile.profileImage} 
                alt="Profile Avatar" 
                className="h-24 w-24 rounded-full object-cover border-2 border-teal-500/20 shadow-sm mb-3"
              />
            ) : (
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center font-bold text-2xl shadow-sm mb-3">
                {profile?.name ? profile.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase() : 'PT'}
              </div>
            )}
            <CardTitle className="text-xl font-bold text-slate-800">{profile?.name}</CardTitle>
            <p className="text-xs text-teal-650 font-bold bg-teal-50 border border-teal-100 rounded-full px-3 py-0.5 mt-1.5 uppercase tracking-wider">Patient</p>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Phone</p>
              <p className="font-medium text-slate-700 mt-0.5">{profile?.phone}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Age & Gender</p>
              <p className="font-medium text-slate-700 mt-0.5">
                {(() => {
                  if (!profile?.dob) return 'N/A';
                  const birthDate = new Date(profile.dob);
                  if (isNaN(birthDate.getTime())) return 'N/A';
                  const today = new Date();
                  let age = today.getFullYear() - birthDate.getFullYear();
                  const m = today.getMonth() - birthDate.getMonth();
                  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                    age--;
                  }
                  return age >= 0 ? age : 0;
                })()} yrs, <span className="capitalize">{profile?.gender ? profile.gender.toLowerCase() : 'Not specified'}</span>
              </p>
            </div>
            
            <div className="pt-4 border-t border-slate-100">
              {profile?.abhaNumber ? (
                <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg flex items-center justify-between border border-emerald-100">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-80">ABHA Number</p>
                    <p className="font-mono font-medium">{profile.abhaNumber}</p>
                  </div>
                  <ShieldCheck className="h-6 w-6 opacity-70" />
                </div>
              ) : (
                <Button 
                  onClick={() => setIsAbhaModalOpen(true)}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white shadow-sm flex items-center gap-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Link ABHA Account
                </Button>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Blood Group</p>
              <p className="font-medium text-slate-700 mt-0.5">
                {profile?.bloodGroup ? profile.bloodGroup.replace('_', ' ') : 'Not specified'}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Address</p>
              <p className="font-medium text-slate-700 mt-0.5 leading-relaxed text-sm">
                {profile?.addressLine1 ? (
                  <>
                    {profile.addressLine1}
                    {profile.addressLine2 && `, ${profile.addressLine2}`}
                    <br />
                    {profile.city && `${profile.city}`}
                    {profile.district && `, ${profile.district}`}
                    {profile.state && `, ${profile.state}`}
                    {profile.postalCode && ` - ${profile.postalCode}`}
                    {profile.country && <><br />{profile.country}</>}
                  </>
                ) : (
                  profile?.address || 'Not specified'
                )}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Appointments List */}
        <Card className="col-span-2 glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
            <CardTitle>Appointments</CardTitle>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('upcoming')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'upcoming' 
                    ? 'bg-white text-violet-700 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Upcoming
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  activeTab === 'history' 
                    ? 'bg-white text-violet-700 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                History
              </button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {(() => {
              const now = new Date();
              // Reset time to start of day for comparison
              now.setHours(0, 0, 0, 0);
              
              const upcoming = appointments.filter((apt: any) => 
                apt.status === 'SCHEDULED' && new Date(apt.date) >= now
              );
              
              const history = appointments.filter((apt: any) => 
                apt.status !== 'SCHEDULED' || new Date(apt.date) < now
              );

              const displayList = activeTab === 'upcoming' ? upcoming : history;

              if (displayList.length === 0) {
                return (
                  <p className="text-slate-500 py-4 text-center">
                    {activeTab === 'upcoming' 
                      ? "No upcoming appointments. Book your next visit!" 
                      : "No past appointment history found."}
                  </p>
                );
              }

              return (
                <div className="space-y-4">
                  {displayList.map((apt: any) => (
                    <div key={apt.id} className="flex justify-between items-center p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                      <div>
                        <p className="font-bold text-lg">
                          {format(new Date(apt.date), 'MMM dd, yyyy')} 
                          {apt.timeSlot ? ` - ${formatTime12h(apt.timeSlot)}` : ` - ${format(new Date(apt.date), 'hh:mm a')}`}
                        </p>
                        <p className="text-slate-600">Dr. {apt.doctor.name} ({apt.doctor.specialization})</p>
                        <div className="mt-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            apt.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                            apt.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                            apt.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-800' :
                            'bg-violet-100 text-violet-800'
                          }`}>
                            {apt.status}
                          </span>
                          {apt.prescription && (
                            <span className="ml-3 text-sm text-slate-500 border-l pl-3">
                              Diagnosis: {apt.prescription.diagnosis}
                            </span>
                          )}
                        </div>
                      </div>
                      {apt.status === 'COMPLETED' && apt.prescription && (
                        <Button variant="outline" size="sm" onClick={() => downloadPrescription(apt.prescription.id)}>
                          <Download className="w-4 h-4 mr-2" />
                          Prescription
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              );
            })()}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
