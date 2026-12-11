'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { CalendarClock, Loader2, Save, CheckCircle2, Clock, CalendarDays } from 'lucide-react';

const DAYS_OF_WEEK = [
  { id: 1, label: 'Mon', full: 'Monday' },
  { id: 2, label: 'Tue', full: 'Tuesday' },
  { id: 3, label: 'Wed', full: 'Wednesday' },
  { id: 4, label: 'Thu', full: 'Thursday' },
  { id: 5, label: 'Fri', full: 'Friday' },
  { id: 6, label: 'Sat', full: 'Saturday' },
  { id: 0, label: 'Sun', full: 'Sunday' },
];

export default function DoctorSchedulePage() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState('20');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.schedule) {
          try {
            const config = JSON.parse(data.schedule);
            setDays(config.days || [1, 2, 3, 4, 5]);
            setStartTime(config.startTime || '09:00');
            setEndTime(config.endTime || '17:00');
            setSlotDuration(config.slotDuration?.toString() || '20');
          } catch {
            // default schedule
          }
        }
      }
    } catch {
      toast.error('Network error loading profile schedule');
    } finally {
      setFetching(false);
    }
  };

  const toggleDay = (dayId: number) => {
    setDays(prev => 
      prev.includes(dayId) ? prev.filter(d => d !== dayId) : [...prev, dayId]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const scheduleConfig = JSON.stringify({
        days,
        startTime,
        endTime,
        slotDuration: parseInt(slotDuration, 10)
      });

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ schedule: scheduleConfig })
      });

      if (res.ok) {
        toast.success('Consultation schedule saved successfully!');
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to save schedule');
      }
    } catch {
      toast.error('Network error saving schedule');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-in fade-in duration-500">
      
      {/* Top Header - SuperAdmin Style */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#0b1121] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <CalendarClock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
              Consultation <span className="text-emerald-600 dark:text-emerald-400">Schedule</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
              Configure your OPD clinic shift timings, working days & slot booking durations.
            </p>
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={loading}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl h-11 px-6 shadow-md hover:shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Saving...' : 'Save Schedule'}
        </Button>
      </div>

      {/* Main Settings Card */}
      <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm overflow-hidden">
        <CardHeader className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/80 p-5 sm:p-6">
          <CardTitle className="text-base sm:text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            Weekly Practice Availability
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Patients and frontdesk receptionists will only be able to book appointments during these verified hours.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Working Days Selector Pills */}
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Consulting Days
              </Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 pt-1">
                {DAYS_OF_WEEK.map(day => {
                  const isActive = days.includes(day.id);
                  return (
                    <button
                      type="button"
                      key={day.id}
                      onClick={() => toggleDay(day.id)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
                        isActive
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <span className="text-sm font-black">{day.label}</span>
                      <span className="text-[10px] font-medium opacity-80">{day.full}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shift Timings & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800/80">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" /> OPD Shift Start
                </Label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={e => setStartTime(e.target.value)}
                  className="h-11 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" /> OPD Shift End
                </Label>
                <Input
                  type="time"
                  value={endTime}
                  onChange={e => setEndTime(e.target.value)}
                  className="h-11 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-800 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Slot Duration (Minutes)
                </Label>
                <select
                  value={slotDuration}
                  onChange={e => setSlotDuration(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="15">15 Minutes (Fast Walk-in)</option>
                  <option value="20">20 Minutes (Standard Care)</option>
                  <option value="30">30 Minutes (Detailed Specialist)</option>
                  <option value="45">45 Minutes (Initial Assessment)</option>
                </select>
              </div>
            </div>

            {/* Shift Summary Box */}
            <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/60 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                You will be available for approximately <strong>{days.length} days/week</strong> from{' '}
                <strong>{startTime}</strong> to <strong>{endTime}</strong> in {slotDuration}-minute consultation slots.
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
