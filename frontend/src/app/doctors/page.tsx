"use client";

import { useState, useEffect } from 'react';
import GlobalSearchBar from '@/components/GlobalSearchBar';
import EntityCard from '@/components/EntityCard';
import { Shield, Stethoscope, Activity, MapPin } from 'lucide-react';

export default function DoctorsPage() {
  const [city, setCity] = useState('Pune');
  const [inLocation, setInLocation] = useState<any[]>([]);
  const [otherLocations, setOtherLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [city]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/search/category/doctors?city=${encodeURIComponent(city)}`);
      if (res.ok) {
        const data = await res.json();
        setInLocation(data.inLocation || []);
        setOtherLocations(data.otherLocations || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="relative bg-[#0D3B31] overflow-hidden pt-10 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-[10%] w-24 h-12 bg-[#175346] rounded-full blur-sm opacity-50" />
          <div className="absolute top-20 right-[15%] w-32 h-16 bg-[#175346] rounded-full blur-sm opacity-50" />
          <div className="absolute bottom-0 left-[5%] w-64 h-32 bg-[#13483C] rounded-t-full" />
          <div className="absolute bottom-0 right-[10%] w-48 h-24 bg-[#13483C] rounded-t-full" />
          <Shield className="absolute top-1/4 left-[20%] text-[#175346] h-16 w-16 opacity-40" />
          <Stethoscope className="absolute bottom-1/4 right-[25%] text-[#175346] h-20 w-20 opacity-40" />
          <Activity className="absolute top-1/3 right-[30%] text-[#175346] h-12 w-12 opacity-40" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-8 tracking-tight">
            Find the Best Doctors Near You
          </h1>
          
          <div className="w-full max-w-3xl bg-white rounded-xl shadow-2xl p-1">
            <GlobalSearchBar placeholder="Search doctors, specialists, etc." defaultCategory="doctors" onLocationChange={setCity} />
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <MapPin className="text-teal-600 h-6 w-6" /> Top Doctors in {city}
        </h2>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : inLocation.length > 0 ? (
          <div className="flex flex-col gap-4">
            {inLocation.map((d: any) => <EntityCard key={d.id} item={d} href={`/doctors/${d.id}/book`} />)}
          </div>
        ) : (
          <div className="bg-white p-5 sm:p-8 rounded-2xl shadow-sm border border-slate-100 text-center text-slate-500 mb-8 max-w-2xl mx-auto">
            <Stethoscope className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-lg mb-2 text-slate-700 font-medium">We currently do not have any registered doctors in <strong>{city}</strong>.</p>
            <p className="text-sm">Please check out our trusted network of doctors in other locations below.</p>
          </div>
        )}

        {!loading && otherLocations.length > 0 && (
          <div className="mt-16 pt-12 border-t border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">Other Doctors in our Network</h2>
            <div className="flex flex-col gap-4 opacity-80">
              {otherLocations.map((d: any) => <EntityCard key={d.id} item={d} href={`/doctors/${d.id}/book`} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
