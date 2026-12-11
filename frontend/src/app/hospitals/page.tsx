"use client";

import { useState, useEffect } from 'react';
import GlobalSearchBar from '@/components/GlobalSearchBar';
import EntityCard from '@/components/EntityCard';
import { PlusSquare, MapPin, Building2 } from 'lucide-react';

export default function HospitalsPage() {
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
      const res = await fetch(`/api/search/category/hospitals?city=${encodeURIComponent(city)}`);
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
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-x-hidden relative flex flex-col pb-24">
      {/* Background decorations matching home page */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-violet-100/40 to-indigo-50/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="absolute top-40 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-blue-100/40 to-violet-50/40 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2 pointer-events-none" />

      {/* Hero Banner Redesigned */}
      <div className="relative z-10 pt-10 pb-8 px-6 max-w-[1200px] mx-auto text-center w-full">
        <div className="inline-flex items-center gap-2 px-3 lg:px-4 py-1 lg:py-1.5 rounded-full bg-violet-50 border border-violet-100 text-violet-600 text-xs lg:text-sm font-semibold mb-4 shadow-sm">
          <div className="bg-white p-1 rounded-full shadow-sm"><PlusSquare className="h-3 w-3 text-violet-600" /></div>
          Trusted Care Centers
        </div>
        
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-[1.15] mb-4 tracking-tight">
          Find the Best Hospitals<br/>
          <span className="text-violet-600">Near You</span>
        </h1>
        
        <p className="text-slate-500 text-base md:text-lg max-w-2xl mx-auto mb-8">
          Discover top-rated healthcare facilities, browse verified reviews, and connect with trusted hospitals in your network.
        </p>
        
        <div className="w-full max-w-2xl mx-auto bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg shadow-violet-100/50 p-2 border border-white">
          <GlobalSearchBar placeholder="Search hospitals, clinics, etc." defaultCategory="hospitals" onLocationChange={setCity} />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative z-20 max-w-[1200px] mx-auto w-full px-6 py-2">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-10 h-10 border-4 border-violet-600/20 border-t-violet-600 rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 font-medium">Finding hospitals in {city}...</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-violet-100 p-2 rounded-xl">
                <MapPin className="text-violet-600 h-5 w-5" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                Top Hospitals in <span className="text-violet-600">{city}</span>
              </h2>
            </div>

            {inLocation.length > 0 ? (
              <div className="flex flex-col gap-4">
                {inLocation.map((h: any) => <EntityCard key={h.id} item={h} href={`/hospitals/${h.id}`} />)}
              </div>
            ) : (
              <div className="bg-white/80 backdrop-blur-md p-6 sm:p-10 rounded-2xl shadow-sm border border-slate-200 text-center mb-8 max-w-3xl mx-auto flex flex-col items-center">
                <div className="bg-violet-50 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <Building2 className="h-8 w-8 text-violet-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">No Hospitals Found</h3>
                <p className="text-base text-slate-500 font-medium max-w-md">
                  We currently do not have any registered hospitals in <strong className="text-slate-700">{city}</strong>.
                </p>
                <p className="text-sm text-slate-400 mt-2">
                  Please check out our trusted network of hospitals in other locations below.
                </p>
              </div>
            )}

            {otherLocations.length > 0 && (
              <div className="mt-10 sm:mt-12 pt-8 sm:pt-10 border-t border-slate-200/60 relative">
                <div className="sm:absolute sm:top-0 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 bg-[#F8FAFC] sm:px-6 mb-4 sm:mb-0 text-center">
                  <h2 className="text-lg sm:text-2xl font-bold text-slate-400 sm:whitespace-nowrap">Other Hospitals in our Network</h2>
                </div>
                <div className="flex flex-col gap-5 opacity-90">
                  {otherLocations.map((h: any) => <EntityCard key={h.id} item={h} href={`/hospitals/${h.id}`} />)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
