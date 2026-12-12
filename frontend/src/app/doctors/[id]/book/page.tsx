'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Calendar as CalendarIcon, Clock, Loader2, ArrowLeft, User, ChevronRight, ChevronLeft, MapPin, Phone, Award, Shield, CheckCircle2, CalendarDays } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { toast } from 'sonner';

// Helper to format 24h time to 12h AM/PM
const formatTime12h = (time24: string) => {
  const [hoursStr, minutes] = time24.split(':');
  let hours = parseInt(hoursStr, 10);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
};

export default function BookAppointmentPage() {
  const params = useParams();
  const router = useRouter();
  const doctorId = params.id as string;
  
  const [loading, setLoading] = useState(true);
  const [doctor, setDoctor] = useState<any>(null);
  
  // Date selection states
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [availableDates, setAvailableDates] = useState<{ date: string, label: string, subLabel: string, slotsCount: number | null, rawDate: Date }[]>([]);
  
  // Slot selection states
  const [slots, setSlots] = useState<{time: string, isBooked: boolean}[]>([]);
  const [fetchingSlots, setFetchingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const pendingSlotRef = useRef<string | null>(null);
  
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('pendingBooking');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.doctorId === doctorId) {
          if (parsed.date) setDate(parsed.date);
          if (parsed.timeSlot) pendingSlotRef.current = parsed.timeSlot;
        }
      }
    } catch {
      // Ignore invalid pendingBooking JSON
    }
    fetchDoctor();
    generateDates();
  }, [doctorId]);

  const fetchDoctor = async () => {
    try {
      const res = await fetch(`/api/search/doctor/${doctorId}`);
      if (res.ok) {
        setDoctor(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Generate the next 14 days and fetch their slot counts
  const generateDates = async () => {
    const dates: { date: string, label: string, subLabel: string, slotsCount: number | null, rawDate: Date }[] = [];
    const today = new Date();
    
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      
      let label = '';
      if (i === 0) label = 'Today';
      else if (i === 1) label = 'Tomorrow';
      else label = d.toLocaleDateString('en-US', { weekday: 'short' });
      
      dates.push({
        date: dateStr,
        label,
        subLabel: '',
        slotsCount: null,
        rawDate: d
      });
    }
    
    setAvailableDates(dates);

    // Fetch slot counts for all dates concurrently
    const updatedDates = [...dates];
    await Promise.all(updatedDates.map(async (dObj, index) => {
      try {
        const res = await fetch(`/api/search/doctor/${doctorId}/slots?date=${dObj.date}`);
        if (res.ok) {
          const data = await res.json();
          updatedDates[index].slotsCount = data.availableCount ?? (data.slots || []).length;
        } else {
          updatedDates[index].slotsCount = 0;
        }
      } catch (e) {
        updatedDates[index].slotsCount = 0;
      }
    }));
    
    setAvailableDates([...updatedDates]);
  };

  useEffect(() => {
    if (date) {
      fetchSlotsForSelectedDate(date);
    }
  }, [date]);

  const fetchSlotsForSelectedDate = async (selectedDate: string) => {
    try {
      setFetchingSlots(true);
      setSelectedSlot(null);
      const res = await fetch(`/api/search/doctor/${doctorId}/slots?date=${selectedDate}`);
      if (res.ok) {
        const data = await res.json();
        const loadedSlots = data.slots || [];
        setSlots(loadedSlots);
        if (pendingSlotRef.current) {
          const match = loadedSlots.find(
            (s: { time: string; isBooked: boolean }) => s.time === pendingSlotRef.current && !s.isBooked
          );
          if (match) {
            setSelectedSlot(match.time);
          }
          pendingSlotRef.current = null;
        }
      } else {
        setSlots([]);
      }
    } catch (e) {
      toast.error('Failed to fetch available slots');
    } finally {
      setFetchingSlots(false);
    }
  };

  const redirectToPatientSignup = (message: string) => {
    try {
      localStorage.setItem(
        'pendingBooking',
        JSON.stringify({ doctorId, date, timeSlot: selectedSlot })
      );
    } catch {
      // Ignore storage errors
    }
    toast.info(message);
    router.push(`/register?role=PATIENT&redirect=${encodeURIComponent(`/doctors/${doctorId}/book`)}`);
  };

  const handleBook = async () => {
    if (!selectedSlot) return toast.error('Please select a time slot');

    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
      redirectToPatientSignup('Please sign up as a patient to book your appointment.');
      return;
    }

    let user: any = null;
    try {
      user = JSON.parse(userStr);
    } catch {
      redirectToPatientSignup('Please sign up as a patient to book your appointment.');
      return;
    }

    if (user?.role !== 'PATIENT') {
      redirectToPatientSignup('Only patient accounts can book appointments. Redirecting to patient signup...');
      return;
    }

    try {
      setBooking(true);
      const res = await fetch('/api/patient/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot: selectedSlot,
          reason: 'General Consultation' // Default reason since the input was removed
        })
      });

      if (res.ok) {
        localStorage.removeItem('pendingBooking');
        toast.success('Appointment booked successfully!');
        router.push('/patient'); // Redirect to patient dashboard
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to book appointment');
      }
    } catch (e) {
      toast.error('Network error. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
      <Loader2 className="w-12 h-12 text-teal-600 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-24 md:pb-12 text-slate-900 dark:text-slate-100">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-white dark:bg-slate-950 px-4 py-4 sticky top-0 z-10 flex items-center gap-4 border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <button 
          onClick={() => router.back()} 
          className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-800 dark:text-slate-200" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">Book Appointment</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Schedule your consultation</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-8 pt-6 md:pt-12">
        {/* Desktop Back Button */}
        <button 
          onClick={() => router.back()}
          className="hidden md:flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors mb-8 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        {/* Desktop Title */}
        <div className="hidden md:block text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">Book an Appointment</h1>
          <p className="text-slate-500 dark:text-slate-400">Select a date and time slot for your consultation</p>
        </div>

        {/* Doctor Info Card */}
        {doctor && (
          <div className="bg-white dark:bg-slate-950 rounded-3xl p-5 md:p-8 shadow-sm border border-slate-200 dark:border-slate-800 mb-8 flex flex-col md:flex-row gap-5 md:gap-8">
            <div className="flex gap-4 md:gap-8 items-start">
              <div className="shrink-0 relative">
                {doctor.image ? (
                  <img src={doctor.image} alt={doctor.name} className="w-24 h-24 md:w-40 md:h-40 rounded-2xl object-cover shadow-sm border-2 border-slate-100 dark:border-slate-800" />
                ) : (
                  <div className="w-24 h-24 md:w-40 md:h-40 bg-teal-50 dark:bg-teal-900/30 rounded-2xl flex items-center justify-center border border-teal-100 dark:border-teal-900/50">
                    <User className="w-10 h-10 md:w-16 md:h-16 text-teal-600 dark:text-teal-400" />
                  </div>
                )}
                {/* Rating badge - simulated */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-teal-700 text-white text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-md whitespace-nowrap">
                  <span className="text-yellow-400">★</span> 4.8
                </div>
              </div>
              
              <div className="flex-1 min-w-0 pt-1">
                <div className="inline-block px-2.5 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 font-semibold text-[10px] md:text-xs rounded-md mb-2 border border-teal-100 dark:border-teal-900/50">
                  {doctor.specialization || 'Specialist'}
                </div>
                <h2 className="text-xl md:text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1 break-words">{doctor.name}</h2>
                
                <div className="flex flex-col gap-1.5 mt-2 text-xs md:text-sm text-slate-600 dark:text-slate-400">
                  {doctor.hospitalName && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{doctor.hospitalName}</span>
                    </div>
                  )}
                  {doctor.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{doctor.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Experience / Stats Cards */}
            <div className="grid grid-cols-2 gap-3 mt-4 md:mt-0 md:ml-auto md:w-64 shrink-0">
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-xl p-3 flex items-center gap-3">
                <div className="bg-emerald-100 dark:bg-emerald-900/40 p-2 rounded-lg shrink-0">
                  <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-slate-100">{doctor.experienceYears || '10+' } Years</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Experience</div>
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-xl p-3 flex items-center gap-3">
                <div className="bg-cyan-100 dark:bg-cyan-900/40 p-2 rounded-lg shrink-0">
                  <User className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-slate-100">1,200+</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">Patients Treated</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stepper Progress */}
        <div className="bg-white dark:bg-slate-950 p-3.5 sm:p-4 rounded-2xl mb-6 sm:mb-8 shadow-sm border border-slate-200 dark:border-slate-800 flex justify-between items-center relative">
          <div className="absolute top-1/2 left-8 right-8 h-0.5 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 z-0 hidden sm:block"></div>
          
          <div className="flex flex-col items-center text-center gap-1.5 sm:gap-2 z-10 bg-white dark:bg-slate-950 px-1 sm:px-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${date ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              <CalendarDays className="w-4 h-4" />
            </div>
            <span className={`text-[11px] sm:text-xs font-semibold ${date ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`}>1. Select Date</span>
          </div>
          
          <div className="flex flex-col items-center text-center gap-1.5 sm:gap-2 z-10 bg-white dark:bg-slate-950 px-1 sm:px-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${selectedSlot ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              <Clock className="w-4 h-4" />
            </div>
            <span className={`text-[11px] sm:text-xs font-semibold ${selectedSlot ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`}>2. Select Time</span>
          </div>
          
          <div className="flex flex-col items-center text-center gap-1.5 sm:gap-2 z-10 bg-white dark:bg-slate-950 px-1 sm:px-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${booking ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className={`text-[11px] sm:text-xs font-semibold ${booking ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`}>3. Confirm</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 pb-28 md:pb-0">
          
          {/* Left Column: Date & Slot Selection */}
          <div className="md:col-span-8 space-y-6">
            
            {/* Custom Horizontal Date Selector */}
            <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <Label className="text-base font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-teal-600 dark:text-teal-500" /> Select Date
                  </Label>
                  <Popover>
                    <PopoverTrigger className="flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 hover:bg-teal-100 dark:hover:bg-teal-900/50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
                      <CalendarIcon className="w-4 h-4" /> Pick Date
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <Calendar
                        mode="single"
                        selected={new Date(date)}
                        onSelect={(selectedDate) => {
                          if (selectedDate) {
                            // Adjust for timezone differences to ensure correct date string
                            const adjustedDate = new Date(selectedDate.getTime() - (selectedDate.getTimezoneOffset() * 60000));
                            setDate(adjustedDate.toISOString().split('T')[0]);
                          }
                        }}
                        disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="flex overflow-x-auto no-scrollbar py-4 px-4 snap-x gap-3">
                  {availableDates.map((dObj) => {
                    const isSelected = date === dObj.date;
                    const slotsText = dObj.slotsCount === null ? 'Loading...' : `${dObj.slotsCount} Slots`;
                    const hasSlots = dObj.slotsCount !== 0;
                    
                    return (
                      <button
                        key={dObj.date}
                        onClick={() => setDate(dObj.date)}
                        className={`flex-shrink-0 flex flex-col items-center justify-center w-24 h-24 rounded-2xl border transition-all snap-start ${
                          isSelected 
                            ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/20' 
                            : 'border-slate-200 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 bg-white dark:bg-slate-900'
                        }`}
                      >
                        <span className={`text-xs font-medium mb-1 ${isSelected ? 'text-teal-700 dark:text-teal-400' : 'text-slate-500 dark:text-slate-400'}`}>
                          {dObj.label}
                        </span>
                        <span className={`text-lg font-bold mb-1 ${isSelected ? 'text-teal-800 dark:text-teal-300' : 'text-slate-900 dark:text-slate-100'}`}>
                          {dObj.rawDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span className={`text-[10px] font-semibold ${
                          dObj.slotsCount === null ? 'text-slate-400' : hasSlots ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-400 dark:text-red-500'
                        }`}>
                          {slotsText}
                        </span>
                      </button>
                    );
                  })}
                  
                  {/* Next Arrow Button for more dates */}
                  <div className="flex items-center justify-center shrink-0">
                    <button className="w-10 h-10 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
              <CardContent className="p-4 md:p-6">
                <Label className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-4 block flex items-center gap-2">
                  <Clock className="w-5 h-5 text-teal-600 dark:text-teal-500" /> Available Slots
                </Label>
                
                {fetchingSlots ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-teal-600 animate-spin mb-4" />
                    <p className="text-slate-500 dark:text-slate-400">Checking availability...</p>
                  </div>
                ) : slots.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5 sm:gap-3">
                    {slots.map(slot => {
                      const [timeStr, ampmStr] = formatTime12h(slot.time).split(' ');
                      const isSelected = selectedSlot === slot.time;
                      
                      return (
                        <button
                          key={slot.time}
                          disabled={slot.isBooked}
                          onClick={() => setSelectedSlot(slot.time)}
                          className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center transition-all ${
                            slot.isBooked
                              ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60 line-through'
                              : isSelected 
                                ? 'bg-teal-700 text-white border-teal-700 shadow-md shadow-teal-700/20' 
                                : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 cursor-pointer'
                          }`}
                        >
                          <span className="text-sm font-semibold">{timeStr}</span>
                          <span className={`text-[10px] ${isSelected ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'}`}>{ampmStr}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                    <Clock className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-600 dark:text-slate-400 font-medium">No slots available on this date.</p>
                    <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Please try selecting a different date.</p>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Mobile spacing for bottom bar */}
            <div className="h-4 md:hidden"></div>
          </div>

          {/* Right Column: Appointment Summary */}
          <div className="md:col-span-4 space-y-6">
            <Card className="border-slate-200 dark:border-slate-800 bg-teal-50/50 dark:bg-slate-900/50 shadow-sm border-t-4 border-t-teal-600">
              <CardContent className="p-5 space-y-4">
                <div>
                  <Label className="text-base font-bold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-teal-600 dark:text-teal-500" /> Appointment Summary
                  </Label>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Please review your selected date and time before confirming.</p>
                </div>

                <div className="space-y-4 bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Selected Date</span>
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200 text-right">
                      {new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <span className="text-sm text-slate-500 dark:text-slate-400">Selected Time</span>
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                      {selectedSlot ? formatTime12h(selectedSlot) : '--:-- --'}
                    </span>
                  </div>
                </div>
                
                {/* Desktop Confirm Button */}
                <div className="hidden md:block pt-4">
                  <Button 
                    onClick={handleBook} 
                    disabled={booking || !selectedSlot}
                    className="w-full py-6 text-base font-bold rounded-xl bg-teal-700 hover:bg-teal-800 text-white shadow-lg shadow-teal-700/30 transition-all"
                  >
                    {booking ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    {booking ? 'Confirming...' : 'Confirm Appointment'}
                  </Button>
                  <div className="text-center text-[11px] text-slate-500 dark:text-slate-400 mt-4 flex justify-center items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-teal-600 dark:text-teal-500" /> Your information is secure and encrypted
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>

      {/* Mobile Fixed Bottom Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-950 p-4 border-t border-slate-200 dark:border-slate-800 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        <Button 
          onClick={handleBook} 
          disabled={booking || !selectedSlot}
          className="w-full py-6 text-base font-bold rounded-xl bg-teal-700 hover:bg-teal-800 text-white shadow-lg shadow-teal-700/30 transition-all flex items-center justify-center gap-2"
        >
          {booking ? <Loader2 className="w-5 h-5 animate-spin" /> : <CalendarDays className="w-5 h-5" />}
          {booking ? 'Confirming...' : 'Confirm Appointment'}
        </Button>
        <div className="text-center text-[10px] text-slate-500 dark:text-slate-400 mt-3 flex justify-center items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-teal-600 dark:text-teal-500" /> <span className="font-medium">Your information is secure and encrypted</span>
        </div>
      </div>
    </div>
  );
}

