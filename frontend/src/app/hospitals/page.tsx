"use client";

import GlobalSearchBar from '@/components/GlobalSearchBar';
import { PlusSquare, Shield, Activity } from 'lucide-react';

export default function HospitalsPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Practo-style Hero Banner */}
      <div className="relative bg-[#1A2254] overflow-hidden pt-16 pb-24 px-6">
        {/* Background Illustrations */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          {/* Abstract clouds/shapes */}
          <div className="absolute top-10 left-[10%] w-24 h-12 bg-[#2D3A75] rounded-full blur-sm opacity-50" />
          <div className="absolute top-20 right-[15%] w-32 h-16 bg-[#2D3A75] rounded-full blur-sm opacity-50" />
          <div className="absolute bottom-0 left-[5%] w-64 h-32 bg-[#232F66] rounded-t-full" />
          <div className="absolute bottom-0 right-[10%] w-48 h-24 bg-[#232F66] rounded-t-full" />
          <Shield className="absolute top-1/4 left-[20%] text-[#2D3A75] h-16 w-16 opacity-30" />
          <PlusSquare className="absolute bottom-1/4 right-[25%] text-[#2D3A75] h-20 w-20 opacity-30" />
          <Activity className="absolute top-1/3 right-[30%] text-[#2D3A75] h-12 w-12 opacity-30" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-8 tracking-tight">
            Find the Best Hospitals Near You
          </h1>
          
          <div className="w-full max-w-3xl bg-white rounded-xl shadow-2xl p-1">
            <GlobalSearchBar placeholder="Search hospitals, clinics, etc." defaultCategory="hospitals" />
          </div>
          
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm text-[#8B98D1]">
            <span>Popular searches:</span>
            <span className="border border-[#3D4B8A] rounded-full px-3 py-1 cursor-pointer hover:bg-[#2D3A75] hover:text-white transition-colors">Cardiology</span>
            <span className="border border-[#3D4B8A] rounded-full px-3 py-1 cursor-pointer hover:bg-[#2D3A75] hover:text-white transition-colors">Neurology</span>
            <span className="border border-[#3D4B8A] rounded-full px-3 py-1 cursor-pointer hover:bg-[#2D3A75] hover:text-white transition-colors">Orthopedics</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1200px] mx-auto px-6 py-12">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Top Hospitals in your area</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Placeholder for hospital cards */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center h-48 text-slate-400">
            More content coming soon...
          </div>
        </div>
      </div>
    </div>
  );
}
