'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ActivitySquare, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch('http://localhost:3001/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      });
      
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        if (data.user.role === 'SUPER_ADMIN') {
          router.push('/superadmin');
        } else if (data.user.role === 'ADMIN') {
          router.push('/admin');
        } else if (data.user.role === 'RECEPTIONIST') {
          router.push('/reception');
        } else if (data.user.role === 'DOCTOR') {
          router.push('/doctor');
        } else if (data.user.role === 'PATIENT') {
          router.push('/patient');
        } else if (data.user.role === 'PHARMACY') {
          router.push('/pharmacy');
        }
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (error) {
      alert('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md glass-card rounded-3xl p-8 sm:p-10 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full bg-indigo-500/10 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 rounded-full bg-violet-500/10 blur-2xl"></div>

        <div className="relative z-10 flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-tr from-primary to-violet-500 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg shadow-indigo-500/30">
            <ActivitySquare className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-2">Welcome Back</h1>
          <p className="text-slate-500 text-center text-sm">Sign in to access your healthcare workspace.</p>
        </div>

        <form onSubmit={handleLogin} className="relative z-10 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-slate-700 font-medium">Phone Number</Label>
            <Input 
              id="phone" 
              placeholder="Enter your registered number" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-12 px-4 rounded-xl border-slate-200 bg-white/50 focus:bg-white focus:ring-primary/20 transition-all"
              required 
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="otp" className="text-slate-700 font-medium flex justify-between">
              <span>Security OTP</span>
              <span className="text-indigo-500 text-xs font-normal">Use 123456</span>
            </Label>
            <Input 
              id="otp" 
              type="password"
              placeholder="Enter 6-digit OTP" 
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="h-12 px-4 rounded-xl border-slate-200 bg-white/50 focus:bg-white focus:ring-primary/20 transition-all"
              required 
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-medium text-base shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group mt-8"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </Button>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-slate-500 text-sm">
              New to Doctor SaaS?{' '}
              <Link href="/register" className="text-primary font-semibold hover:text-indigo-700 transition-colors">
                Create an account
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
