'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, Clock, CheckCircle2, Copy, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRoleParam = searchParams.get('role')?.toUpperCase();
  const redirectParam = searchParams.get('redirect');
  const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//') ? redirectParam : '';
  const loginHref = safeRedirect ? `/login?redirect=${encodeURIComponent(safeRedirect)}` : '/login';

  const [mainCategory, setMainCategory] = useState<'ADMIN' | 'PATIENT'>(
    initialRoleParam === 'PATIENT' ? 'PATIENT' : 'ADMIN'
  );
  const [role, setRole] = useState(initialRoleParam === 'PATIENT' ? 'PATIENT' : 'HOSPITAL');

  useEffect(() => {
    if (initialRoleParam === 'PATIENT') {
      setMainCategory('PATIENT');
      setRole('PATIENT');
    }
  }, [initialRoleParam]);
  const [loading, setLoading] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [generatedPatientPin, setGeneratedPatientPin] = useState<{ pin: string; phone: string; name: string } | null>(null);
  const [hospitals, setHospitals] = useState<{id: string, name: string}[]>([]);

  // Form states
  const [hospitalData, setHospitalData] = useState({
    hospitalName: '', email: '', hospitalPhone: '', password: '', confirmPassword: '', adminName: '', adminPhone: '',
  });

  const [patientData, setPatientData] = useState({
    name: '', phone: '',
  });

  const [pharmacyData, setPharmacyData] = useState({
    name: '', phone: '', address: '', licenseNumber: '', ownerName: ''
  });

  const [laboratoryData, setLaboratoryData] = useState({
    name: '', phone: '', address: '', licenseNumber: '', ownerName: ''
  });

  const [radiologyData, setRadiologyData] = useState({
    name: '', phone: '', address: '', licenseNumber: '', ownerName: ''
  });

  useEffect(() => {
    if (role !== 'HOSPITAL') {
      fetch('/api/auth/hospitals')
        .then(res => res.json())
        .then(data => setHospitals(data))
        .catch(() => toast.error('Failed to load hospitals'));
    }
  }, [role]);

  const handleHospitalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHospitalData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePatientChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setPatientData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePharmacyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setPharmacyData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleLaboratoryChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setLaboratoryData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRadiologyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setRadiologyData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let endpoint = '';
      let payload = {};

      if (role === 'HOSPITAL') {
        if (hospitalData.password !== hospitalData.confirmPassword) {
          toast.error("Passwords do not match");
          setLoading(false);
          return;
        }
        const { confirmPassword, ...rest } = hospitalData;
        endpoint = '/auth/register';
        payload = rest;
      } else if (role === 'PATIENT') {
        endpoint = '/auth/register/patient';
        payload = patientData;
      } else if (role === 'PHARMACY') {
        endpoint = '/auth/register/pharmacy';
        payload = pharmacyData;
      } else if (role === 'LABORATORY') {
        endpoint = '/auth/register/laboratory';
        payload = laboratoryData;
      } else if (role === 'RADIOLOGY') {
        endpoint = '/auth/register/radiology';
        payload = radiologyData;
      }

      const response = await fetch(`/api${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let data;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(text || 'Server returned non-JSON response');
      }

      if (response.ok) {
        if (role === 'PATIENT' && data.pin) {
          setGeneratedPatientPin({
            pin: data.pin,
            phone: data.phone || patientData.phone,
            name: data.name || patientData.name,
          });
          toast.success('Account created! Please save your 4-digit login PIN.');
        } else {
          toast.success(data.message || 'Registration submitted! Awaiting Super Admin approval.');
        }
        setSubmittedSuccess(true);
      } else {
        const errMsg = data?.message || 'Registration failed';
        const alreadyExists =
          response.status === 409 ||
          /already\s+(exists|registered)/i.test(errMsg);
        toast.error(errMsg);
        if (role === 'PATIENT' && alreadyExists) {
          const params = new URLSearchParams();
          if (safeRedirect) params.set('redirect', safeRedirect);
          if (patientData.phone.trim()) params.set('phone', patientData.phone.trim());
          params.set('existing', '1');
          setTimeout(() => {
            router.push(`/login?${params.toString()}`);
          }, 1200);
        }
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Network error during registration');
    } finally {
      setLoading(false);
    }
  };

  if (submittedSuccess && generatedPatientPin) {
    return (
      <div 
        className="flex items-center justify-center min-h-screen p-4 py-12 relative bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url("/signup_background.png")',
        }}
      >
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm pointer-events-none"></div>

        <div className="w-full max-w-md bg-white/95 backdrop-blur-md shadow-2xl rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 text-center relative z-10 border border-emerald-100">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-100/90 text-emerald-600 flex items-center justify-center mx-auto mb-5 sm:mb-6 shadow-xl shadow-emerald-600/20">
            <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/90 border border-emerald-200 text-emerald-800 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-4">
            <KeyRound className="w-3.5 h-3.5" />
            Your 4-Digit Login PIN
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2 tracking-tight">
            Welcome, {generatedPatientPin.name}!
          </h2>

          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-5 font-medium">
            Your patient account is ready. Use your mobile number and this generated 4-digit PIN to log in.
          </p>

          <div className="bg-emerald-50/90 rounded-2xl p-5 border border-emerald-200 mb-6 space-y-3">
            <div className="text-xs text-slate-600 flex items-center justify-between">
              <span>Mobile Number (Login ID):</span>
              <span className="font-bold text-slate-900">{generatedPatientPin.phone}</span>
            </div>
            <div className="pt-2 border-t border-emerald-200/80">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 mb-1.5">
                Generated 4-Digit PIN
              </p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-4xl font-black tracking-[0.35em] text-emerald-700 font-mono pl-3">
                  {generatedPatientPin.pin}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(generatedPatientPin.pin);
                    toast.success('4-digit PIN copied!');
                  }}
                  className="p-2 rounded-xl bg-white hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                  title="Copy PIN"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 mb-6 font-medium">
            Please save or note down this 4-digit PIN before continuing to login.
          </p>

          <Button
            onClick={() => router.push(loginHref)}
            className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  if (submittedSuccess) {
    return (
      <div 
        className="flex items-center justify-center min-h-screen p-4 py-12 relative bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url("/signup_background.png")',
        }}
      >
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm pointer-events-none"></div>

        <div className="w-full max-w-md bg-white/95 backdrop-blur-md shadow-2xl rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 text-center relative z-10 border border-emerald-100">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-100/90 text-emerald-600 flex items-center justify-center mx-auto mb-5 sm:mb-6 shadow-xl shadow-emerald-600/20">
            <Clock className="w-8 h-8 sm:w-10 sm:h-10 animate-pulse" />
          </div>
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 border border-amber-200 text-amber-800 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-4">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
            Waiting for Super Admin Approval
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2 tracking-tight">
            Registration Submitted!
          </h2>
          
          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6 font-medium">
            Your application for <span className="font-bold text-slate-900">{role}</span> has been sent to our Super Admin for verification. Once approved, you will be able to log in.
          </p>

          <div className="bg-slate-50/80 rounded-2xl p-4 text-left border border-slate-200/80 mb-6 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
              <span>Status:</span>
              <span className="font-bold text-amber-600 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span> Under Review
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
              <span>Category / Role:</span>
              <span className="font-bold text-slate-900">{role}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
              <span>Approval Authority:</span>
              <span className="font-bold text-emerald-700">Arogya Sangam Super Admin</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mb-6 font-medium">
            You will not be able to log in until your account is approved. Please allow up to a few minutes for verification.
          </p>

          <Button
            onClick={() => router.push(loginHref)}
            className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="flex items-center justify-center min-h-dvh p-3 sm:p-4 py-8 sm:py-12 relative bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: 'url("/signup_background.png")',
      }}
    >
      {/* Background Overlay for better readability */}
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm pointer-events-none"></div>

      <div className="w-full max-w-3xl bg-white/95 backdrop-blur-md shadow-2xl rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden relative z-10">
        <div className="bg-slate-900/5 p-5 sm:p-8 text-center border-b border-white/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-violet-500"></div>
          
          <Link href="/" className="inline-flex sm:absolute sm:top-6 sm:left-6 text-slate-500 hover:text-slate-800 transition-colors items-center gap-1.5 text-sm font-semibold bg-white/70 hover:bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm z-20 mb-3 sm:mb-0">
            <ArrowLeft className="h-4 w-4" />
            <span>Home</span>
          </Link>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1.5 sm:mb-2">Create an Account</h1>
          <p className="text-slate-500 font-medium text-sm sm:text-base">Join our next-generation healthcare platform.</p>
        </div>

        <div className="p-4 sm:p-8 pb-0 space-y-4">
          <div className="flex space-x-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
            <button
              onClick={() => {
                setMainCategory('ADMIN');
                if (role === 'PATIENT') setRole('HOSPITAL');
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mainCategory === 'ADMIN' ? 'bg-white shadow-md text-primary translate-y-0 scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 scale-95'}`}
            >
              Admin
            </button>
            <button
              onClick={() => {
                setMainCategory('PATIENT');
                setRole('PATIENT');
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${mainCategory === 'PATIENT' ? 'bg-white shadow-md text-primary translate-y-0 scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 scale-95'}`}
            >
              Patient
            </button>
          </div>

          {mainCategory === 'ADMIN' && (
            <div className="grid grid-cols-2 sm:flex gap-1.5 sm:space-x-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
              <button
                onClick={() => setRole('HOSPITAL')}
                className={`sm:flex-1 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${role === 'HOSPITAL' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
              >
                Hospital Admin
              </button>
              <button
                onClick={() => setRole('PHARMACY')}
                className={`sm:flex-1 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${role === 'PHARMACY' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
              >
                Pharmacy
              </button>
              <button
                onClick={() => setRole('LABORATORY')}
                className={`sm:flex-1 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${role === 'LABORATORY' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
              >
                Laboratory
              </button>
              <button
                onClick={() => setRole('RADIOLOGY')}
                className={`sm:flex-1 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${role === 'RADIOLOGY' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
              >
                Radiology
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {role === 'HOSPITAL' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">1</span>
                Hospital Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Hospital/Clinic Name</label>
                  <input type="text" name="hospitalName" required value={hospitalData.hospitalName} onChange={handleHospitalChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="e.g. City Care Clinic" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Email Address</label>
                  <input type="email" name="email" required value={hospitalData.email} onChange={handleHospitalChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="contact@clinic.com" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Hospital Phone (Login ID)</label>
                  <input type="tel" name="hospitalPhone" required value={hospitalData.hospitalPhone} onChange={handleHospitalChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="Enter contact number" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Password</label>
                  <input type="password" name="password" required value={hospitalData.password} onChange={handleHospitalChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="Enter password" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Confirm Password</label>
                  <input type="password" name="confirmPassword" required value={hospitalData.confirmPassword} onChange={handleHospitalChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="Confirm password" />
                </div>
              </div>
            </div>
          )}

          {role === 'PATIENT' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">1</span>
                Patient Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Full Name</label>
                  <input type="text" name="name" required value={patientData.name} onChange={handlePatientChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="Enter your full name" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Mobile Number (Login ID)</label>
                  <input type="tel" name="phone" required value={patientData.phone} onChange={handlePatientChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="9876543210" />
                </div>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                A unique 4-digit login PIN will be generated for your account automatically after signup.
              </p>
            </div>
          )}

          {role === 'PHARMACY' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">1</span>
                Pharmacy Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Pharmacy Name</label>
                  <input type="text" name="name" required value={pharmacyData.name} onChange={handlePharmacyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="e.g. City Meds" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Phone Number (Login ID)</label>
                  <input type="tel" name="phone" required value={pharmacyData.phone} onChange={handlePharmacyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="9876543210" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">License Number</label>
                  <input type="text" name="licenseNumber" required value={pharmacyData.licenseNumber} onChange={handlePharmacyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="e.g. PH-123456" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Owner Name</label>
                  <input type="text" name="ownerName" required value={pharmacyData.ownerName} onChange={handlePharmacyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="John Doe" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Complete Address</label>
                  <input type="text" name="address" required value={pharmacyData.address} onChange={handlePharmacyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="123 Pharma Street" />
                </div>
              </div>
            </div>
          )}

          {role === 'LABORATORY' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">1</span>
                Laboratory Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Laboratory Name</label>
                  <input type="text" name="name" required value={laboratoryData.name} onChange={handleLaboratoryChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="e.g. Apex Diagnostics" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Phone Number (Login ID)</label>
                  <input type="tel" name="phone" required value={laboratoryData.phone} onChange={handleLaboratoryChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="9876543210" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">License Number</label>
                  <input type="text" name="licenseNumber" required value={laboratoryData.licenseNumber} onChange={handleLaboratoryChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="e.g. LAB-123456" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Owner Name</label>
                  <input type="text" name="ownerName" required value={laboratoryData.ownerName} onChange={handleLaboratoryChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="Jane Doe" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Complete Address</label>
                  <input type="text" name="address" required value={laboratoryData.address} onChange={handleLaboratoryChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="456 Diag Avenue" />
                </div>
              </div>
            </div>
          )}

          {role === 'RADIOLOGY' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">1</span>
                Radiology Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Radiology Center Name</label>
                  <input type="text" name="name" required value={radiologyData.name} onChange={handleRadiologyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="e.g. Apex Imaging" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Phone Number (Login ID)</label>
                  <input type="tel" name="phone" required value={radiologyData.phone} onChange={handleRadiologyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="9876543210" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">License Number</label>
                  <input type="text" name="licenseNumber" required value={radiologyData.licenseNumber} onChange={handleRadiologyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="e.g. RAD-123456" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Owner Name</label>
                  <input type="text" name="ownerName" required value={radiologyData.ownerName} onChange={handleRadiologyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="Jane Doe" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Complete Address</label>
                  <input type="text" name="address" required value={radiologyData.address} onChange={handleRadiologyChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="456 Imaging Avenue" />
                </div>
              </div>
            </div>
          )}

          <div className="pt-6 border-t border-slate-100">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary text-white rounded-xl font-bold shadow-lg shadow-indigo-500/20 hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 active:scale-[0.98] transition-all disabled:opacity-70"
            >
              {loading ? 'Processing...' : `Register as ${role === 'HOSPITAL' ? 'Hospital Admin' : role === 'PHARMACY' ? 'Pharmacy' : role === 'LABORATORY' ? 'Laboratory' : role === 'RADIOLOGY' ? 'Radiology' : 'Patient'}`}
            </button>
            <div className="mt-6 text-center">
              <p className="text-slate-500 text-sm font-medium">
                Already registered?{' '}
                <Link href={loginHref} className="text-primary hover:text-indigo-700 transition-colors">
                  Log in here
                </Link>
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50" />}>
      <RegisterContent />
    </Suspense>
  );
}
