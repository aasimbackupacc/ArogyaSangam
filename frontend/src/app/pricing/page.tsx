import PublicNavbar from '@/components/layout/PublicNavbar';
import Footer from '@/components/Footer';
import { Check, ClipboardCheck } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing | Arogya Sangam HMS',
  description: 'Simple and powerful pricing plans for Arogya Sangam Hospital Management System.',
};

export default function PricingPage() {
  const plans = [
    {
      title: "Doctor",
      icon: "/doctor-icon.svg", // Fallback text icon below
      monthlyPrice: "2,000",
      yearlyPrice: "18,000",
      savings: "Save 18%",
      registrationFee: "₹15,000",
      registrationDesc: "One-time (Doctor Only)",
      isPrimary: true,
      headerBg: "bg-blue-600",
      headerText: "text-blue-600",
      features: [
        "OPD Management",
        "Appointment & Scheduling",
        "Prescriptions & Reports",
        "Patient History",
        "EMR Access",
        "Billing & Invoices",
        "ABHA Integration",
        "And Much More..."
      ]
    },
    {
      title: "Medical / Pharmacy",
      monthlyPrice: "1,000",
      yearlyPrice: "8,000",
      savings: "Save 20%",
      registrationFee: "₹7,500",
      registrationDesc: "One-time",
      isPrimary: false,
      headerBg: "bg-emerald-600",
      headerText: "text-emerald-600",
      features: [
        "Manage Prescriptions",
        "Billing & Invoices",
        "Inventory Management",
        "Stock Alerts",
        "Purchase & Sales",
        "Reports & Analytics",
        "And Much More..."
      ]
    },
    {
      title: "Laboratory",
      monthlyPrice: "1,000",
      yearlyPrice: "8,000",
      savings: "Save 20%",
      registrationFee: "₹7,500",
      registrationDesc: "One-time",
      isPrimary: false,
      headerBg: "bg-purple-600",
      headerText: "text-purple-600",
      features: [
        "Test Management",
        "Sample & Reports",
        "Patient Management",
        "Report Delivery",
        "Billing & Invoices",
        "Reports & Analytics",
        "And Much More..."
      ]
    },
    {
      title: "Radiology",
      monthlyPrice: "1,000",
      yearlyPrice: "8,000",
      savings: "Save 20%",
      registrationFee: "₹7,500",
      registrationDesc: "One-time",
      isPrimary: false,
      headerBg: "bg-orange-600",
      headerText: "text-orange-600",
      features: [
        "Test Management",
        "Report Management",
        "Patient Management",
        "Image & Report Storage",
        "Billing & Invoices",
        "Reports & Analytics",
        "And Much More..."
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background font-sans text-foreground overflow-x-hidden relative flex flex-col">
      <PublicNavbar />
      
      <main className="flex-1 w-full relative z-10 py-8 sm:py-12 lg:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10">
          
          <div className="text-center mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-3 sm:gap-4 before:hidden sm:before:block before:content-[''] before:h-px before:w-16 before:bg-blue-300 after:hidden sm:after:block after:content-[''] after:h-px after:w-16 after:bg-blue-300">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-blue-900 tracking-wide uppercase">
                Simple Pricing. Powerful Solution.
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 bg-white rounded-3xl border border-blue-100 shadow-xl shadow-blue-900/5 overflow-hidden mb-8">
            {plans.map((plan, idx) => (
              <div 
                key={idx} 
                className={`flex flex-col relative ${
                  idx !== plans.length - 1 ? 'border-b md:border-b-0 md:border-r border-blue-50' : ''
                } ${plan.isPrimary ? 'bg-blue-50/30' : ''}`}
              >
                {/* Header section */}
                <div className="p-6 lg:p-8 text-center flex flex-col items-center">
                  <h3 className={`text-xl font-bold mb-4 flex items-center gap-2 ${plan.headerText}`}>
                    {plan.title === "Doctor" && <span className="text-2xl">👨‍⚕️</span>}
                    {plan.title === "Medical / Pharmacy" && <span className="text-2xl">🏥</span>}
                    {plan.title === "Laboratory" && <span className="text-2xl">🔬</span>}
                    {plan.title === "Radiology" && <span className="text-2xl">🦴</span>}
                    {plan.title}
                  </h3>
                  
                  <div className="mb-4">
                    <div className="flex items-end justify-center gap-1 text-blue-900">
                      <span className="text-3xl font-extrabold">₹{plan.monthlyPrice}</span>
                      <span className="text-sm font-medium mb-1">/month</span>
                    </div>
                  </div>

                  <div className="w-full h-px bg-slate-200 my-4"></div>

                  <div className="mb-2">
                    <div className="flex items-end justify-center gap-1 text-emerald-600">
                      <span className="text-2xl font-bold">₹{plan.yearlyPrice}</span>
                      <span className="text-sm font-medium mb-1 text-slate-500">/year</span>
                    </div>
                    <span className="text-sm font-semibold text-emerald-600">({plan.savings})</span>
                  </div>
                </div>

                {/* Registration Fee box */}
                {plan.registrationFee && (
                  <div className={`${plan.headerBg} text-white p-4 text-center shadow-inner`}>
                    <p className="text-sm font-medium mb-1 opacity-90">Registration Fee</p>
                    <p className="text-2xl font-extrabold">{plan.registrationFee}</p>
                    <p className="text-xs opacity-90">{plan.registrationDesc}</p>
                  </div>
                )}

                {/* Features list */}
                <div className={`p-6 lg:p-8 flex-1 ${plan.isPrimary ? 'bg-white' : ''}`}>
                  <ul className="space-y-4">
                    {plan.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-3 text-sm font-medium text-slate-700">
                        <Check className="h-5 w-5 text-blue-600 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Banners */}
          <div className="flex flex-col gap-6 mt-6">
            <div className="bg-white rounded-2xl border border-blue-100 shadow-md p-5 sm:p-6 lg:p-8 flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6">
              <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4 sm:gap-6">
                <div className="bg-blue-50 p-3.5 sm:p-4 rounded-2xl text-blue-600 border border-blue-100 shrink-0">
                  <ClipboardCheck className="h-8 w-8 sm:h-10 sm:w-10" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-blue-900 mb-1">One-time Registration Fee (Doctor Only)</h3>
                  <p className="text-sm sm:text-base text-slate-500 font-medium">Get started with Arogya Sangam and streamline your practice with ease.</p>
                </div>
              </div>
              <div className="w-full sm:w-auto text-center bg-blue-600 text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl font-extrabold text-xl sm:text-2xl shadow-lg shadow-blue-600/20 whitespace-nowrap shrink-0">
                ₹15,000 <span className="text-base sm:text-lg font-medium opacity-90">ONLY</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-emerald-100 shadow-md p-5 sm:p-6 lg:p-8 flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6">
              <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4 sm:gap-6">
                <div className="bg-emerald-50 p-3.5 sm:p-4 rounded-2xl text-emerald-600 border border-emerald-100 shrink-0">
                  <ClipboardCheck className="h-8 w-8 sm:h-10 sm:w-10" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-emerald-900 mb-1">One-time Registration Fee (Pharmacy / Lab / Radiology)</h3>
                  <p className="text-sm sm:text-base text-slate-500 font-medium">Get started with Arogya Sangam for your facility and streamline your operations.</p>
                </div>
              </div>
              <div className="w-full sm:w-auto text-center bg-emerald-600 text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl font-extrabold text-xl sm:text-2xl shadow-lg shadow-emerald-600/20 whitespace-nowrap shrink-0">
                ₹7,500 <span className="text-base sm:text-lg font-medium opacity-90">ONLY</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
