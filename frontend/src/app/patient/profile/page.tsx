'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { 
  Phone, Calendar, User, Droplets, Mail, MapPin, Shield, CheckCircle2, ChevronRight, Camera, LogOut, Loader2, ArrowLeft, Edit3, HeartPulse, KeyRound, Copy, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PatientProfileView() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [age, setAge] = useState<number | null>(null);
  const [loginPin, setLoginPin] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [resettingPin, setResettingPin] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const [res, ptRes] = await Promise.all([
        fetch('/api/auth/profile', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('/api/patient/profile', {
          headers: { Authorization: `Bearer ${token}` }
        }),
      ]);
      if (ptRes.ok) {
        const ptData = await ptRes.json();
        setLoginPin(ptData?.user?.loginPin ?? null);
      }
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        
        if (data.dob) {
          const birthDate = new Date(data.dob);
          if (!isNaN(birthDate.getTime())) {
            const today = new Date();
            let calculatedAge = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
              calculatedAge--;
            }
            setAge(calculatedAge >= 0 ? calculatedAge : 0);
          }
        }
      } else {
        toast.error('Failed to load profile');
      }
    } catch (e) {
      toast.error('Network error loading profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const handleResetPin = async (autoGenerate = false) => {
    const cleanPin = newPin.replace(/\D/g, '').slice(0, 4);
    if (!autoGenerate && !/^\d{4}$/.test(cleanPin)) {
      toast.error('Please enter a valid 4-digit PIN');
      return;
    }

    setResettingPin(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/patient/pin', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(autoGenerate ? {} : { newPin: cleanPin }),
      });

      if (res.ok) {
        const data = await res.json();
        setLoginPin(data.loginPin);
        setNewPin('');
        setResetOpen(false);
        toast.success(`Login PIN updated to ${data.loginPin}`);
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to update PIN');
      }
    } catch {
      toast.error('Network error updating PIN');
    } finally {
      setResettingPin(false);
    }
  };

  const getInitials = () => {
    if (!profile?.name) return 'PT';
    return profile.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase();
  };

  const getFormattedAddress = () => {
    if (!profile) return 'Not Provided';
    const parts = [
      profile.addressLine1,
      profile.addressLine2,
      profile.city,
      profile.district,
      profile.state,
      profile.country
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Not Provided';
  };
  
  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'Not Provided';
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading health profile...</p>
      </div>
    );
  }

  return (
    <div className="pb-12 animate-in fade-in duration-500 max-w-2xl mx-auto">
      
      {/* Top Arogya Sangam Emerald Header Section */}
      <div className="relative bg-gradient-to-br from-[#064e3b] via-[#043d2e] to-emerald-950 rounded-b-[36px] pt-8 pb-20 px-6 overflow-hidden shadow-xl border border-emerald-800/40 -mx-4 md:mx-0 md:rounded-3xl">
        {/* Subtle background glow/watermark */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal-500/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>
        
        {/* Top bar inside header */}
        <div className="relative z-10 flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <HeartPulse className="w-4 h-4" />
            </div>
            <span className="text-xs uppercase tracking-widest font-bold text-emerald-200">Patient Profile</span>
          </div>

          <button 
            onClick={() => router.push('/patient/profile/edit')}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border border-white/20 shadow-sm active:scale-95"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Profile
          </button>
        </div>

        {/* Profile Avatar & Info */}
        <div className="relative z-10 flex flex-col items-center mt-2">
          <div className="relative">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-emerald-400/40 shadow-2xl overflow-hidden bg-slate-900 ring-4 ring-emerald-950/60">
              {profile?.profileImage ? (
                <img src={profile.profileImage} alt={profile?.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-emerald-600 to-teal-800 flex items-center justify-center text-white text-3xl font-extrabold">
                  {getInitials()}
                </div>
              )}
            </div>
            {/* Camera icon badge */}
            <button 
              onClick={() => router.push('/patient/profile/edit')}
              aria-label="Change photo"
              className="absolute -bottom-1 -right-1 w-10 h-10 bg-emerald-500 text-slate-950 hover:bg-emerald-400 rounded-full flex items-center justify-center shadow-lg border-2 border-[#064e3b] transition-transform hover:scale-105 active:scale-95"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white mt-4 mb-1.5 tracking-tight drop-shadow-sm capitalize">
            {profile?.name || 'Patient'}
          </h2>
          
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full backdrop-blur-sm">
              Verified Patient
            </span>
            {profile?.abhaNumber && (
              <span className="bg-white/15 border border-white/20 text-white text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                ABHA Linked
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Floating Quick Stats Card */}
      <div className="relative z-20 px-4 -mt-10 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#0b1121] rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-2 sm:gap-0 items-center text-center sm:divide-x divide-slate-100 dark:divide-slate-800 transition-colors">
          
          <div className="flex flex-col items-center px-1 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mb-1.5 border border-emerald-100/60 dark:border-emerald-900/50">
              <Phone className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Phone</span>
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white tracking-tight truncate max-w-full">
              {profile?.phone || 'N/A'}
            </span>
          </div>

          <div className="flex flex-col items-center px-1 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mb-1.5 border border-emerald-100/60 dark:border-emerald-900/50">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Age</span>
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white tracking-tight">
              {age !== null ? `${age} yrs` : 'N/A'}
            </span>
          </div>

          <div className="flex flex-col items-center px-1 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-1.5 border border-blue-100/60 dark:border-blue-900/50">
              <User className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Gender</span>
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white tracking-tight capitalize">
              {profile?.gender?.toLowerCase() || 'N/A'}
            </span>
          </div>

          <div className="flex flex-col items-center px-1 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center mb-1.5 border border-rose-100/60 dark:border-rose-900/50">
              <Droplets className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Blood</span>
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white tracking-tight">
              {profile?.bloodGroup ? profile.bloodGroup.replace('_POSITIVE', '+').replace('_NEGATIVE', '-') : 'N/A'}
            </span>
          </div>

        </div>
      </div>

      {/* Main Content Area */}
      <div className="mt-6 px-4 max-w-lg mx-auto space-y-4">

        {/* Login PIN & Security Card (Patient Only) */}
        <div className="bg-white dark:bg-[#0b1121] rounded-2xl sm:rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Your 4-Digit Login PIN
                </div>
                {loginPin ? (
                  <div className="text-xl font-black font-mono tracking-[0.25em] text-slate-900 dark:text-white mt-0.5">
                    {loginPin}
                  </div>
                ) : (
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                    Not set yet — reset below to create one
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {loginPin ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard?.writeText(loginPin);
                    toast.success('Your login PIN is copied!');
                  }}
                  className="h-8 rounded-xl border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  <Copy className="w-3.5 h-3.5 mr-1" /> Copy
                </Button>
              ) : null}
              <Button
                type="button"
                size="sm"
                onClick={() => setResetOpen((prev) => !prev)}
                className="h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1" /> {resetOpen ? 'Close' : 'Reset PIN'}
              </Button>
            </div>
          </div>

          {resetOpen && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Only you can change your login PIN. Enter a new 4-digit PIN or generate one automatically.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Enter 4-digit PIN (e.g. 4829)"
                  className="flex-1 h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-sm font-mono tracking-widest text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={resettingPin || newPin.length !== 4}
                    onClick={() => handleResetPin(false)}
                    className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    {resettingPin ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
                    Save PIN
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={resettingPin}
                    onClick={() => handleResetPin(true)}
                    className="h-9 rounded-xl border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
                  >
                    Auto-Generate
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* My Information List */}
        <div className="bg-white dark:bg-[#0b1121] rounded-2xl sm:rounded-3xl py-4 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
          <div className="flex items-center justify-between px-5 mb-2 pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
              <div className="w-7 h-7 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900/40 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              General Health Details
            </div>
            <button 
              onClick={() => router.push('/patient/profile/edit')}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              Edit
            </button>
          </div>

          <div className="flex flex-col">
            
            {/* Email */}
            <div 
              className="flex items-center justify-between group cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50 px-5 py-3 transition-colors" 
              onClick={() => router.push('/patient/profile/edit')}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center border border-slate-200 dark:border-slate-800 shrink-0">
                  <Mail className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Email Address</span>
                  <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200 break-all">{profile?.email || 'Not Provided'}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 transition-colors" />
            </div>

            <div className="h-px bg-slate-100 dark:bg-slate-800/80 mx-5"></div>

            {/* Address */}
            <div 
              className="flex items-center justify-between group cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50 px-5 py-3 transition-colors" 
              onClick={() => router.push('/patient/profile/edit')}
            >
              <div className="flex items-center gap-3 pr-4 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center border border-slate-200 dark:border-slate-800 shrink-0">
                  <MapPin className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Residential Address</span>
                  <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200 leading-tight line-clamp-2">{getFormattedAddress()}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 transition-colors shrink-0" />
            </div>

            <div className="h-px bg-slate-100 dark:bg-slate-800/80 mx-5"></div>

            {/* DOB */}
            <div 
              className="flex items-center justify-between group cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50 px-5 py-3 transition-colors" 
              onClick={() => router.push('/patient/profile/edit')}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center border border-slate-200 dark:border-slate-800 shrink-0">
                  <Calendar className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Date of Birth</span>
                  <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200">{formatDate(profile?.dob)}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 transition-colors" />
            </div>

            <div className="h-px bg-slate-100 dark:bg-slate-800/80 mx-5"></div>

            {/* Insurance Provider */}
            <div className="flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-900/50 px-5 py-3 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center border border-slate-200 dark:border-slate-800 shrink-0">
                  <Shield className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Insurance Provider</span>
                  <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200">PM-JAY / State Scheme</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full">
                  Active
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Link ABHA Account Card */}
        <div 
          className="bg-emerald-50/70 dark:bg-emerald-950/30 rounded-2xl sm:rounded-3xl p-5 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-between shadow-sm cursor-pointer hover:bg-emerald-100/50 dark:hover:bg-emerald-950/50 transition-all active:scale-[0.99]" 
          onClick={() => router.push('/patient/external-records')}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-950/20 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-emerald-900 dark:text-emerald-300 mb-0.5">ABDM Digital Health Record</div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                Connect and sync medical records from hospitals and labs across India securely with your ABHA ID.
              </div>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm shrink-0 ml-2 border border-emerald-100 dark:border-emerald-900">
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>

        {/* Logout Button (Mobile Only) */}
        <div className="md:hidden pt-2 flex justify-center">
          <Button 
            type="button"
            variant="ghost" 
            onClick={handleLogout}
            className="w-full rounded-2xl flex items-center justify-center gap-2 h-12 text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 bg-white dark:bg-[#0b1121] border border-red-200/60 dark:border-red-900/40 shadow-sm"
          >
            <LogOut className="h-4 w-4" />
            Logout from Patient Portal
          </Button>
        </div>

      </div>
    </div>
  );
}
