'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Stethoscope, 
  Loader2, 
  ArrowRight, 
  FileText, 
  Download,
  Plus,
  Calendar,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';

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
    prescriptionNumber?: string;
    diagnosisNotes?: string;
  } | null;
}

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancelAppointment = async () => {
    if (!cancelTarget) return;
    setCancellingId(cancelTarget.id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/patient/appointments/${cancelTarget.id}/cancel`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success('Appointment cancelled successfully.');
        setCancelTarget(null);
        fetchAppointments();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to cancel appointment');
      }
    } catch {
      toast.error('Network error while cancelling appointment');
    } finally {
      setCancellingId(null);
    }
  };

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

  const downloadPrescription = (prescriptionId: string, prescriptionNum?: string) => {
    const token = localStorage.getItem('token');
    fetch(`/api/patient/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.blob();
    })
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prescription-${prescriptionNum || prescriptionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Prescription PDF downloaded');
    })
    .catch(() => toast.error('Failed to download prescription'));
  };

  const now = new Date();

  // Split appointments into upcoming and history
  const upcoming = appointments.filter(app => {
    if (app.status === 'CANCELLED' || app.status === 'COMPLETED') return false;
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SCHEDULED':
        return 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800';
      case 'COMPLETED':
        return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800';
      case 'CANCELLED':
        return 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400 border border-red-200 dark:border-red-800';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700';
    }
  };

  const AppointmentCard = ({ appointment, isUpcoming }: { appointment: Appointment, isUpcoming: boolean }) => {
    const appDate = new Date(appointment.date);
    
    return (
      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden hover:border-emerald-500/40 transition-all">
        <div className="flex flex-col sm:flex-row">
          {/* Date Badge Column */}
          <div className={`sm:w-28 flex flex-col items-center justify-center p-4 border-b sm:border-b-0 sm:border-r border-slate-100 dark:border-slate-800 ${
            isUpcoming ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : 'bg-slate-50/50 dark:bg-slate-900/40'
          }`}>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {appDate.toLocaleDateString('en-US', { month: 'short' })}
            </span>
            <span className={`text-3xl font-extrabold my-0.5 ${
              isUpcoming ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-white'
            }`}>
              {appDate.getDate()}
            </span>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {appDate.toLocaleDateString('en-US', { weekday: 'short' })}
            </span>
          </div>

          {/* Details Column */}
          <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-emerald-500 shrink-0" />
                    Dr. {appointment.doctor?.name || 'Physician'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {appointment.doctor?.specialization || 'Clinical Specialist'}
                  </p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold self-start sm:self-auto ${getStatusBadge(appointment.status)}`}>
                  {appointment.status}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 text-xs mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="font-semibold">{appointment.timeSlot || 'Time not specified'}</span>
                </div>
                {appointment.reason && (
                  <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 min-w-0 max-w-full">
                    <FileText className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="truncate">{appointment.reason}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            {(appointment.prescription || (isUpcoming && appointment.status !== 'CANCELLED' && appointment.status !== 'COMPLETED')) && (
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap justify-end gap-2">
                {isUpcoming && appointment.status !== 'CANCELLED' && appointment.status !== 'COMPLETED' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setCancelTarget(appointment)}
                    className="h-8 text-xs rounded-xl border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <XCircle className="w-3.5 h-3.5 mr-1" /> Cancel Appointment
                  </Button>
                )}
                {appointment.prescription && (
                  <Button 
                    size="sm"
                    variant="outline"
                    onClick={() => downloadPrescription(appointment.prescription!.id, appointment.prescription!.prescriptionNumber)}
                    className="h-8 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400 font-semibold hover:bg-emerald-50 dark:hover:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5 mr-1" /> Download Rx PDF
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
        <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading appointments…</span>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Calendar className="w-6 h-6 text-emerald-500 shrink-0" /> My Consultations
            </h1>
            <span className="text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 shrink-0">
              {appointments.length} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track your scheduled visits and past consultation histories
          </p>
        </div>

        <Link href="/patient/book">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10 px-4 rounded-xl shadow-sm shadow-emerald-600/20 flex items-center gap-1.5">
            <Plus className="w-4 h-4" /> Book New Visit
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[360px] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl mb-4">
          <TabsTrigger value="upcoming" className="rounded-lg text-xs font-bold data-[state=active]:bg-white dark:data-[state=active]:bg-[#064e3b] dark:data-[state=active]:text-white data-[state=active]:shadow-sm transition-all">
            Upcoming ({upcoming.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg text-xs font-bold data-[state=active]:bg-white dark:data-[state=active]:bg-[#064e3b] dark:data-[state=active]:text-white data-[state=active]:shadow-sm transition-all">
            Past History ({history.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-3 outline-none">
          {upcoming.length === 0 ? (
            <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] rounded-2xl p-5 sm:p-8 text-center">
              <CalendarIcon className="w-10 h-10 mx-auto mb-2 text-slate-400 opacity-30" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">No Upcoming Consultations</h3>
              <p className="text-xs text-slate-400 mt-1">You don't have any appointments scheduled for future dates.</p>
              <Link href="/patient/book">
                <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl h-9 px-4">
                  <Plus className="w-3.5 h-3.5 mr-1" /> Book Specialist Visit
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="grid gap-3">
              {upcoming.map((app) => (
                <AppointmentCard key={app.id} appointment={app} isUpcoming={true} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-3 outline-none">
          {history.length === 0 ? (
            <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] rounded-2xl p-5 sm:p-8 text-center">
              <Clock className="w-10 h-10 mx-auto mb-2 text-slate-400 opacity-30" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">No Consultation History</h3>
              <p className="text-xs text-slate-400 mt-1">Completed and past appointments will be logged here.</p>
            </Card>
          ) : (
            <div className="grid gap-3">
              {history.map((app) => (
                <AppointmentCard key={app.id} appointment={app} isUpcoming={false} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={!!cancelTarget} onOpenChange={(open) => { if (!open && !cancellingId) setCancelTarget(null); }}>
        <DialogContent className="sm:max-w-md rounded-2xl bg-white dark:bg-[#0b1121] border-slate-200 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-600" />
              Cancel Appointment
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              Are you sure you want to cancel your appointment with{' '}
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Dr. {cancelTarget?.doctor?.name || 'Physician'}
              </span>
              {cancelTarget?.date ? ` on ${new Date(cancelTarget.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}` : ''}
              {cancelTarget?.timeSlot ? ` at ${cancelTarget.timeSlot}` : ''}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!!cancellingId}
              onClick={() => setCancelTarget(null)}
              className="rounded-xl text-xs h-9"
            >
              Keep Appointment
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!!cancellingId}
              onClick={handleCancelAppointment}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs h-9"
            >
              {cancellingId ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> Cancelling…</>
              ) : (
                'Yes, Cancel Appointment'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
