'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Calendar as CalendarIcon, Clock, Loader2, ArrowLeft, User, ChevronRight, ChevronLeft, MapPin, Phone, Award } from 'lucide-react';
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
  
  const dateInputRef = useRef<HTMLInputElement>(null);
  
  // Date selection states
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [availableDates, setAvailableDates] = useState<{ date: string, label: string, subLabel: string, slotsCount: number | null }[]>([]);
  
  // Slot selection states
  const [slots, setSlots] = useState<{time: string, isBooked: boolean}[]>([]);
  const [fetchingSlots, setFetchingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  
  const [booking, setBooking] = useState(false);

  useEffect(() => {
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
    const dates: { date: string, label: string, subLabel: string, slotsCount: number | null }[] = [];
    const today = new Date();
    
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      
      let label = '';
      if (i === 0) label = 'Today';
      else if (i === 1) label = 'Tomorrow';
      else label = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
      
      dates.push({
        date: dateStr,
        label,
        subLabel: '',
        slotsCount: null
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
        setSlots(data.slots || []);
      } else {
        setSlots([]);
      }
    } catch (e) {
      toast.error('Failed to fetch available slots');
    } finally {
      setFetchingSlots(false);
    }
  };

  const handleBook = async () => {
    if (!selectedSlot) return toast.error('Please select a time slot');

    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (!token || !userStr) {
      toast.error('Please login as a patient to book an appointment');
      router.push('/login');
      return;
    }

    const user = JSON.parse(userStr);
    if (user.role !== 'PATIENT') {
      toast.error('Only patient accounts can book appointments. Please log in as a patient.');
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
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <Loader2 className="w-12 h-12 text-violet-600 animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="max-w-5xl mx-auto px-4 md:px-8 pt-8">
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-500 hover:text-violet-600 transition-colors mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        {doctor && (
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 mb-10 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
            <div className="shrink-0">
              {doctor.image ? (
                <img src={doctor.image} alt={doctor.name} className="w-32 h-32 md:w-40 md:h-40 rounded-2xl object-cover shadow-sm border-2 border-slate-100" />
              ) : (
                <div className="w-32 h-32 md:w-40 md:h-40 bg-teal-50 rounded-2xl flex items-center justify-center border border-teal-100">
                  <User className="w-16 h-16 text-teal-600" />
                </div>
              )}
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="inline-block px-3 py-1 bg-teal-50 text-teal-700 font-semibold text-xs rounded-full mb-3 border border-teal-100">
                {doctor.specialization || 'Specialist'}
              </div>
              <h1 className="text-2xl md:text-4xl font-bold text-slate-900 mb-2">{doctor.name}</h1>
              
              <div className="flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-6 mt-4 text-sm text-slate-600">
                {doctor.hospitalName && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>{doctor.hospitalName}</span>
                  </div>
                )}
                {doctor.experienceYears && (
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-slate-400" />
                    <span>{doctor.experienceYears} Years Experience</span>
                  </div>
                )}
                {doctor.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span>{doctor.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Book an Appointment</h1>
          <p className="text-slate-500">Select a date and time slot for your consultation</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Column: Date & Slot Selection */}
          <div className="space-y-6">
            
            {/* Custom Horizontal Date Selector */}
            <Card className="border-none shadow-md shadow-slate-200/50 overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                  <Label className="text-base font-semibold text-slate-800 flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-violet-600" /> Select Date
                  </Label>
                  <Popover>
                    <PopoverTrigger className="flex items-center gap-2 text-sm font-medium text-violet-600 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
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
                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="flex overflow-x-auto no-scrollbar bg-white py-4 px-2 snap-x">
                  {availableDates.map((dObj) => {
                    const isSelected = date === dObj.date;
                    const slotsText = dObj.slotsCount === null ? 'Loading...' : `${dObj.slotsCount} Slots Available`;
                    const hasSlots = dObj.slotsCount !== 0;
                    
                    return (
                      <button
                        key={dObj.date}
                        onClick={() => setDate(dObj.date)}
                        className={`flex-shrink-0 flex flex-col items-center justify-center min-w-[120px] pb-2 pt-1 px-4 border-b-4 transition-all snap-start ${
                          isSelected 
                            ? 'border-cyan-500' 
                            : 'border-transparent hover:bg-slate-50'
                        }`}
                      >
                        <span className={`text-base font-bold ${isSelected ? 'text-slate-800' : 'text-slate-600'}`}>
                          {dObj.label}
                        </span>
                        <span className={`text-xs font-semibold mt-1 ${
                          dObj.slotsCount === null ? 'text-slate-400' : hasSlots ? 'text-emerald-500' : 'text-red-400'
                        }`}>
                          {slotsText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-md shadow-slate-200/50">
              <CardContent className="p-6">
                <Label className="text-base font-semibold text-slate-800 mb-4 block flex items-center gap-2">
                  <Clock className="w-5 h-5 text-violet-600" /> Available Slots
                </Label>
                
                {fetchingSlots ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 text-violet-600 animate-spin mb-4" />
                    <p className="text-slate-500">Checking availability...</p>
                  </div>
                ) : slots.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {slots.map(slot => (
                      <button
                        key={slot.time}
                        disabled={slot.isBooked}
                        onClick={() => setSelectedSlot(slot.time)}
                        className={`py-3 px-2 rounded-xl border text-sm font-semibold transition-all ${
                          slot.isBooked
                            ? 'bg-red-50 text-red-400 border-red-100 cursor-not-allowed opacity-70'
                            : selectedSlot === slot.time 
                              ? 'bg-teal-600 text-white border-teal-600 shadow-md shadow-teal-200' 
                              : 'bg-white text-slate-700 border-slate-200 hover:border-teal-300 hover:bg-teal-50 cursor-pointer'
                        }`}
                      >
                        {formatTime12h(slot.time)}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-100">
                    <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600 font-medium">No slots available on this date.</p>
                    <p className="text-slate-400 text-sm mt-1">Please try selecting a different date.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Appointment Summary */}
          <div className="space-y-6">
            <Card className="border-none shadow-md shadow-slate-200/50">
              <CardContent className="p-6 space-y-6">
                <div>
                  <Label className="text-base font-semibold text-slate-800 mb-4 block flex items-center gap-2">
                    <User className="w-5 h-5 text-violet-600" /> Appointment Summary
                  </Label>
                  <p className="text-sm text-slate-500 mb-4">Please review your selected date and time before confirming.</p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="flex justify-between items-center mb-6 mt-4">
                    <span className="text-slate-500">Selected Date</span>
                    <span className="font-semibold text-slate-800">{new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                  </div>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-slate-500">Selected Time</span>
                    <span className="font-semibold text-slate-800">{selectedSlot ? formatTime12h(selectedSlot) : 'Not selected'}</span>
                  </div>
                  
                  <Button 
                    onClick={handleBook} 
                    disabled={booking || !selectedSlot}
                    className="w-full py-6 text-lg rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-200 transition-all"
                  >
                    {booking ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    {booking ? 'Confirming...' : 'Confirm Appointment'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
