'use client';

import { useState } from 'react';
import Link from 'next/link';
import PublicNavbar from '@/components/layout/PublicNavbar';
import Footer from '@/components/Footer';
import { 
  CheckCircle2, LayoutDashboard, Stethoscope, LineChart, Calendar, 
  CreditCard, Pill, TestTube, ArrowRight, ShieldCheck, Zap, 
  Smartphone, Database, Clock, Server, Cloud, HeartPulse, Building2,
  Phone, Globe, ChevronDown
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function DemoPage() {
  const [formData, setFormData] = useState({
    hospitalName: '',
    contactPerson: '',
    designation: '',
    email: '',
    mobile: '',
    hospitalType: '',
    hospitalSize: '',
    city: '',
    state: '',
    country: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate submission
    alert('Demo request submitted successfully! We will contact you soon.');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground overflow-x-hidden flex flex-col relative">
      <PublicNavbar />

      <main className="flex-1 w-full relative z-10">
        {/* Background decorations */}
        <div className="absolute top-0 left-0 w-full h-[800px] bg-gradient-to-b from-primary/5 to-transparent -z-10" />

        {/* Hero Section */}
        <section className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-12 lg:pt-20 pb-16 lg:pb-24">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 lg:gap-20 items-start">
            
            {/* Left Side: Copy & Visuals */}
            <div className="flex flex-col gap-8">
              <div>
                <h1 className="text-4xl lg:text-5xl 2xl:text-6xl font-extrabold text-foreground leading-[1.15] mb-4">
                  Book a Personalized <span className="text-primary">Live Demo</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
                  See how Arogya Sangam HMS can transform your hospital operations in just 30 minutes. Our product specialists will guide you through the modules that matter most to your hospital.
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500 px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5">
                  ⭐ Free Consultation
                </div>
                <div className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500 px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5">
                  ⭐ Personalized Demo
                </div>
                <div className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500 px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5">
                  ⭐ No Credit Card Required
                </div>
                <div className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-500 px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5">
                  ⭐ Implementation Roadmap
                </div>
              </div>

              {/* Visual Composition */}
              <div className="relative w-full min-h-[260px] md:aspect-video rounded-3xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border border-primary/20 overflow-hidden mt-4 p-4 sm:p-8 flex items-center justify-center">
                <div className="absolute inset-0 bg-white/20 dark:bg-black/20 backdrop-blur-[2px]"></div>
                
                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 w-full opacity-90">
                  <div className="bg-card shadow-lg rounded-xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 sm:gap-3 border border-border md:transform md:-rotate-2 hover:rotate-0 transition-transform">
                    <div className="bg-blue-100 dark:bg-blue-900/30 p-2.5 sm:p-3 rounded-full text-blue-600 dark:text-blue-400"><LayoutDashboard className="w-6 h-6 sm:w-8 sm:h-8" /></div>
                    <span className="font-semibold text-xs sm:text-sm text-center">Dashboard</span>
                  </div>
                  <div className="bg-card shadow-lg rounded-xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 sm:gap-3 border border-border md:transform md:rotate-3 hover:rotate-0 transition-transform md:translate-y-4">
                    <div className="bg-emerald-100 dark:bg-emerald-900/30 p-2.5 sm:p-3 rounded-full text-emerald-600 dark:text-emerald-400"><Stethoscope className="w-6 h-6 sm:w-8 sm:h-8" /></div>
                    <span className="font-semibold text-xs sm:text-sm text-center">Doctors</span>
                  </div>
                  <div className="bg-card shadow-lg rounded-xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 sm:gap-3 border border-border md:transform md:-rotate-1 hover:rotate-0 transition-transform md:-translate-y-2">
                    <div className="bg-purple-100 dark:bg-purple-900/30 p-2.5 sm:p-3 rounded-full text-purple-600 dark:text-purple-400"><LineChart className="w-6 h-6 sm:w-8 sm:h-8" /></div>
                    <span className="font-semibold text-xs sm:text-sm text-center">Analytics</span>
                  </div>
                  <div className="bg-card shadow-lg rounded-xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 sm:gap-3 border border-border md:transform md:rotate-2 hover:rotate-0 transition-transform">
                    <div className="bg-orange-100 dark:bg-orange-900/30 p-2.5 sm:p-3 rounded-full text-orange-600 dark:text-orange-400"><Calendar className="w-6 h-6 sm:w-8 sm:h-8" /></div>
                    <span className="font-semibold text-xs sm:text-sm text-center">Appointments</span>
                  </div>
                  <div className="bg-card shadow-lg rounded-xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 sm:gap-3 border border-border md:transform md:-rotate-3 hover:rotate-0 transition-transform md:translate-y-2">
                    <div className="bg-pink-100 dark:bg-pink-900/30 p-2.5 sm:p-3 rounded-full text-pink-600 dark:text-pink-400"><CreditCard className="w-6 h-6 sm:w-8 sm:h-8" /></div>
                    <span className="font-semibold text-xs sm:text-sm text-center">Billing</span>
                  </div>
                  <div className="bg-card shadow-lg rounded-xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 sm:gap-3 border border-border md:transform md:rotate-1 hover:rotate-0 transition-transform md:-translate-y-4">
                    <div className="bg-teal-100 dark:bg-teal-900/30 p-2.5 sm:p-3 rounded-full text-teal-600 dark:text-teal-400"><TestTube className="w-6 h-6 sm:w-8 sm:h-8" /></div>
                    <span className="font-semibold text-xs sm:text-sm text-center">Lab & Pharmacy</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-4">What You'll Experience</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    "Live walkthrough of all HMS modules",
                    "OPD & IPD Management",
                    "Electronic Medical Records",
                    "Billing & Insurance",
                    "Pharmacy Management",
                    "Laboratory & Radiology",
                    "Reports & Analytics",
                    "Mobile App"
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-foreground/80 font-medium">
                      <div className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full p-1"><CheckCircle2 className="w-4 h-4" /></div>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Side: Form */}
            <div className="w-full relative">
              <div className="absolute inset-0 bg-primary/5 rounded-[2.5rem] transform rotate-2 blur-sm"></div>
              <div className="bg-card border border-border shadow-2xl rounded-3xl p-5 sm:p-8 lg:p-10 relative z-10">
                <h2 className="text-2xl font-bold mb-6 text-foreground">Basic Information</h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                  
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground/80">Hospital / Clinic Name *</label>
                    <input type="text" name="hospitalName" required value={formData.hospitalName} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm" placeholder="e.g. City Care Hospital" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground/80">Contact Person *</label>
                      <input type="text" name="contactPerson" required value={formData.contactPerson} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm" placeholder="John Doe" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground/80">Designation *</label>
                      <div className="relative">
                        <select name="designation" required value={formData.designation} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm appearance-none">
                          <option value="">-- Select Designation --</option>
                          <option value="Hospital Owner">Hospital Owner</option>
                          <option value="Director">Director</option>
                          <option value="Doctor">Doctor</option>
                          <option value="Administrator">Administrator</option>
                          <option value="IT Manager">IT Manager</option>
                          <option value="Reception Manager">Reception Manager</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground/80">Business Email *</label>
                      <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm" placeholder="john@hospital.com" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground/80">Mobile Number *</label>
                      <input type="tel" name="mobile" required value={formData.mobile} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm" placeholder="+91 9876543210" />
                    </div>
                  </div>

                  <div className="pt-4 pb-2 border-t border-border mt-4">
                    <h2 className="text-xl font-bold text-foreground">Hospital Information</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground/80">Hospital Type</label>
                      <div className="relative">
                        <select name="hospitalType" value={formData.hospitalType} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm appearance-none">
                          <option value="">-- Select Type --</option>
                          <option value="Clinic">Clinic</option>
                          <option value="Multi Specialty Hospital">Multi Specialty Hospital</option>
                          <option value="Dental Clinic">Dental Clinic</option>
                          <option value="Eye Hospital">Eye Hospital</option>
                          <option value="IVF Center">IVF Center</option>
                          <option value="Diagnostic Center">Diagnostic Center</option>
                          <option value="Pharmacy">Pharmacy</option>
                          <option value="Laboratory">Laboratory</option>
                          <option value="Radiology">Radiology</option>
                          <option value="Other">Other</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-foreground/80">Hospital Size</label>
                      <div className="relative">
                        <select name="hospitalSize" value={formData.hospitalSize} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm appearance-none">
                          <option value="">-- Select Beds --</option>
                          <option value="1-10">1–10 Beds</option>
                          <option value="10-25">10–25 Beds</option>
                          <option value="25-50">25–50 Beds</option>
                          <option value="50-100">50–100 Beds</option>
                          <option value="100-250">100–250 Beds</option>
                          <option value="250+">250+ Beds</option>
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="space-y-2">
                      <input type="text" name="city" placeholder="City" value={formData.city} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm" />
                    </div>
                    <div className="space-y-2">
                      <input type="text" name="state" placeholder="State" value={formData.state} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm" />
                    </div>
                    <div className="space-y-2">
                      <input type="text" name="country" placeholder="Country" value={formData.country} onChange={handleChange} className="w-full px-4 h-12 bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm" />
                    </div>
                  </div>

                  <div className="pt-6">
                    <div className="relative group">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-teal-400 rounded-xl blur opacity-60 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
                      <button type="submit" className="relative w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg rounded-xl transition-all duration-300 transform group-hover:-translate-y-1 flex items-center justify-center gap-2">
                        Schedule My Free Demo <ArrowRight className="w-5 h-5" />
                      </button>
                    </div>
                    <p className="text-center text-sm text-muted-foreground mt-4 flex items-center justify-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      🔒 Your information is secure and never shared.
                    </p>
                  </div>
                </form>

                {/* Trust Badges */}
                <div className="mt-10 pt-6 border-t border-border">
                  <p className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Trusted By</p>
                  <div className="flex flex-wrap justify-center items-center gap-6 text-foreground/70 font-medium">
                    <span className="flex items-center gap-1.5"><Building2 className="w-5 h-5 text-blue-500" /> Hospitals</span>
                    <span className="flex items-center gap-1.5"><Stethoscope className="w-5 h-5 text-emerald-500" /> Clinics</span>
                    <span className="flex items-center gap-1.5"><Pill className="w-5 h-5 text-pink-500" /> Pharmacies</span>
                    <span className="flex items-center gap-1.5"><TestTube className="w-5 h-5 text-teal-500" /> Laboratories</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* What Happens Next? Timeline */}
        <section className="py-20 border-t border-border bg-slate-50 dark:bg-background/50">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-extrabold mb-4">What Happens Next?</h2>
              <p className="text-muted-foreground text-lg">A simple process to get you started on your digital transformation.</p>
            </div>

            <div className="flex flex-col lg:flex-row justify-between items-center lg:items-start relative z-10 max-w-5xl mx-auto gap-8 lg:gap-0">
              {/* Line connector for desktop */}
              <div className="hidden lg:block absolute top-10 left-10 right-10 h-1 bg-border -z-10 rounded-full"></div>
              
              {[
                { step: 1, title: 'Submit Request', icon: <Globe className="w-6 h-6" /> },
                { step: 2, title: 'Our Expert Calls', icon: <Phone className="w-6 h-6" /> },
                { step: 3, title: 'Live Demo', icon: <LayoutDashboard className="w-6 h-6" /> },
                { step: 4, title: 'Trial Setup', icon: <Zap className="w-6 h-6" /> },
                { step: 5, title: 'Go Live', icon: <ShieldCheck className="w-6 h-6" /> }
              ].map((item, idx) => (
                <div key={idx} className="flex flex-col items-center text-center relative w-full lg:w-48 group">
                  <div className="relative mb-4 z-10">
                    <div className="w-20 h-20 rounded-full bg-background border-4 border-primary text-primary flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center shadow-md">
                      {item.step}
                    </div>
                  </div>
                  <h3 className="font-bold text-lg text-foreground">{item.title}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Demo Highlights Section */}
        <section className="py-20 border-t border-border">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-extrabold mb-4">Demo Highlights</h2>
              <p className="text-muted-foreground text-lg">Explore the comprehensive features during your personalized demo.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-6">
              {[
                { name: 'Appointment Booking', icon: <Calendar className="w-8 h-8 text-orange-500" /> },
                { name: 'Patient Registration', icon: <CheckCircle2 className="w-8 h-8 text-emerald-500" /> },
                { name: 'Doctor Dashboard', icon: <Stethoscope className="w-8 h-8 text-blue-500" /> },
                { name: 'OPD/IPD', icon: <Building2 className="w-8 h-8 text-indigo-500" /> },
                { name: 'Digital EMR', icon: <Database className="w-8 h-8 text-purple-500" /> },
                { name: 'Billing & GST', icon: <CreditCard className="w-8 h-8 text-pink-500" /> },
                { name: 'Insurance', icon: <ShieldCheck className="w-8 h-8 text-teal-500" /> },
                { name: 'Laboratory', icon: <TestTube className="w-8 h-8 text-red-500" /> },
                { name: 'Radiology', icon: <HeartPulse className="w-8 h-8 text-rose-500" /> },
                { name: 'Inventory', icon: <Server className="w-8 h-8 text-amber-500" /> },
                { name: 'ABHA Integration', icon: <Zap className="w-8 h-8 text-yellow-500" /> },
                { name: 'Reports & Analytics', icon: <LineChart className="w-8 h-8 text-blue-400" /> },
                { name: 'Patient Mobile App', icon: <Smartphone className="w-8 h-8 text-slate-700 dark:text-slate-300" /> },
                { name: 'WhatsApp Integration', icon: <Globe className="w-8 h-8 text-green-500" /> },
                { name: 'Cloud Backup', icon: <Cloud className="w-8 h-8 text-cyan-500" /> }
              ].map((feature, idx) => (
                <div key={idx} className="bg-card border border-border p-4 sm:p-6 rounded-2xl flex flex-col items-center justify-center text-center gap-3 sm:gap-4 hover:shadow-lg hover:border-primary/50 transition-all hover:-translate-y-1">
                  <div className="p-3 bg-muted rounded-full">
                    {feature.icon}
                  </div>
                  <h4 className="font-semibold text-sm">{feature.name}</h4>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Arogya Sangam & Testimonials */}
        <section className="py-20 border-t border-border bg-slate-50 dark:bg-background/50">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              
              {/* Why Choose */}
              <div>
                <h2 className="text-3xl lg:text-4xl font-extrabold mb-8">Why Choose Arogya Sangam?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    "Cloud Based", "Secure", "Fast Setup", "Mobile Friendly",
                    "Data Migration Support", "99.9% Uptime", "Multi Hospital Support",
                    "24×7 Support", "Automatic Backups", "Indian Healthcare Compliance"
                  ].map((reason, idx) => (
                    <div key={idx} className="flex items-center gap-3 bg-card border border-border p-4 rounded-xl shadow-sm">
                      <div className="bg-primary/10 text-primary rounded-full p-1"><CheckCircle2 className="w-5 h-5" /></div>
                      <span className="font-semibold text-foreground/90">{reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Testimonials */}
              <div>
                <h2 className="text-3xl lg:text-4xl font-extrabold mb-8">Customer Testimonials</h2>
                <div className="space-y-6">
                  
                  <div className="bg-card border border-border p-5 sm:p-8 rounded-3xl shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    <div className="flex gap-1 mb-4 text-amber-500">
                      {'★★★★★'.split('').map((star, i) => <span key={i} className="text-xl">{star}</span>)}
                    </div>
                    <p className="text-lg italic text-foreground/80 font-medium mb-6">
                      "We reduced patient waiting time by 45% after implementing Arogya Sangam HMS."
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xl">C</div>
                      <div>
                        <h4 className="font-bold text-foreground">City Care Hospital</h4>
                      </div>
                    </div>
                  </div>

                  <div className="bg-card border border-border p-5 sm:p-8 rounded-3xl shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                    <div className="flex gap-1 mb-4 text-amber-500">
                      {'★★★★★'.split('').map((star, i) => <span key={i} className="text-xl">{star}</span>)}
                    </div>
                    <p className="text-lg italic text-foreground/80 font-medium mb-6">
                      "Billing and pharmacy are now completely automated. It saved us countless hours of manual work."
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-xl">H</div>
                      <div>
                        <h4 className="font-bold text-foreground">HealthPlus Clinic</h4>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-20 border-t border-border">
          <div className="max-w-3xl mx-auto px-6 lg:px-10 text-center">
            <h2 className="text-3xl lg:text-4xl font-extrabold mb-4">Frequently Asked Questions</h2>
            <p className="text-muted-foreground text-lg mb-12">Everything you need to know about the Arogya Sangam Demo.</p>
            
            <div className="space-y-4 text-left">
              {[
                { q: "How long is the demo?", a: "The demo typically takes 30–45 minutes, tailored to your hospital's specific needs." },
                { q: "Do I need a credit card?", a: "No, absolutely no credit card is required to book or attend the demo." },
                { q: "Can multiple staff join?", a: "Yes, you can invite your doctors, administrators, and IT managers to the same live session." },
                { q: "Will I get a free trial?", a: "Yes, we offer a free trial period after the demo so you can experience the system hands-on." },
                { q: "Can you migrate my old data?", a: "Absolutely. Our onboarding team handles end-to-end data migration from your existing software securely." }
              ].map((faq, idx) => (
                <div key={idx} className="bg-card border border-border p-5 sm:p-6 rounded-2xl hover:shadow-md transition-shadow">
                  <h4 className="font-bold text-base sm:text-lg mb-2 flex items-center justify-between gap-3">
                    <span>{faq.q}</span>
                    <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                  </h4>
                  <p className="text-muted-foreground">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
