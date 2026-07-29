'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { CalendarClock, Loader2, Save } from 'lucide-react';

const DAYS_OF_WEEK = [
  { id: 1, label: 'Monday' },
  { id: 2, label: 'Tuesday' },
  { id: 3, label: 'Wednesday' },
  { id: 4, label: 'Thursday' },
  { id: 5, label: 'Friday' },
  { id: 6, label: 'Saturday' },
  { id: 0, label: 'Sunday' },
];

export default function DoctorSchedulePage() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState('30');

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
            setSlotDuration(config.slotDuration?.toString() || '30');
          } catch (e) {
            console.warn('Schedule is not in JSON format, using default values');
          }
        }
      }
    } catch (e) {
      toast.error('Network error loading profile');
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
        toast.success('Schedule saved successfully!');
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to save schedule');
      }
    } catch (e) {
      toast.error('Network error saving schedule');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex h-full items-center justify-center py-32">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 text-teal-600 animate-spin" />
          <p className="text-slate-500 font-medium">Loading schedule...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-teal-100 p-2.5 rounded-xl">
          <CalendarClock className="w-6 h-6 text-teal-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Availability Schedule</h1>
          <p className="text-slate-500">Configure your working hours and appointment slots</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Schedule Settings</CardTitle>
          <CardDescription>
            These settings will automatically generate appointment slots for patients to book on your profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-8">
            
            {/* Working Days */}
            <div className="space-y-4">
              <Label className="text-base">Working Days</Label>
              <div className="flex flex-wrap gap-4">
                {DAYS_OF_WEEK.map(day => (
                  <div key={day.id} className="flex items-center space-x-2">
                    <input 
                      type="checkbox"
                      id={`day-${day.id}`} 
                      checked={days.includes(day.id)}
                      onChange={() => toggleDay(day.id)}
                      className="w-4 h-4 text-teal-600 bg-white border-slate-300 rounded focus:ring-teal-600"
                    />
                    <label 
                      htmlFor={`day-${day.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {day.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Shift Timings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Shift Start Time</Label>
                <Input 
                  type="time" 
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Shift End Time</Label>
                <Input 
                  type="time" 
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Slot Duration */}
            <div className="space-y-2">
              <Label>Slot Duration (Minutes)</Label>
              <Select value={slotDuration} onValueChange={(val) => setSlotDuration(val || '30')}>
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 Minutes</SelectItem>
                  <SelectItem value="20">20 Minutes</SelectItem>
                  <SelectItem value="30">30 Minutes</SelectItem>
                  <SelectItem value="45">45 Minutes</SelectItem>
                  <SelectItem value="60">1 Hour</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-teal-600 hover:bg-teal-700">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Schedule Settings
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
