'use client';

import Link from 'next/link';
import { PlusSquare, User, TestTube, Pill, Activity, Calendar, ArrowRight } from 'lucide-react';
import GlobalSearchBar from '@/components/GlobalSearchBar';

const services = [
  {
    title: 'Find Hospitals near you',
    img: '/hospital_banner.png',
    href: '/hospitals',
    desc: 'Trusted care centers',
    bg: 'bg-blue-100/50',
    Icon: PlusSquare,
    iconColor: 'text-teal-600 dark:text-teal-400',
    iconBg: 'bg-teal-50 dark:bg-teal-950/60',
  },
  {
    title: 'Find Doctors near you',
    img: '/doctor_banner.png',
    href: '/doctors',
    desc: 'Confirmed appointments',
    bg: 'bg-teal-100/50',
    Icon: User,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60',
  },
  {
    title: 'Find Labs near you',
    img: '/lab_banner.png',
    href: '/labs',
    desc: 'Safe and trusted tests',
    bg: 'bg-purple-100/50',
    Icon: TestTube,
    iconColor: 'text-purple-600 dark:text-purple-400',
    iconBg: 'bg-purple-50 dark:bg-purple-950/60',
  },
  {
    title: 'Find Pharmacies near you',
    img: '/pharmacy_banner.png',
    href: '/pharmacies',
    desc: 'Medicines at your door',
    bg: 'bg-pink-100/50',
    Icon: Pill,
    iconColor: 'text-pink-600 dark:text-pink-400',
    iconBg: 'bg-pink-50 dark:bg-pink-950/60',
  },
  {
    title: 'Find Radiologies near you',
    img: '/radiology_banner.png',
    href: '/radiologies',
    desc: 'Advanced imaging',
    bg: 'bg-slate-200/50',
    Icon: Activity,
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    iconBg: 'bg-indigo-50 dark:bg-indigo-950/60',
  },
];

export default function PatientBookPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Card */}
      <div className="bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Calendar className="w-6 h-6 text-emerald-500 shrink-0" />
              Book an Appointment
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Choose a hospital, doctor, lab, pharmacy, or radiology center to book your visit
            </p>
          </div>
          <Link
            href="/patient/appointments"
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline self-start sm:self-auto"
          >
            View My Appointments →
          </Link>
        </div>

        <GlobalSearchBar />
      </div>

      {/* All 5 Healthcare Service Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-5">
        {services.map((service, idx) => {
          const Icon = service.Icon;
          return (
            <Link
              href={service.href}
              key={idx}
              className="group bg-white dark:bg-[#0b1121] rounded-[24px] shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 border border-slate-200/80 dark:border-slate-800 overflow-hidden transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col h-full relative"
            >
              <div className={`h-36 lg:h-40 w-full overflow-hidden relative ${service.bg} dark:bg-slate-900`}>
                <img
                  src={service.img}
                  alt={service.title}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
              <div className="px-4 pb-5 pt-6 flex-1 flex flex-col justify-between bg-white dark:bg-[#0b1121] relative">
                <div className="absolute -top-5 left-4 bg-white dark:bg-[#0b1121] p-1 rounded-full shadow-sm">
                  <div className={`${service.iconBg} p-2 rounded-full border border-slate-100 dark:border-slate-800`}>
                    <Icon className={`h-5 w-5 ${service.iconColor}`} />
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm lg:text-[15px] mb-1 leading-snug">
                    {service.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {service.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <span>Explore & Book</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
