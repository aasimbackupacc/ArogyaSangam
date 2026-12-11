"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import EntityCard from '@/components/EntityCard';
import { Building2, MapPin, Phone, Mail, Stethoscope, Loader2 } from 'lucide-react';

export default function HospitalProfilePage() {
  const { id } = useParams();
  const [hospital, setHospital] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchHospitalDetails();
    }
  }, [id]);

  const fetchHospitalDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/search/hospital/${id}`);
      if (res.ok) {
        const data = await res.json();
        setHospital(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-violet-600 animate-spin" />
      </div>
    );
  }

  if (!hospital) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center text-slate-500">
        <Building2 className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-700">Hospital Not Found</h2>
        <p className="mt-2 text-slate-500">The hospital you are looking for does not exist or has been removed.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header Profile Section */}
      <div className="bg-white border-b border-slate-200 py-8 sm:py-16 px-4 sm:px-6">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
          {hospital.image ? (
            <img src={hospital.image} alt={hospital.name} className="w-28 h-28 sm:w-32 sm:h-32 md:w-40 md:h-40 rounded-2xl object-cover shadow-lg border-4 border-white shrink-0" />
          ) : (
            <div className="w-28 h-28 sm:w-32 sm:h-32 md:w-40 md:h-40 bg-violet-50 rounded-2xl flex items-center justify-center shadow-sm border border-violet-100 shrink-0">
              <Building2 className="w-12 h-12 sm:w-16 sm:h-16 text-violet-600" />
            </div>
          )}
          
          <div className="flex-1 min-w-0 w-full text-center md:text-left">
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-slate-800 mb-4 break-words">{hospital.name}</h1>
            
            <div className="flex flex-col md:flex-row flex-wrap gap-3 sm:gap-4 md:gap-8 text-slate-600 text-sm sm:text-base">
              <div className="flex items-start md:items-center justify-center md:justify-start gap-2 min-w-0">
                <MapPin className="w-5 h-5 text-slate-400 shrink-0 mt-0.5 md:mt-0" />
                <span className="break-words">{hospital.address || 'Address not provided'}</span>
              </div>
              
              {hospital.phone && (
                <div className="flex items-center justify-center md:justify-start gap-2 min-w-0">
                  <Phone className="w-5 h-5 text-slate-400 shrink-0" />
                  <span className="break-all">{hospital.phone}</span>
                </div>
              )}

              {hospital.email && (
                <div className="flex items-center justify-center md:justify-start gap-2 min-w-0">
                  <Mail className="w-5 h-5 text-slate-400 shrink-0" />
                  <span className="break-all">{hospital.email}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Doctors List Section */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex items-center gap-3 mb-8">
          <Stethoscope className="w-8 h-8 text-teal-600" />
          <h2 className="text-2xl font-bold text-slate-800">Our Specialists</h2>
        </div>

        {hospital.doctors && hospital.doctors.length > 0 ? (
          <div className="flex flex-col gap-4">
            {hospital.doctors.map((doctor: any) => (
              <EntityCard 
                key={doctor.id} 
                item={{
                  ...doctor, 
                  type: 'Doctor',
                  desc: doctor.specialization ? `${doctor.specialization} • ${doctor.experience || 0} Yrs Exp` : 'Specialist',
                  phone: doctor.phone || hospital.phone
                }} 
                href={`/doctors/${doctor.id}/book`}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white p-6 sm:p-12 rounded-2xl shadow-sm border border-slate-100 text-center">
            <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700 mb-2">No Doctors Found</h3>
            <p className="text-slate-500">This hospital has not registered any doctors yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
