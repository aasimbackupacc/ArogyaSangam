"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Play, Zap, Shield, Cloud, TrendingUp, User,
  Users, Stethoscope, Pill, TestTube, Activity, PlusSquare,
  HeartPulse, CheckCircle2, ChevronRight, MapPin, Bell, Menu, Calendar, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import GlobalSearchBar from '@/components/GlobalSearchBar';
import Footer from '@/components/Footer';
import PublicNavbar from '@/components/layout/PublicNavbar';
import MobileHeroBanner from '@/components/layout/MobileHeroBanner';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import { ThemeToggle } from '@/components/theme-toggle';

export default function Home() {
  const [topHospitals, setTopHospitals] = useState<any[]>([]);
  const [loadingHospitals, setLoadingHospitals] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const res = await fetch(`/api/search/category/hospitals?city=Pune`);
        if (res.ok) {
          const data = await res.json();
          setTopHospitals((data.inLocation || []).slice(0, 5));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingHospitals(false);
      }
    };
    fetchHospitals();
  }, []);

  const mobileCategories = [
    { title: "Hospitals", desc: "Near You", href: "/hospitals", Icon: PlusSquare, color: "text-teal-600", bg: "bg-teal-50" },
    { title: "Doctors", desc: "Consult Now", href: "/doctors", Icon: User, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Labs", desc: "Book Tests", href: "/labs", Icon: TestTube, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Pharmacies", desc: "Medicines", href: "/pharmacies", Icon: Pill, color: "text-pink-600", bg: "bg-pink-50" },
    { title: "Radiologies", desc: "Book Scan", href: "/radiologies", Icon: Activity, color: "text-orange-600", bg: "bg-orange-50" }
  ];

  const desktopServices = [
    { title: "Find Hospitals near you", img: "/hospital_banner.png", href: "/hospitals", desc: "Trusted care centers", bg: "bg-blue-100/50", Icon: PlusSquare, iconColor: "text-teal-600", iconBg: "bg-teal-50" },
    { title: "Find Doctors near you", img: "/doctor_banner.png", href: "/doctors", desc: "Confirmed appointments", bg: "bg-teal-100/50", Icon: User, iconColor: "text-emerald-600", iconBg: "bg-emerald-50" },
    { title: "Find Labs near you", img: "/lab_banner.png", href: "/labs", desc: "Safe and trusted tests", bg: "bg-purple-100/50", Icon: TestTube, iconColor: "text-purple-600", iconBg: "bg-purple-50" },
    { title: "Find Pharmacies near you", img: "/pharmacy_banner.png", href: "/pharmacies", desc: "Medicines at your door", bg: "bg-pink-100/50", Icon: Pill, iconColor: "text-pink-600", iconBg: "bg-pink-50" },
    { title: "Find Radiologies near you", img: "/radiology_banner.png", href: "/radiologies", desc: "Advanced imaging", bg: "bg-slate-200/50", Icon: Activity, iconColor: "text-indigo-600", iconBg: "bg-indigo-50" }
  ];

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 relative overflow-x-hidden">
      
      {/* ================= MOBILE VIEW ================= */}
      <div className="md:hidden flex flex-col px-4 pt-4 pb-6">
        
        {/* Mobile Header */}
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center shrink-0">
            <img src="/arogyasangam-logo.png" alt="Arogya Sangam Logo" className="h-9 sm:h-10 w-auto object-contain" />
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <button aria-label="Notifications" className="p-2.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-white relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-slate-900"></span>
            </button>
            <button aria-label="Open menu" className="p-2.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-white" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Search Bar (Mobile Variant) */}
        <div className="mt-4">
          <GlobalSearchBar />
        </div>

        {/* Mobile Banner Carousel */}
        <div className="mt-2">
          <MobileHeroBanner />
        </div>

        {/* Categories / What would you like to find? */}
        <div className="mt-2">
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="font-extrabold text-slate-800 dark:text-white text-[17px]">What would you like to find?</h3>
          </div>

          {/* Services Grid (5 cards, single screen) */}
          <div className="grid grid-cols-5 gap-1.5 w-full pb-2">
            {[
              { icon: PlusSquare, label: 'Hospital', href: '/hospitals', color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-900/30' },
              { icon: User, label: 'Doctor', href: '/doctors', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30' },
              { icon: TestTube, label: 'Labs', href: '/labs', color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/30' },
              { icon: Pill, label: 'Pharmacy', href: '/pharmacies', color: 'text-pink-600 dark:text-pink-400', bg: 'bg-pink-50 dark:bg-pink-900/30' },
              { icon: Activity, label: 'Radiology', href: '/radiologies', color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/30' }
            ].map((s, i) => (
              <Link href={s.href} key={i} className="bg-white dark:bg-slate-900 rounded-[14px] px-1 py-2 flex flex-col items-center justify-start gap-1.5 shadow-sm border border-slate-100 dark:border-slate-800 transition-transform active:scale-95 min-w-0">
                <div className={`p-2 rounded-xl flex items-center justify-center ${s.bg}`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <div className="text-center w-full min-w-0">
                  <h4 className="font-bold text-slate-800 dark:text-white text-[9.5px] leading-tight truncate">{s.label}</h4>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Top Hospitals Mobile Section */}
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 px-1">
            <h3 className="font-extrabold text-slate-800 dark:text-white text-base sm:text-[17px] flex flex-wrap items-center gap-2 min-w-0">
              <span>Top Hospitals Nearby</span>
              <span className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[10px] px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-800 flex items-center gap-1 shrink-0">
                <MapPin className="w-3 h-3" /> Pune
              </span>
            </h3>
            <Link href="/hospitals" className="text-[13px] font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1 shrink-0">View All <ChevronRight className="w-4 h-4" /></Link>
          </div>
          
          <div className="flex overflow-x-auto gap-4 pb-4 -mx-4 px-4 snap-x hide-scrollbar">
            {loadingHospitals ? (
              <div className="text-sm text-slate-500 p-4">Loading nearby hospitals...</div>
            ) : topHospitals.length > 0 ? (
              topHospitals.map((h, idx) => (
                <Link href={`/hospitals/${h.id}`} key={idx} className="min-w-[220px] bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden snap-start shrink-0">
                  <div className="h-28 w-full bg-slate-200 relative">
                    {h.image ? (
                      <img src={h.image} alt={h.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <PlusSquare className="w-8 h-8 text-slate-300" />
                      </div>
                    )}
                    <div className="absolute bottom-2 left-2 bg-emerald-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                      4.8 ★
                    </div>
                  </div>
                  <div className="p-3">
                    <h3 className="font-bold text-[13px] text-slate-800 dark:text-white truncate mb-0.5">{h.name}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-2">{h.desc || 'Multi Speciality'}</p>
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1"><MapPin className="w-3 h-3" /> 2.1 km</div>
                      <div className="flex items-center gap-1 text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 px-1.5 py-0.5 rounded"><Zap className="w-3 h-3" /> 24/7</div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-6 text-slate-500 dark:text-slate-400">
                No hospitals found nearby.
              </div>
            )}
          </div>
        </div>

        {/* Why Choose Arogya Sangam */}
        <div className="mt-8">
          <h3 className="font-extrabold text-slate-800 dark:text-white text-[17px] mb-4 px-1">Why Choose Arogya Sangam?</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-3">
              <div className="bg-teal-50 dark:bg-teal-900/30 p-2 rounded-xl shrink-0"><CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" /></div>
              <div>
                <h4 className="text-[12px] font-bold text-slate-800 dark:text-white leading-tight mb-0.5">Verified & Trusted</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Only verified hospitals and doctors</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-3">
              <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-xl shrink-0"><Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" /></div>
              <div>
                <h4 className="text-[12px] font-bold text-slate-800 dark:text-white leading-tight mb-0.5">Instant Booking</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Quick appointments in just a few taps</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-3">
              <div className="bg-emerald-50 dark:bg-emerald-900/30 p-2 rounded-xl shrink-0"><Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /></div>
              <div>
                <h4 className="text-[12px] font-bold text-slate-800 dark:text-white leading-tight mb-0.5">Secure & Private</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Your data is safe and protected</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-3">
              <div className="bg-indigo-50 dark:bg-indigo-900/30 p-2 rounded-xl shrink-0"><Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /></div>
              <div>
                <h4 className="text-[12px] font-bold text-slate-800 dark:text-white leading-tight mb-0.5">24/7 Support</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">We're here to help you anytime</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Green Banners */}
        <div className="mt-6 space-y-3">
          <div className="bg-[#158f76] rounded-3xl p-5 text-white flex justify-between items-center shadow-lg shadow-[#158f76]/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
            <div className="relative z-10">
              <p className="text-[10px] font-medium opacity-90">Trusted by</p>
              <h3 className="text-3xl font-extrabold leading-none my-0.5">500+</h3>
              <p className="text-[11px] opacity-90">Hospitals & Clinics</p>
            </div>
            <div className="w-px h-12 bg-white/20 mx-2 relative z-10" />
            <div className="relative z-10 text-right">
              <h3 className="text-2xl font-extrabold leading-none mb-1">1M+</h3>
              <p className="text-[10px] opacity-90 mb-1">Patients Managed</p>
              <div className="flex items-center justify-end -space-x-2">
                <div className="w-6 h-6 rounded-full bg-slate-200 border border-[#158f76]"></div>
                <div className="w-6 h-6 rounded-full bg-slate-300 border border-[#158f76]"></div>
                <div className="w-6 h-6 rounded-full bg-slate-400 border border-[#158f76]"></div>
                <div className="w-6 h-6 rounded-full bg-white/20 border border-white/50 flex items-center justify-center text-[10px]">+</div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="bg-teal-50 dark:bg-teal-900/30 p-2 rounded-xl shrink-0"><Shield className="w-5 h-5 text-teal-600 dark:text-teal-400" /></div>
              <div className="min-w-0">
                <h4 className="text-[13px] font-bold text-slate-800 dark:text-white leading-tight">Your Health, Our Priority</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Smart technology for better care.</p>
              </div>
            </div>
            <Link href="/about" className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1 shrink-0">
              Learn More <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Mobile Hero Video */}
          <div className="w-full relative aspect-[4/3] shrink-0 z-0 flex items-center justify-center mt-4 bg-slate-50 dark:bg-slate-900 rounded-3xl overflow-hidden shadow-sm">
            <video 
              autoPlay 
              loop 
              muted 
              playsInline
              className="w-full h-full object-cover"
              src="/hero_video.mp4"
            />
          </div>
        </div>

        {/* Mobile Footer Section */}
        <div className="mt-8 -mx-4">
          <Footer />
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] md:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[80%] max-w-sm bg-white dark:bg-slate-950 z-[70] md:hidden shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="bg-[#158f76] p-1.5 rounded-lg text-white">
                    <PlusSquare className="h-5 w-5" />
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white text-lg leading-none">Menu</span>
                </div>
                <div className="flex items-center gap-3">
                  <ThemeToggle />
                  <button aria-label="Close menu" onClick={() => setIsMobileMenuOpen(false)} className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                <div className="flex flex-col gap-4 text-base font-medium text-slate-700 dark:text-slate-300">
                  <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#158f76] transition-colors">Home</Link>
                  <Link href="/features" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#158f76] transition-colors">Features</Link>
                  <Link href="/modules" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#158f76] transition-colors flex items-center justify-between">Modules <ChevronRight className="h-4 w-4 text-slate-400" /></Link>
                  <Link href="/pricing" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#158f76] transition-colors">Pricing</Link>
                  <Link href="/resources" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#158f76] transition-colors flex items-center justify-between">Resources <ChevronRight className="h-4 w-4 text-slate-400" /></Link>
                  <Link href="/about" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#158f76] transition-colors">About Us</Link>
                </div>
                
                <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3">
                  {user ? (
                    <Link href={getDashboardPath()} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-center gap-2 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400 p-3 rounded-xl font-bold w-full">
                      <User className="h-5 w-5" />
                      My Profile
                    </Link>
                  ) : (
                    <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 p-3 rounded-xl font-bold w-full">
                      Login
                    </Link>
                  )}
                  <Link href="/demo" onClick={() => setIsMobileMenuOpen(false)}>
                    <button className="bg-[#158f76] text-white p-3 rounded-xl font-bold w-full flex items-center justify-center gap-2">
                      Book a Demo <ChevronRight className="h-4 w-4" />
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <MobileBottomNav />
      {/* ================= END MOBILE VIEW ================= */}

      {/* ================= DESKTOP VIEW ================= */}
      <div className="hidden md:flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 relative overflow-hidden">
        
        {/* Background decorations */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-violet-100/40 to-indigo-50/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute top-40 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-blue-100/40 to-violet-50/40 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2" />
        
        <PublicNavbar />

        {/* Search & Services Section */}
        <div className="relative z-20 w-full px-6 lg:px-12 2xl:px-16 pt-6 pb-2">
          {/* Search Bar */}
          <div className="mb-8">
            <GlobalSearchBar />
          </div>

          {/* Services Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
            {desktopServices.map((service, idx) => {
              const Icon = service.Icon;
              return (
              <Link href={service.href} key={idx} className="group bg-white dark:bg-slate-900 rounded-[24px] shadow-sm hover:shadow-xl hover:shadow-violet-100 dark:hover:shadow-violet-900/20 border border-slate-100 dark:border-slate-800 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col h-full relative">
                <div className={`h-32 lg:h-40 w-full overflow-hidden relative ${service.bg} dark:bg-opacity-20`}>
                  <img src={service.img} alt={service.title} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out mix-blend-multiply dark:mix-blend-normal" />
                </div>
                <div className="px-4 pb-4 pt-6 flex-1 flex flex-col justify-between bg-white dark:bg-slate-900 relative">
                  <div className="absolute -top-5 left-4 bg-white dark:bg-slate-900 p-1 rounded-full shadow-sm">
                     <div className={`${service.iconBg} dark:bg-opacity-20 p-1.5 rounded-full border border-slate-50/50 dark:border-slate-800/50`}>
                       <Icon className={`h-5 w-5 ${service.iconColor} dark:text-opacity-90`} />
                     </div>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white text-sm lg:text-[15px] mb-1 leading-snug">{service.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{service.desc}</p>
                  </div>
                </div>
              </Link>
            )})}
          </div>
        </div>

        {/* Hero Section */}
        <main className="relative z-10 w-full px-6 lg:px-12 2xl:px-16 py-6 lg:py-10 flex flex-col xl:flex-row items-center justify-between gap-8 flex-1">
          
          {/* Left Column */}
          <div className="w-full xl:w-[26%] 2xl:w-[28%] flex flex-col items-start text-left shrink-0 z-20">
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100/50 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-sm font-semibold mb-4">
              <PlusSquare className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              All-in-One Hospital Management System
            </div>

            <h1 className="text-4xl 2xl:text-5xl font-black text-slate-800 dark:text-white leading-[1.1] tracking-tight mb-4">
              Smarter Hospital.<br />
              Better Care.<br />
              <span className="text-[#158f76]">Stronger Together.</span>
            </h1>

            <p className="text-base text-slate-500 dark:text-slate-400 mb-8 max-w-lg leading-relaxed font-medium">
              Arogya Sangam HMS simplifies hospital operations, enhances patient care, and helps you manage everything from appointments to billing seamlessly.
            </p>

            <div className="flex items-center gap-4 mb-8 w-auto">
              <Link href="/register">
                <button className="h-12 px-6 bg-[#158f76] hover:bg-[#127a65] text-white rounded-full font-semibold text-base flex items-center justify-center gap-1.5 shadow-md shadow-[#158f76]/20 transition-all hover:-translate-y-0.5 whitespace-nowrap">
                  Start Free Trial <ChevronRight className="h-4 w-4" />
                </button>
              </Link>
              <Link href="/demo">
                <button className="h-12 px-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-300 hover:bg-teal-50 dark:hover:bg-slate-800 text-teal-700 dark:text-teal-400 rounded-full font-semibold text-base flex items-center justify-center gap-1.5 shadow-sm transition-all hover:-translate-y-0.5 whitespace-nowrap">
                  Book a Demo <Play className="h-4 w-4" />
                </button>
              </Link>
            </div>
          </div>

          {/* Middle Column (Hero Video) */}
          <div className="w-full xl:flex-1 relative h-[400px] xl:h-[450px] shrink-0 z-0 flex items-center justify-center px-4 lg:px-8">
            <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              <video 
                autoPlay 
                loop 
                muted 
                playsInline
                className="w-full h-full object-cover"
                src="/hero_video.mp4"
              />
            </div>
          </div>

          {/* Right Column (Features Grid) */}
          <div className="w-full xl:w-[22%] 2xl:w-[20%] flex flex-col gap-4 justify-center">
             <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-xl text-blue-600 dark:text-blue-400 shrink-0"><Zap className="h-5 w-5" /></div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">Easy to Use</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">Intuitive & fast to get started</p>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-4">
                <div className="bg-emerald-50 dark:bg-emerald-900/30 p-2 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0"><Shield className="h-5 w-5" /></div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">Secure & Compliant</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">Data protection & compliance</p>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-4">
                <div className="bg-indigo-50 dark:bg-indigo-900/30 p-2 rounded-xl text-indigo-600 dark:text-indigo-400 shrink-0"><Cloud className="h-5 w-5" /></div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">Cloud Based</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">Access your data anytime, anywhere</p>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-4">
                <div className="bg-teal-50 dark:bg-teal-900/30 p-2 rounded-xl text-teal-600 dark:text-teal-400 shrink-0"><TrendingUp className="h-5 w-5" /></div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">Scalable</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">Built to grow with your hospital</p>
                </div>
              </div>
          </div>
        </main>

        {/* Trusted By & Stats Section */}
        <section className="bg-background relative z-20 pb-24 mt-10">
          <div className="w-full px-6 lg:px-12 2xl:px-16 pt-8 border-t border-slate-100 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-8 lg:gap-10">
            
            {/* Left Logos */}
            <div className="flex-1 w-full">
              <p className="text-[#158f76] font-semibold mb-6 text-base">Trusted by 500+ hospitals and clinics</p>
              <div className="flex flex-wrap items-center gap-6 lg:gap-10 opacity-90">
                 <div className="flex items-center gap-2 font-bold text-xl text-slate-700 dark:text-slate-300"><PlusSquare className="h-6 w-6 text-blue-600 dark:text-blue-500" /> City Care</div>
                 <div className="flex items-center gap-2 font-bold text-xl text-slate-700 dark:text-slate-300"><Activity className="h-6 w-6 text-emerald-500 dark:text-emerald-400" /> LifeLine</div>
                 <div className="flex items-center gap-2 font-bold text-xl text-slate-700 dark:text-slate-300"><HeartPulse className="h-6 w-6 text-teal-600 dark:text-teal-400" /> MediWell</div>
                 <div className="flex items-center gap-2 font-bold text-xl text-slate-700 dark:text-slate-300"><Stethoscope className="h-6 w-6 text-teal-500 dark:text-teal-400" /> PrimeCare</div>
                 <div className="flex items-center gap-2 font-bold text-xl text-slate-700 dark:text-slate-300"><PlusSquare className="h-6 w-6 text-red-500 dark:text-red-400" /> HealthFirst</div>
              </div>
            </div>

            {/* Right Stats */}
            <div className="flex flex-wrap gap-4 w-full xl:w-auto">
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm flex-1 min-w-[200px] xl:flex-initial xl:w-[220px]">
                <div className="bg-[#158f76] p-3 rounded-full text-white shrink-0">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-slate-900 dark:text-white leading-none mb-1">500+</h4>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-tight">Happy Hospitals</p>
                </div>
              </div>
              
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm flex-1 min-w-[200px] xl:flex-initial xl:w-[220px]">
                <div className="bg-emerald-500 p-3 rounded-full text-white shrink-0">
                  <HeartPulse className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-slate-900 dark:text-white leading-none mb-1">1M+</h4>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-tight">Patients Managed</p>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm flex-1 min-w-[200px] xl:flex-initial xl:w-[220px]">
                <div className="bg-blue-600 p-3 rounded-full text-white shrink-0">
                  <Bell className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-slate-900 dark:text-white leading-none mb-1">24/7</h4>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-tight">Support Available</p>
                </div>
              </div>
            </div>

          </div>
        </section>

        <Footer />
      </div>
      {/* ================= END DESKTOP VIEW ================= */}

    </div>
  );
}
