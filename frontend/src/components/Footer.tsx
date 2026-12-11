"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, PlusSquare, Package, Building2, Headset, ChevronDown, MessageCircle, Mail, Phone, Globe, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function MobileFooter() {
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  
  const toggleAccordion = (section: string) => {
    setOpenAccordion(openAccordion === section ? null : section);
  };

  return (
    <div className="md:hidden flex flex-col gap-4 px-4 py-8 bg-white dark:bg-slate-950 pb-28">
      {/* Top Card */}
      <div className="bg-[#F7FAFA] dark:bg-slate-900 rounded-3xl p-6 relative overflow-hidden flex items-center">
        <div className="flex flex-col gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <img src="/arogyasangam-logo.png" alt="Arogya Sangam Logo" className="h-10 w-auto object-contain" />
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-[240px]">
            Smart technology to simplify hospital operations and deliver better care every single day.
          </p>
        </div>
        {/* Decorative elements on the right (like the building in mockup) */}
        <div className="absolute -right-4 bottom-0 opacity-50 dark:opacity-20 pointer-events-none">
           <Building2 className="w-32 h-32 text-teal-200" />
        </div>
      </div>

      {/* Accordions Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-2 shadow-sm border border-slate-100 dark:border-slate-800">
        {[
          { id: 'product', title: 'Product', desc: 'Features • Modules • Pricing • Resources', icon: Package },
          { id: 'company', title: 'Company', desc: 'About Us • Careers • Blogs', icon: Building2 },
          { id: 'support', title: 'Support', desc: 'Help Center • Contact Us • Privacy Policy • Terms of Service', icon: Headset }
        ].map((sec, idx) => (
          <div key={sec.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0">
            <button onClick={() => toggleAccordion(sec.id)} className="w-full flex items-center justify-between p-4">
               <div className="flex items-center gap-4">
                 <div className="bg-[#E7F7F4] dark:bg-teal-900/30 p-2.5 rounded-2xl text-[#1B8D7A] dark:text-teal-400 shrink-0">
                   <sec.icon className="w-5 h-5" />
                 </div>
                 <div className="text-left">
                   <div className="font-bold text-slate-800 dark:text-white text-[15px] mb-0.5">{sec.title}</div>
                   <div className="text-[11px] text-slate-500 dark:text-slate-400">{sec.desc}</div>
                 </div>
               </div>
               <ChevronDown className={`w-5 h-5 text-[#1B8D7A] transition-transform ${openAccordion === sec.id ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {openAccordion === sec.id && (
                 <motion.div initial={{height: 0}} animate={{height: 'auto'}} exit={{height: 0}} className="overflow-hidden">
                   <ul className="pb-5 px-4 pl-[72px] space-y-3 text-[13px] text-slate-600 dark:text-slate-400 font-medium">
                     {sec.id === 'product' && (
                       <><li><Link href="#">Features</Link></li><li><Link href="#">Modules</Link></li><li><Link href="#">Pricing</Link></li><li><Link href="#">Resources</Link></li></>
                     )}
                     {sec.id === 'company' && (
                       <><li><Link href="#">About Us</Link></li><li><Link href="#">Careers</Link></li><li><Link href="#">Blogs</Link></li></>
                     )}
                     {sec.id === 'support' && (
                       <><li><Link href="#">Help Center</Link></li><li><Link href="#">Contact Us</Link></li><li><Link href="#">Privacy Policy</Link></li><li><Link href="#">Terms of Service</Link></li></>
                     )}
                   </ul>
                 </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Contact Us Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-[#E7F7F4] dark:bg-teal-900/30 p-2.5 rounded-full text-[#1B8D7A] dark:text-teal-400">
            <MessageCircle className="w-5 h-5 fill-current" />
          </div>
          <div className="font-bold text-slate-800 dark:text-white text-[15px]">Contact Us</div>
        </div>

        <div className="flex flex-col gap-5 pl-1">
          <div className="flex flex-col gap-1.5 min-w-0">
             <div className="text-[11px] font-bold text-[#1B8D7A] tracking-wider uppercase">Email</div>
             <div className="flex items-center gap-2 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 font-medium break-all">
               <span className="text-lg leading-none shrink-0">📧</span> info@duocoresoftware.com
             </div>
          </div>
          <div className="flex flex-col gap-1.5 min-w-0">
             <div className="text-[11px] font-bold text-[#1B8D7A] tracking-wider uppercase">Phone</div>
             <div className="flex items-center gap-2 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 font-medium">
               <span className="text-lg leading-none shrink-0">📞</span> +91 99703 59386
             </div>
          </div>
          <div className="flex flex-col gap-1.5 min-w-0">
             <div className="text-[11px] font-bold text-[#1B8D7A] tracking-wider uppercase">Website</div>
             <div className="flex items-center gap-2 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 font-medium break-all">
               <span className="text-lg leading-none shrink-0">🌐</span> www.duocoresoftware.com
             </div>
          </div>
        </div>

        <Link href="/demo">
          <button className="w-full py-4 bg-[#1B8D7A] hover:bg-[#26A69A] text-white font-semibold rounded-[16px] flex items-center justify-center gap-2 transition-all shadow-md shadow-[#1B8D7A]/20">
            <Calendar className="w-5 h-5" /> Book a Free Demo <ArrowRight className="w-4 h-4" />
          </button>
        </Link>
      </div>

      {/* Follow Us Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col gap-4">
        <div className="font-bold text-slate-800 dark:text-white text-[13px]">Follow Us</div>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {[
            { icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>, name: 'Instagram', url: '#', color: 'text-[#E1306C]', hover: 'hover:bg-[#E1306C] hover:text-white hover:border-[#E1306C]' },
            { icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>, name: 'Facebook', url: '#', color: 'text-[#1877F2]', hover: 'hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]' },
            { icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>, name: 'LinkedIn', url: '#', color: 'text-[#0A66C2]', hover: 'hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2]' },
            { icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>, name: 'WhatsApp', url: 'https://wa.me/919970359386', color: 'text-[#25D366]', hover: 'hover:bg-[#25D366] hover:text-white hover:border-[#25D366]' }
          ].map((social, i) => (
            <motion.a 
              key={i}
              href={social.url}
              target={social.name === 'WhatsApp' ? '_blank' : '_self'}
              rel={social.name === 'WhatsApp' ? 'noopener noreferrer' : ''}
              whileHover={{ scale: 1.1 }}
              className={`w-12 h-12 rounded-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center shadow-sm hover:shadow-md transition-colors ${social.color} ${social.hover}`}
              title={social.name}
            >
              {social.icon}
            </motion.a>
          ))}
        </div>
      </div>

      {/* Powered By Card */}
      <div className="bg-[#F7FAFA] dark:bg-slate-900 rounded-3xl p-6 flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#0B1215] flex items-center justify-center p-2 shrink-0">
            <img src="/duocore-logo.png" alt="DuoCore" className="w-full h-full object-contain" />
          </div>
          <div>
             <div className="text-[10px] text-slate-500 font-medium">Powered by</div>
             <div className="text-[13px] font-bold text-slate-900 dark:text-white leading-tight mt-0.5">DUOCORE SOFTWARE</div>
             <div className="text-[10px] text-slate-500 font-medium mt-0.5">Building Intelligent Software for Healthcare</div>
             <a href="https://www.duocoresoftware.com" target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-[#1B8D7A] mt-1 block">www.duocoresoftware.com</a>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-[11px] font-medium text-slate-500 border-t border-slate-200 dark:border-slate-800 pt-5">
          <Link href="#">Privacy Policy</Link>
          <span className="w-1 h-1 rounded-full bg-[#1B8D7A]"></span>
          <Link href="#">Terms</Link>
          <span className="w-1 h-1 rounded-full bg-[#1B8D7A]"></span>
          <Link href="#">Cookies</Link>
        </div>
        
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-500 pt-2">
          <span>© 2026 Arogya Sangam HMS</span>
          <span>Made with <Heart className="w-3 h-3 text-red-500 inline fill-red-500 mx-1" /> in India</span>
        </div>
      </div>
    </div>
  );
}

