'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar as CalendarIcon, Clock, Stethoscope, Loader2, ArrowRight, Video, FileText } from 'lucide-react';

interface Appointment {
  id: string;
  date: string;
  timeSlot: string;
  status: string;
  reason: string;
  doctor: {
    name: string;
    specialization: string;
  };
  prescription: {
    id: string;
    diagnosisNotes: string;
  } | null;
}

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('/api/patient/appointments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();

  // Split appointments into upcoming and history
  const upcoming = appointments.filter(app => {
    if (app.status === 'CANCELLED' || app.status === 'COMPLETED') return false;
    // Check if date is in the future
    const appDate = new Date(app.date);
    if (app.timeSlot) {
      const [hours, minutes] = app.timeSlot.split(':').map(Number);
      appDate.setHours(hours, minutes, 0, 0);
    } else {
      appDate.setHours(23, 59, 59, 999);
    }
    return appDate >= now;
  });

  const history = appointments.filter(app => {
    if (app.status === 'CANCELLED' || app.status === 'COMPLETED') return true;
    const appDate = new Date(app.date);
    if (app.timeSlot) {
      const [hours, minutes] = app.timeSlot.split(':').map(Number);
      appDate.setHours(hours, minutes, 0, 0);
    } else {
      appDate.setHours(0, 0, 0, 0);
    }
    return appDate < now;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return 'bg-blue-100 text-blue-700 hover:bg-blue-200';
      case 'COMPLETED': return 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200';
      case 'CANCELLED': return 'bg-red-100 text-red-700 hover:bg-red-200';
      default: return 'bg-slate-100 text-slate-700 hover:bg-slate-200';
    }
  };

  const AppointmentCard = ({ appointment, isUpcoming }: { appointment: Appointment, isUpcoming: boolean }) => {
    const appDate = new Date(appointment.date);
    
    return (
      <Card className="hover:shadow-md transition-all duration-300 border-slate-200/60 overflow-hidden group">
        <div className="flex flex-col md:flex-row">
          {/* Date Column */}
          <div className={`md:w-32 flex flex-col items-center justify-center p-6 border-b md:border-b-0 md:border-r border-slate-100 ${isUpcoming ? 'bg-violet-50/50' : 'bg-slate-50/50'}`}>
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{appDate.toLocaleDateString('en-US', { month: 'short' })}</span>
            <span className={`text-4xl font-bold my-1 ${isUpcoming ? 'text-violet-600' : 'text-slate-700'}`}>{appDate.getDate()}</span>
            <span className="text-xs font-medium text-slate-500">{appDate.toLocaleDateString('en-US', { weekday: 'short' })}</span>
          </div>

          {/* Details Column */}
          <div className="flex-1 p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-1 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-slate-400" />
                  Dr. {appointment.doctor.name}
                </h3>
                <p className="text-slate-500 text-sm font-medium">{appointment.doctor.specialization}</p>
              </div>
              <Badge className={getStatusColor(appointment.status)} variant="secondary">
                {appointment.status}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-sm text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
                <Clock className="w-4 h-4 text-violet-500" />
                <span className="font-medium">{appointment.timeSlot ? appointment.timeSlot : 'Time not assigned'}</span>
              </div>
              {appointment.reason && (
                <div className="flex items-center gap-2 text-sm text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
                  <FileText className="w-4 h-4 text-emerald-500" />
                  <span className="font-medium">{appointment.reason}</span>
                </div>
              )}
            </div>
          </div>
          
          {/* Action Column */}
          {isUpcoming && (
            <div className="bg-slate-50/50 p-6 flex items-center justify-center border-t md:border-t-0 md:border-l border-slate-100">
              <button className="flex items-center justify-center w-12 h-12 rounded-full bg-white border border-slate-200 shadow-sm text-slate-400 hover:text-violet-600 hover:border-violet-200 hover:bg-violet-50 transition-all group-hover:scale-110">
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">My Appointments</h1>
          <p className="text-slate-500">View and manage your upcoming consultations and appointment history.</p>
        </div>
      </div>

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-8 bg-slate-100/80 p-1 rounded-xl">
          <TabsTrigger value="upcoming" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-violet-700 data-[state=active]:shadow-sm transition-all">
            Upcoming ({upcoming.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm transition-all">
            History ({history.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4 outline-none">
          {upcoming.length === 0 ? (
            <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 mb-4">
                  <CalendarIcon className="h-8 w-8 text-violet-400" />
                </div>
                <h3 className="text-xl font-semibold text-slate-700 mb-2">No Upcoming Appointments</h3>
                <p className="text-slate-500 max-w-sm mb-6">You don't have any appointments scheduled for the future.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {upcoming.map((app) => (
                <AppointmentCard key={app.id} appointment={app} isUpcoming={true} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4 outline-none">
          {history.length === 0 ? (
            <Card className="border-dashed border-2 border-slate-200 bg-slate-50/50">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 mb-4">
                  <Clock className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-xl font-semibold text-slate-700 mb-2">No History</h3>
                <p className="text-slate-500 max-w-sm">You haven't had any past appointments yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {history.map((app) => (
                <AppointmentCard key={app.id} appointment={app} isUpcoming={false} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
