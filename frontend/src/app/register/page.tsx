'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState('HOSPITAL');
  const [loading, setLoading] = useState(false);
  const [hospitals, setHospitals] = useState<{id: string, name: string}[]>([]);

  // Form states
  const [hospitalData, setHospitalData] = useState({
    hospitalName: '', address: '', email: '', hospitalPhone: '', adminName: '', adminPhone: '',
  });
  
  const [doctorData, setDoctorData] = useState({
    tenantId: '', name: '', phone: '', specialization: '', qualification: '',
  });

  const [patientData, setPatientData] = useState({
    tenantId: '', name: '', phone: '', dob: '', gender: 'MALE',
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
      fetch('http://localhost:3001/auth/hospitals')
        .then(res => res.json())
        .then(data => setHospitals(data))
        .catch(() => toast.error('Failed to load hospitals'));
    }
  }, [role]);

  const handleHospitalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHospitalData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleDoctorChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setDoctorData(prev => ({ ...prev, [e.target.name]: e.target.value }));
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
        endpoint = '/auth/register';
        payload = hospitalData;
      } else if (role === 'DOCTOR') {
        endpoint = '/auth/register/doctor';
        payload = doctorData;
        if (!doctorData.tenantId) {
          toast.error("Please select a hospital");
          setLoading(false);
          return;
        }
      } else if (role === 'PATIENT') {
        endpoint = '/auth/register/patient';
        payload = patientData;
        if (!patientData.tenantId) {
          toast.error("Please select a hospital");
          setLoading(false);
          return;
        }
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

      const response = await fetch(`http://localhost:3001${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || 'Registered successfully! You can now log in.');
        router.push('/login');
      } else {
        toast.error(data.message || 'Registration failed');
      }
    } catch (error) {
      toast.error('Network error during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="flex items-center justify-center min-h-screen p-4 py-12 relative bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: 'url("/signup_background.png")',
      }}
    >
      {/* Background Overlay for better readability */}
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm pointer-events-none"></div>

      <div className="w-full max-w-3xl bg-white/95 backdrop-blur-md shadow-2xl rounded-[2rem] overflow-hidden relative z-10">
        <div className="bg-slate-900/5 p-8 text-center border-b border-white/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-violet-500"></div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Create an Account</h1>
          <p className="text-slate-500 font-medium">Join our next-generation healthcare platform.</p>
        </div>

        <div className="p-8 pb-0">
          <div className="flex space-x-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
            <button
              onClick={() => setRole('HOSPITAL')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${role === 'HOSPITAL' ? 'bg-white shadow-md text-primary translate-y-0 scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 scale-95'}`}
            >
              Hospital Admin
            </button>
            <button
              onClick={() => setRole('DOCTOR')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${role === 'DOCTOR' ? 'bg-white shadow-md text-primary translate-y-0 scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 scale-95'}`}
            >
              Doctor
            </button>
            <button
              onClick={() => setRole('PATIENT')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${role === 'PATIENT' ? 'bg-white shadow-md text-primary translate-y-0 scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 scale-95'}`}
            >
              User (Patient)
            </button>
            <button
              onClick={() => setRole('PHARMACY')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${role === 'PHARMACY' ? 'bg-white shadow-md text-primary translate-y-0 scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 scale-95'}`}
            >
              Pharmacy
            </button>
            <button
              onClick={() => setRole('LABORATORY')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${role === 'LABORATORY' ? 'bg-white shadow-md text-primary translate-y-0 scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 scale-95'}`}
            >
              Laboratory
            </button>
            <button
              onClick={() => setRole('RADIOLOGY')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${role === 'RADIOLOGY' ? 'bg-white shadow-md text-primary translate-y-0 scale-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 scale-95'}`}
            >
              Radiology
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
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
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Complete Address</label>
                  <input type="text" name="address" required value={hospitalData.address} onChange={handleHospitalChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="123 Health Ave, Medical District" />
                </div>
              </div>
            </div>
          )}

          {role === 'DOCTOR' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">1</span>
                Doctor Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Select Hospital</label>
                  <select name="tenantId" required value={doctorData.tenantId} onChange={handleDoctorChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm">
                    <option value="">-- Choose Hospital --</option>
                    {hospitals.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Full Name</label>
                  <input type="text" name="name" required value={doctorData.name} onChange={handleDoctorChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="Dr. Jane Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Phone Number (Login ID)</label>
                  <input type="tel" name="phone" required value={doctorData.phone} onChange={handleDoctorChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="9876543210" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Specialization</label>
                  <input type="text" name="specialization" required value={doctorData.specialization} onChange={handleDoctorChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="e.g. Cardiologist" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Qualification</label>
                  <input type="text" name="qualification" required value={doctorData.qualification} onChange={handleDoctorChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="e.g. MD, MBBS" />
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
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Select Hospital</label>
                  <select name="tenantId" required value={patientData.tenantId} onChange={handlePatientChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm">
                    <option value="">-- Choose Hospital --</option>
                    {hospitals.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Full Name</label>
                  <input type="text" name="name" required value={patientData.name} onChange={handlePatientChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Phone Number (Login ID)</label>
                  <input type="tel" name="phone" required value={patientData.phone} onChange={handlePatientChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" placeholder="9876543210" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Date of Birth</label>
                  <input type="date" name="dob" required value={patientData.dob} onChange={handlePatientChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Gender</label>
                  <select name="gender" required value={patientData.gender} onChange={handlePatientChange} className="w-full px-4 h-11 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-sm">
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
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
              {loading ? 'Processing...' : `Register as ${role === 'HOSPITAL' ? 'Hospital Admin' : role === 'DOCTOR' ? 'Doctor' : role === 'PHARMACY' ? 'Pharmacy' : role === 'LABORATORY' ? 'Laboratory' : role === 'RADIOLOGY' ? 'Radiology' : 'Patient'}`}
            </button>
            <div className="mt-6 text-center">
              <p className="text-slate-500 text-sm font-medium">
                Already registered?{' '}
                <Link href="/login" className="text-primary hover:text-indigo-700 transition-colors">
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