export default function Footer() {
  return (
    <>
      <MobileFooter />
      <footer className="hidden md:block relative w-full text-muted-foreground font-sans mt-auto bg-slate-50 dark:bg-background border-t border-border">
      {/* Ready to Digitize Your Hospital? */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-16 lg:py-20 border-b border-black/5">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 bg-card p-8 lg:p-12 rounded-[2rem] shadow-sm border border-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
          
          <div className="relative z-10 max-w-2xl text-center lg:text-left">
            <h2 className="text-3xl lg:text-4xl font-extrabold text-card-foreground mb-4 leading-tight">
              Ready to Digitize Your Hospital?
            </h2>
            <p className="text-lg text-muted-foreground mb-0">
              Transform your healthcare operations with Arogya Sangam HMS.<br className="hidden lg:block"/>
              Book a free demo today and experience the future of healthcare.
            </p>
          </div>
          
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
            <Link href="/register" className="w-full sm:w-auto">
               <button className="w-full sm:w-auto px-8 py-3.5 bg-[#1B8D7A] hover:bg-[#26A69A] text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-[#1B8D7A]/20 whitespace-nowrap">
                 Start Free Trial
               </button>
            </Link>
            <Link href="/demo" className="w-full sm:w-auto">
               <button className="w-full sm:w-auto px-8 py-3.5 bg-background text-foreground border border-border hover:border-primary hover:text-primary hover:bg-primary/5 font-semibold rounded-xl transition-all hover:-translate-y-0.5 whitespace-nowrap">
                 Book a Demo
               </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
        
        {/* Links Columns */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-[#1B8D7A] p-2 rounded-xl text-white">
                <PlusSquare className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold leading-none text-foreground">Arogya Sangam</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground font-medium leading-relaxed mb-6">
              Hospital Management System
            </p>
            
            <div className="mt-auto pt-6 border-t border-black/5">
              <div className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Powered by</div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-black flex items-center justify-center p-1.5 shadow-md shrink-0">
                  <img src="/duocore-logo.png" alt="DuoCore Software" className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-foreground leading-none mb-1">DUOCORE SOFTWARE</div>
                  <div className="text-[10px] text-muted-foreground font-medium mb-1">Building Intelligent Software for Healthcare</div>
                  <a href="https://www.duocoresoftware.com" target="_blank" rel="noopener noreferrer" className="text-[11px] font-semibold text-[#1B8D7A] hover:text-[#26A69A] transition-colors block">www.duocoresoftware.com</a>
                </div>
              </div>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-bold text-foreground mb-6">Product</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Features</Link></li>
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Modules</Link></li>
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Pricing</Link></li>
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Resources</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold text-foreground mb-6">Company</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">About Us</Link></li>
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Careers</Link></li>
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Blogs</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-foreground mb-6">Support</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Help Center</Link></li>
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Contact Us</Link></li>
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-[#1B8D7A] transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        {/* Contact Card */}
        <div className="lg:col-span-4">
          <div className="bg-card/60 backdrop-blur-md p-8 rounded-3xl border border-border shadow-xl shadow-slate-200/50 dark:shadow-none flex flex-col gap-6 relative overflow-hidden">
             <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#E7F7F4] dark:bg-primary/10 rounded-full blur-2xl"></div>
             
             <h3 className="text-xl font-bold text-foreground relative z-10">Contact Us</h3>
             
             <div className="flex flex-col gap-4 relative z-10">
                <div>
                 <div className="text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Email</div>
                 <a href="mailto:info@duocoresoftware.com" className="flex items-center gap-2 text-[15px] font-medium text-foreground/80 hover:text-primary transition-colors">
                   <span className="text-lg">📧</span> info@duocoresoftware.com
                 </a>
               </div>
                <div>
                 <div className="text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Phone</div>
                 <a href="tel:+919970359386" className="flex items-center gap-2 text-[15px] font-medium text-foreground/80 hover:text-primary transition-colors">
                   <span className="text-lg">📞</span> +91 99703 59386
                 </a>
               </div>
                <div>
                 <div className="text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Website</div>
                 <a href="https://www.duocoresoftware.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[15px] font-medium text-foreground/80 hover:text-primary transition-colors">
                   <span className="text-lg">🌐</span> www.duocoresoftware.com
                 </a>
               </div>
             </div>

             <Link href="/demo" className="relative z-10 mt-2">
               <button className="w-full py-3.5 bg-foreground hover:bg-primary text-background hover:text-primary-foreground font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5">
                 Book a Free Demo <ArrowRight className="h-4 w-4" />
               </button>
             </Link>

             <div className="mt-4 pt-6 border-t border-black/5 relative z-10">
               <div className="text-xs text-slate-400 font-semibold mb-4 uppercase tracking-wider">Follow Us</div>
               <div className="flex items-center gap-3">
                 {[
                   { icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>, name: 'Instagram', url: '#', color: 'text-[#E1306C]', hover: 'hover:bg-[#E1306C] hover:text-white hover:border-[#E1306C]' },
                   { icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>, name: 'Facebook', url: '#', color: 'text-[#1877F2]', hover: 'hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]' },
                   { icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>, name: 'LinkedIn', url: '#', color: 'text-[#0A66C2]', hover: 'hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2]' },
                   { icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>, name: 'WhatsApp', url: 'https://wa.me/919970359386', color: 'text-[#25D366]', hover: 'hover:bg-[#25D366] hover:text-white hover:border-[#25D366]' }
                 ].map((social, i) => (
                   <motion.a 
                     key={i}
                     href={social.url}
                     target={social.name === 'WhatsApp' ? '_blank' : '_self'}
                     rel={social.name === 'WhatsApp' ? 'noopener noreferrer' : ''}
                     whileHover={{ scale: 1.1 }}
                     className={`w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center shadow-sm hover:shadow-md transition-colors backdrop-blur-sm ${social.color} ${social.hover}`}
                     title={social.name}
                   >
                     {social.icon}
                   </motion.a>
                 ))}
               </div>
             </div>
          </div>
        </div>
      </div>



      {/* Final Bottom Strip */}
      <div className="border-t border-border bg-slate-50/50 dark:bg-background">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>© 2026 Arogya Sangam HMS</span>
            <span className="hidden md:inline-block w-1 h-1 rounded-full bg-border"></span>
            <span>Powered by DuoCore Software</span>
          </div>
          
          <div className="flex items-center gap-4 lg:gap-6">
            <Link href="#" className="hover:text-[#1B8D7A] transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-[#1B8D7A] transition-colors">Terms</Link>
            <Link href="#" className="hover:text-[#1B8D7A] transition-colors">Cookies</Link>
          </div>
          
          <div className="flex items-center gap-1.5">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 inline-block" /> in India
          </div>
        </div>
      </div>
      </footer>

      {/* Floating WhatsApp Button (Global) */}
      <div className="fixed bottom-[80px] md:bottom-6 right-4 md:right-6 z-50 flex items-center group">
        <div className="absolute right-full mr-4 bg-background px-3 py-2 rounded-lg text-sm font-semibold text-foreground shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-border opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none before:content-[''] before:absolute before:right-[-6px] before:top-1/2 before:-translate-y-1/2 before:border-t-[6px] before:border-t-transparent before:border-b-[6px] before:border-b-transparent before:border-l-[6px] before:border-l-background">
          <div className="text-xs text-muted-foreground font-semibold mb-0.5">Need Help?</div>
          <div className="text-[13px]">Chat with us</div>
        </div>
        <a 
          href="https://wa.me/919970359386" 
          target="_blank" 
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="w-11 h-11 md:w-[60px] md:h-[60px] bg-[#25D366] rounded-full flex items-center justify-center text-white shadow-lg shadow-[#25D366]/30 hover:shadow-xl hover:shadow-[#25D366]/40 transition-all hover:scale-110 relative"
        >
          {/* Custom pulse animation element */}
          <div className="absolute inset-0 rounded-full bg-[#25D366] opacity-75 animate-[ping_3s_ease-in-out_infinite]"></div>
          <svg className="relative z-10 w-5 h-5 md:w-6 md:h-6" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
        </a>
      </div>
    </>
  );
}
