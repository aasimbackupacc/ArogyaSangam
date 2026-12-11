import PublicNavbar from '@/components/layout/PublicNavbar';
import Footer from '@/components/Footer';
import { 
  UserPlus, CalendarCheck, Stethoscope, ClipboardList, Smartphone,
  LayoutDashboard, Pill, FlaskConical, Receipt, Wallet,
  Package, Users, IdCard, BarChart3, Bell, FileText,
  FileCheck2, BedDouble, Ambulance, Settings,
  Clock, Zap, ShieldCheck, Globe, HeartPulse
} from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Features | Arogya Sangam HMS',
  description: 'Explore the powerful features of Arogya Sangam Hospital Management System.',
};

export default function FeaturesPage() {
  const features = [
    {
      title: "Patient Registration",
      desc: "Quick registration with profile, history and ABHA ID linking.",
      icon: UserPlus,
      color: "text-blue-500",
      bg: "bg-blue-50"
    },
    {
      title: "Appointment Management",
      desc: "Easy booking, rescheduling, reminders and queue management.",
      icon: CalendarCheck,
      color: "text-green-500",
      bg: "bg-green-50"
    },
    {
      title: "OPD & IPD Management",
      desc: "Manage consultations, admissions, bed allocation and discharge.",
      icon: Stethoscope,
      color: "text-purple-500",
      bg: "bg-purple-50"
    },
    {
      title: "Electronic Medical Records (EMR)",
      desc: "Digital health records, history, diagnosis, treatment, reports and more.",
      icon: ClipboardList,
      color: "text-teal-500",
      bg: "bg-teal-50"
    },
    {
      title: "Patient Mobile App",
      desc: "Book appointments, view prescriptions, reports, EMR, bills and more on the go.",
      icon: Smartphone,
      color: "text-pink-500",
      bg: "bg-pink-50",
      badge: "NEW"
    },
    {
      title: "Doctor Dashboard",
      desc: "Patient list, appointments, prescriptions, notes and follow-ups.",
      icon: LayoutDashboard,
      color: "text-orange-500",
      bg: "bg-orange-50"
    },
    {
      title: "Pharmacy Management",
      desc: "Inventory, prescriptions, sales, expiry alerts and stock management.",
      icon: Pill,
      color: "text-rose-500",
      bg: "bg-rose-50"
    },
    {
      title: "Laboratory & Radiology",
      desc: "Test management, report generation and integration with prescriptions.",
      icon: FlaskConical,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      title: "Billing & Insurance",
      desc: "Accurate billing, GST, insurance claims and payments.",
      icon: Receipt,
      color: "text-amber-500",
      bg: "bg-amber-50"
    },
    {
      title: "Online Payments",
      desc: "Secure online payments, invoices, payment history and settlements.",
      icon: Wallet,
      color: "text-indigo-500",
      bg: "bg-indigo-50"
    },
    {
      title: "Inventory Management",
      desc: "Track medicines, consumables and stock levels in real time.",
      icon: Package,
      color: "text-cyan-500",
      bg: "bg-cyan-50"
    },
    {
      title: "Staff Management",
      desc: "Manage doctors, staff, roles, attendance and leaves.",
      icon: Users,
      color: "text-violet-500",
      bg: "bg-violet-50"
    },
    {
      title: "ABHA (ABDM) Integration",
      desc: "Link ABHA ID and share health records securely on national network.",
      icon: IdCard,
      color: "text-blue-400",
      bg: "bg-blue-50"
    },
    {
      title: "Reports & Analytics",
      desc: "Real-time insights, advanced reports and performance analytics.",
      icon: BarChart3,
      color: "text-green-600",
      bg: "bg-green-50"
    },
    {
      title: "Notifications & Alerts",
      desc: "SMS, Email & Push notifications for reminders, alerts and updates.",
      icon: Bell,
      color: "text-red-500",
      bg: "bg-red-50"
    },
    {
      title: "Treatment & Prescriptions",
      desc: "Digital prescriptions, drug alerts, dosage instructions and history.",
      icon: FileText,
      color: "text-teal-600",
      bg: "bg-teal-50"
    },
    {
      title: "Document Management",
      desc: "Upload and store documents like reports, certificates and consents.",
      icon: FileCheck2,
      color: "text-emerald-500",
      bg: "bg-emerald-50"
    },
    {
      title: "Bed & Ward Management",
      desc: "Real-time bed availability, ward tracking and room management.",
      icon: BedDouble,
      color: "text-indigo-400",
      bg: "bg-indigo-50"
    },
    {
      title: "Emergency Management",
      desc: "ER registration, triage, emergency billing and case tracking.",
      icon: Ambulance,
      color: "text-red-600",
      bg: "bg-red-50"
    },
    {
      title: "Integrations",
      desc: "Lab, Pharmacy, Payment Gateway, WhatsApp, Email and more.",
      icon: Settings,
      color: "text-slate-500",
      bg: "bg-slate-50"
    }
  ];

  const benefits = [
    {
      title: "Save Time",
      desc: "Automate routine tasks and reduce admin work up to 70%.",
      icon: Clock,
      color: "text-blue-500"
    },
    {
      title: "Faster Patient Service",
      desc: "Quick registration, shorter wait times and happier patients.",
      icon: Zap,
      color: "text-indigo-500"
    },
    {
      title: "Secure & Reliable",
      desc: "Cloud based with role-based access and data encryption.",
      icon: ShieldCheck,
      color: "text-emerald-500"
    },
    {
      title: "Access Anywhere",
      desc: "Access your hospital data from any device, anytime, anywhere.",
      icon: Globe,
      color: "text-blue-600"
    },
    {
      title: "Better Patient Care",
      desc: "Complete patient history in one place for better decisions and care.",
      icon: HeartPulse,
      color: "text-rose-500"
    }
  ];

  return (
    <div className="min-h-screen bg-background font-sans text-foreground overflow-x-hidden relative flex flex-col">
      <PublicNavbar />
      
      <main className="flex-1 w-full relative z-10 py-8 sm:py-12 lg:py-16">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
          
          <div className="text-center mb-10 sm:mb-12 lg:mb-16">
            <div className="inline-flex items-center gap-3 sm:gap-4 before:hidden sm:before:block before:content-[''] before:h-px before:w-12 before:bg-violet-300 after:hidden sm:after:block after:content-[''] after:h-px after:w-12 after:bg-violet-300">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-blue-900 tracking-wide uppercase">
                Powerful Features
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 lg:gap-8 mb-20 lg:mb-28">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:shadow-violet-100 transition-all duration-300 hover:-translate-y-1 relative group flex flex-col items-center text-center">
                {feature.badge && (
                  <span className="absolute -top-3 -right-2 bg-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md z-10 animate-pulse">
                    {feature.badge}
                  </span>
                )}
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${feature.bg}`}>
                  <feature.icon className={`h-7 w-7 ${feature.color}`} />
                </div>
                <h3 className="font-bold text-blue-900 text-[15px] mb-2 leading-tight">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="text-center mb-8 sm:mb-10 lg:mb-14">
            <div className="inline-flex items-center gap-3 sm:gap-4 before:hidden sm:before:block before:content-[''] before:h-px before:w-12 before:bg-teal-300 after:hidden sm:after:block after:content-[''] after:h-px after:w-12 after:bg-teal-300">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-extrabold text-teal-600 tracking-wide uppercase">
                Why Choose Arogya Sangam?
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 lg:gap-8 max-w-6xl mx-auto mb-10">
            {benefits.map((benefit, idx) => (
              <div key={idx} className="flex flex-col items-center text-center group">
                <div className="w-16 h-16 rounded-full border-2 border-slate-100 bg-white shadow-sm flex items-center justify-center mb-4 transition-all group-hover:border-violet-200 group-hover:shadow-md">
                  <benefit.icon className={`h-7 w-7 ${benefit.color}`} />
                </div>
                <h3 className="font-bold text-slate-900 text-[15px] mb-2">
                  {benefit.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed px-2">
                  {benefit.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
