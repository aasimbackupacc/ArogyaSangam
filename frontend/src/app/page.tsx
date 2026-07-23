"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown, Play, Zap, Shield, Cloud, TrendingUp, Search, Bell, User,
  Calendar, Users, Stethoscope, FileText, CreditCard, Pill, TestTube,
  FileBarChart, Package, MessageSquare, Settings, ChevronRight, Activity, PlusSquare,
  HeartPulse, CheckCircle2, ArrowRight, MapPin
} from 'lucide-react';

import GlobalSearchBar from '@/components/GlobalSearchBar';
import Footer from '@/components/Footer';

export default function Home() {

  const statusColors = {
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  const [user, setUser] = useState<any>(null);
  
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN': return '/admin';
      case 'DOCTOR': return '/doctor';
      case 'RECEPTIONIST': return '/reception';
      case 'PATIENT': return '/patient';
      default: return '/login';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-x-hidden relative flex flex-col">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-violet-100/40 to-indigo-50/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      <div className="absolute top-40 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-blue-100/40 to-violet-50/40 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2" />
      
      {/* Navbar */}
      <nav className="relative z-50 flex items-center justify-between px-6 lg:px-12 2xl:px-16 py-5 w-full">
        <div className="flex items-center gap-2">
          <div className="bg-violet-600 p-2 rounded-xl text-white">
            <PlusSquare className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl lg:text-2xl font-bold leading-none text-slate-900">DuoCare</span>
            <span className="text-[9px] lg:text-[10px] font-medium text-slate-500 leading-none mt-1">Hospital Management System</span>
          </div>
        </div>

        <div className="hidden xl:flex items-center gap-8 text-[15px] font-medium text-slate-700">
          <a href="#" className="hover:text-violet-600 transition-colors">Features</a>
          <a href="#" className="flex items-center gap-1 hover:text-violet-600 transition-colors">Modules <ChevronDown className="h-4 w-4" /></a>
          <a href="#" className="hover:text-violet-600 transition-colors">Pricing</a>
          <a href="#" className="flex items-center gap-1 hover:text-violet-600 transition-colors">Resources <ChevronDown className="h-4 w-4" /></a>
          <a href="#" className="hover:text-violet-600 transition-colors">About Us</a>
        </div>

        <div className="hidden lg:flex items-center gap-6">
          {user ? (
            <Link href={getDashboardPath()} className="flex items-center gap-2 text-[15px] font-medium text-slate-700 hover:text-violet-600 transition-colors">
              <div className="bg-violet-100 text-violet-600 p-1.5 rounded-full">
                <User className="h-4 w-4" />
              </div>
              My Profile
            </Link>
          ) : (
            <Link href="/login" className="text-[15px] font-medium text-slate-700 hover:text-violet-600 transition-colors">
              Login
            </Link>
          )}
          <Link href="/demo">
            <button className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2 shadow-lg shadow-violet-600/20">
              Book a Demo <ChevronRight className="h-4 w-4" />
            </button>
          </Link>
        </div>
      </nav>

      {/* Search & Services Section */}
      <div className="relative z-20 max-w-[1200px] mx-auto w-full px-6 lg:px-10 pt-6 pb-2">
        {/* Search Bar */}
        <div className="mb-6">
          <GlobalSearchBar />
        </div>

        {/* Services Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
          {[
            { title: "Find Hospitals near you", img: "/hospital_banner.png", href: "/hospitals", desc: "Trusted care centers", bg: "bg-blue-100/50" },
            { title: "Find Doctors near you", img: "/doctor_banner.png", href: "/doctors", desc: "Confirmed appointments", bg: "bg-teal-100/50" },
            { title: "Find Labs near you", img: "/lab_banner.png", href: "/labs", desc: "Safe and trusted tests", bg: "bg-purple-100/50" },
            { title: "Find Pharmacies near you", img: "/pharmacy_banner.png", href: "/pharmacies", desc: "Medicines at your door", bg: "bg-pink-100/50" },
            { title: "Find Radiologies near you", img: "/radiology_banner.png", href: "/radiologies", desc: "Advanced imaging", bg: "bg-slate-200/50" }
          ].map((service, idx) => (
            <Link href={service.href} key={idx} className="group bg-white rounded-2xl shadow-sm hover:shadow-xl hover:shadow-violet-100 border border-slate-100 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col h-full">
              <div className={`h-32 lg:h-40 w-full overflow-hidden relative ${service.bg}`}>
                <img src={service.img} alt={service.title} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-multiply" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between bg-white z-10 relative">
                <h3 className="font-bold text-slate-800 text-sm lg:text-[15px] mb-1.5 leading-snug">{service.title}</h3>
                <p className="text-xs text-slate-500 font-medium">{service.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <main className="relative z-10 max-w-[1400px] mx-auto w-full px-6 lg:px-10 py-4 lg:py-6 flex flex-col xl:flex-row items-center justify-between gap-8 flex-1">
        
        {/* Left Column */}
        <div className="w-full xl:w-[40%] flex flex-col items-start text-left shrink-0 z-20 xl:-ml-10 2xl:-ml-14">
          <div className="inline-flex items-center gap-2 px-3 lg:px-4 py-1 lg:py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs lg:text-sm font-semibold mb-3 lg:mb-4">
            <div className="bg-white p-1 rounded-full shadow-sm"><PlusSquare className="h-3 w-3 text-indigo-600" /></div>
            All-in-One Hospital Management System
          </div>

          <h1 className="text-3xl lg:text-4xl 2xl:text-5xl font-extrabold text-slate-900 leading-[1.15] mb-3 lg:mb-4">
            Smarter Hospital.<br />
            Better Care.<br />
            <span className="text-violet-600">Stronger Together.</span>
          </h1>

          <p className="text-sm lg:text-base text-slate-600 mb-6 lg:mb-8 max-w-lg leading-relaxed">
            DuoCare HMS simplifies hospital operations, enhances patient care, and helps you manage everything from appointments to billing seamlessly.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 lg:gap-4 mb-6 lg:mb-8 w-full sm:w-auto">
            <Link href="/register" className="w-full sm:w-auto">
              <button className="w-full h-10 lg:h-12 px-5 lg:px-6 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-semibold text-sm lg:text-base flex items-center justify-center gap-2 shadow-xl shadow-violet-600/20 transition-all hover:-translate-y-0.5 whitespace-nowrap">
                Start Free Trial <ChevronRight className="h-4 w-4" />
              </button>
            </Link>
            <Link href="/demo" className="w-full sm:w-auto">
              <button className="w-full h-10 lg:h-12 px-5 lg:px-6 bg-white border border-slate-200 hover:border-violet-300 hover:bg-violet-50 text-violet-700 rounded-xl font-semibold text-sm lg:text-base flex items-center justify-center gap-2 shadow-sm transition-all hover:-translate-y-0.5 whitespace-nowrap">
                Book a Demo <Play className="h-4 w-4 lg:h-5 lg:w-5" />
              </button>
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-x-4 lg:gap-x-8 gap-y-4 lg:gap-y-6 w-full max-w-xl">
            <div className="flex items-start gap-3 lg:gap-4">
              <div className="bg-blue-50 p-2 lg:p-2.5 rounded-lg text-blue-600 shrink-0">
                <Zap className="h-4 w-4 lg:h-5 lg:w-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-0.5 lg:mb-1 text-sm lg:text-base">Easy to Use</h4>
                <p className="text-xs lg:text-sm text-slate-500 leading-snug">Intuitive & fast to get started</p>
              </div>
            </div>
            <div className="flex items-start gap-3 lg:gap-4">
              <div className="bg-emerald-50 p-2 lg:p-2.5 rounded-lg text-emerald-600 shrink-0">
                <Shield className="h-4 w-4 lg:h-5 lg:w-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-0.5 lg:mb-1 text-sm lg:text-base">Secure & Compliant</h4>
                <p className="text-xs lg:text-sm text-slate-500 leading-snug">Data protection & compliance</p>
              </div>
            </div>
            <div className="flex items-start gap-3 lg:gap-4">
              <div className="bg-blue-50 p-2 lg:p-2.5 rounded-lg text-blue-600 shrink-0">
                <Cloud className="h-4 w-4 lg:h-5 lg:w-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-0.5 lg:mb-1 text-sm lg:text-base">Cloud Based</h4>
                <p className="text-xs lg:text-sm text-slate-500 leading-snug">Access your data anytime, anywhere</p>
              </div>
            </div>
            <div className="flex items-start gap-3 lg:gap-4">
              <div className="bg-violet-50 p-2 lg:p-2.5 rounded-lg text-violet-600 shrink-0">
                <TrendingUp className="h-4 w-4 lg:h-5 lg:w-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-0.5 lg:mb-1 text-sm lg:text-base">Scalable</h4>
                <p className="text-xs lg:text-sm text-slate-500 leading-snug">Built to grow with your hospital</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Hero Video) */}
        <div className="w-full xl:w-[65%] relative h-[250px] sm:h-[350px] lg:h-[400px] xl:h-[450px] shrink-0 z-0 xl:ml-8 flex items-center justify-center pointer-events-none">
          <div 
            className="relative w-full h-full"
            style={{ 
              WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)',
              maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%)' 
            }}
          >
            <video 
              src="/hero_video.mp4" 
              autoPlay 
              loop 
              muted 
              playsInline
              className="absolute top-0 left-0 w-full h-full object-cover opacity-90 rounded-[40px]"
            />
          </div>
        </div>
      </main>

      {/* Trusted By & Stats Section */}
      <section className="border-t border-slate-200/60 bg-white relative z-20 pb-16 lg:pb-24 mt-auto">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-12 lg:pt-16">
          <p className="text-center text-slate-500 font-medium mb-8 lg:mb-10 text-base lg:text-lg">Trusted by 500+ hospitals and clinics</p>
          
          <div className="flex flex-wrap justify-center items-center gap-6 md:gap-12 lg:gap-16 mb-16 lg:mb-20 opacity-70 hover:opacity-100 transition-all duration-500">
             <div className="flex items-center gap-2 font-bold text-lg lg:text-xl text-slate-800"><PlusSquare className="h-5 w-5 lg:h-6 lg:w-6 text-blue-600" /> City Care</div>
             <div className="flex items-center gap-2 font-bold text-lg lg:text-xl text-slate-800"><Activity className="h-5 w-5 lg:h-6 lg:w-6 text-emerald-600" /> LifeLine</div>
             <div className="flex items-center gap-2 font-bold text-lg lg:text-xl text-slate-800"><HeartPulse className="h-5 w-5 lg:h-6 lg:w-6 text-violet-600" /> MediWell</div>
             <div className="flex items-center gap-2 font-bold text-lg lg:text-xl text-slate-800"><Stethoscope className="h-5 w-5 lg:h-6 lg:w-6 text-teal-600" /> PrimeCare</div>
             <div className="flex items-center gap-2 font-bold text-lg lg:text-xl text-slate-800"><PlusSquare className="h-5 w-5 lg:h-6 lg:w-6 text-red-600" /> HealthFirst</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
            <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 lg:p-6 flex items-center gap-4 lg:gap-5">
              <div className="bg-violet-600 p-3 lg:p-4 rounded-xl lg:rounded-2xl text-white shadow-lg shadow-violet-600/20">
                <CheckCircle2 className="h-6 w-6 lg:h-8 lg:w-8" />
              </div>
              <div>
                <h4 className="text-2xl lg:text-3xl font-extrabold text-slate-900 mb-0.5 lg:mb-1">500+</h4>
                <p className="text-xs lg:text-sm font-medium text-slate-500">Happy Hospitals</p>
              </div>
            </div>
            
            <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 lg:p-6 flex items-center gap-4 lg:gap-5">
              <div className="bg-emerald-500 p-3 lg:p-4 rounded-xl lg:rounded-2xl text-white shadow-lg shadow-emerald-500/20">
                <HeartPulse className="h-6 w-6 lg:h-8 lg:w-8" />
              </div>
              <div>
                <h4 className="text-2xl lg:text-3xl font-extrabold text-slate-900 mb-0.5 lg:mb-1">1M+</h4>
                <p className="text-xs lg:text-sm font-medium text-slate-500">Patients Managed</p>
              </div>
            </div>

            <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 lg:p-6 flex items-center gap-4 lg:gap-5">
              <div className="bg-orange-500 p-3 lg:p-4 rounded-xl lg:rounded-2xl text-white shadow-lg shadow-orange-500/20">
                <Users className="h-6 w-6 lg:h-8 lg:w-8" />
              </div>
              <div>
                <h4 className="text-2xl lg:text-3xl font-extrabold text-slate-900 mb-0.5 lg:mb-1">10K+</h4>
                <p className="text-xs lg:text-sm font-medium text-slate-500">Doctors & Staff</p>
              </div>
            </div>

            <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 lg:p-6 flex items-center gap-4 lg:gap-5">
              <div className="bg-blue-600 p-3 lg:p-4 rounded-xl lg:rounded-2xl text-white shadow-lg shadow-blue-600/20">
                <Activity className="h-6 w-6 lg:h-8 lg:w-8" />
              </div>
              <div>
                <h4 className="text-2xl lg:text-3xl font-extrabold text-slate-900 mb-0.5 lg:mb-1">99.9%</h4>
                <p className="text-xs lg:text-sm font-medium text-slate-500">Uptime & Support</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
