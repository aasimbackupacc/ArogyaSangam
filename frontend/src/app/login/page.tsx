'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Clock,
  AlertTriangle,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPhone = searchParams.get('phone') || '';
  const isExistingAccountNotice = searchParams.get('existing') === '1';
  const [phone, setPhone] = useState(initialPhone);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState<'PENDING_APPROVAL' | 'REJECTED' | 'INVALID' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const redirectParam = searchParams.get('redirect');
  const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//') ? redirectParam : '';
  const registerHref = safeRedirect ? `/register?role=PATIENT&redirect=${encodeURIComponent(safeRedirect)}` : '/register';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorStatus(null);
    setErrorMessage('');
    
    try {
      // Mapping password to otp for backend compatibility
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp: password }),
      });
      
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        const routes: Record<string, string> = {
          'SUPER_ADMIN': '/superadmin',
          'ADMIN': '/admin',
          'RECEPTIONIST': '/reception',
          'DOCTOR': '/doctor',
          'PATIENT': '/patient',
          'PHARMACY': '/pharmacy',
          'LABORATORY': '/laboratory',
          'RADIOLOGY': '/radiology'
        };
        
        if (safeRedirect && data.user.role === 'PATIENT') {
          router.push(safeRedirect);
        } else {
          router.push(routes[data.user.role] || '/');
        }
      } else {
        const msg = data.message || 'Login failed';
        setErrorMessage(msg);
        if (typeof msg === 'string' && (msg.toLowerCase().includes('pending approval') || msg.toLowerCase().includes('waiting for approval'))) {
          setErrorStatus('PENDING_APPROVAL');
        } else if (typeof msg === 'string' && msg.toLowerCase().includes('rejected')) {
          setErrorStatus('REJECTED');
        } else {
          setErrorStatus('INVALID');
        }
      }
    } catch (error) {
      setErrorMessage('Network error connecting to authentication server.');
      setErrorStatus('INVALID');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-end p-4 sm:p-8 lg:p-24 relative overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src="/Arogyasangam-loginvideo.mp4" type="video/mp4" />
      </video>

      {/* Background Overlay for better readability */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"></div>

      <div className="w-full max-w-[480px] relative z-10">
        
        {/* Login Card */}
        <div className="w-full bg-white rounded-[2rem] shadow-2xl p-6 sm:p-10 relative">
          
          <Link href="/" className="inline-flex sm:absolute sm:top-6 sm:left-6 p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors mb-2 sm:mb-0" title="Back to Home" aria-label="Back to Home">
            <ArrowLeft className="w-5 h-5" />
          </Link>

          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Welcome Back!</h2>
            <p className="text-slate-500 text-sm">Sign in to continue to your account</p>
          </div>

          {/* Existing Number Redirect Notice */}
          {isExistingAccountNotice && !errorStatus && (
            <div className="mb-6 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2.5 shadow-sm animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>This mobile number already exists. Please log in with your mobile number and 4-digit PIN.</span>
            </div>
          )}

          {/* Pending Approval Notice */}
          {errorStatus === 'PENDING_APPROVAL' && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-900 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 mt-0.5 text-amber-600">
                  <Clock className="w-4 h-4 animate-pulse" />
                </div>
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <h4 className="font-bold text-xs sm:text-sm text-amber-950">Waiting for Super Admin Approval</h4>
                    <span className="text-[9px] uppercase font-black px-2 py-0.5 rounded-full bg-amber-200 text-amber-800 tracking-wider shrink-0">
                      Pending
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed font-medium">
                    Your registration request has been submitted and is waiting for review and approval by the Super Admin. You will be able to log in as soon as your account is approved.
                  </p>
                  <div className="text-[11px] text-amber-700 pt-1.5 border-t border-amber-200/60 font-medium">
                    Need immediate access? Contact Super Admin at <span className="font-semibold underline">support@arogyasangam.in</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Rejected Notice */}
          {errorStatus === 'REJECTED' && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center shrink-0 mt-0.5 text-rose-600">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="space-y-1 flex-1">
                  <h4 className="font-bold text-xs sm:text-sm text-rose-950">Registration Declined</h4>
                  <p className="text-xs text-rose-800 leading-relaxed font-medium">
                    {errorMessage}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* General Error Notice */}
          {errorStatus === 'INVALID' && (
            <div className="mb-6 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2.5 shadow-sm animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Mobile Number */}
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium text-sm">Mobile Number</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-slate-400" />
                </div>
                <Input 
                  type="tel"
                  placeholder="Enter your registered number" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-12 pl-11 pr-4 rounded-xl border-slate-200 bg-white focus:bg-white focus:ring-[#6B32F7]/20 focus:border-[#6B32F7] transition-all text-sm"
                  required 
                />
              </div>
            </div>

            {/* Password / PIN */}
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium text-sm">Password / 4-Digit PIN</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <Input 
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password or 4-digit PIN" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 pl-11 pr-12 rounded-xl border-slate-200 bg-white focus:bg-white focus:ring-[#6B32F7]/20 focus:border-[#6B32F7] transition-all text-sm"
                  required 
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex flex-wrap items-center justify-between gap-2 mt-6">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input type="checkbox" className="peer sr-only" defaultChecked />
                  <div className="w-5 h-5 border-2 border-slate-300 rounded bg-white peer-checked:bg-[#6B32F7] peer-checked:border-[#6B32F7] transition-all"></div>
                  <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">Remember Me</span>
              </label>
              <Link href="#" className="text-sm font-semibold text-[#6B32F7] hover:text-indigo-800 transition-colors">
                Forgot Password?
              </Link>
            </div>

            {/* Sign In Button */}
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#6B32F7] hover:bg-[#5824DB] text-white font-medium text-base shadow-lg shadow-[#6B32F7]/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group mt-6"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            </Button>

            {/* Divider */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-slate-400">or continue with</span>
              </div>
            </div>

            {/* Social Logins */}
            <div className="grid grid-cols-2 gap-4">
              <Button type="button" variant="outline" className="h-11 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Google
              </Button>
              <Button type="button" variant="outline" className="h-11 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm">
                <svg className="w-5 h-5 mr-2" viewBox="0 0 21 21">
                  <path fill="#f25022" d="M1 1h9v9H1z"/>
                  <path fill="#00a4ef" d="M1 11h9v9H1z"/>
                  <path fill="#7fba00" d="M11 1h9v9h-9z"/>
                  <path fill="#ffb900" d="M11 11h9v9h-9z"/>
                </svg>
                Microsoft
              </Button>
            </div>

            {/* Footer */}
            <div className="mt-8 text-center">
              <p className="text-slate-500 text-sm">
                Don't have an account?{' '}
                <Link href={registerHref} className="text-[#6B32F7] font-semibold hover:text-indigo-800 transition-colors">
                  Sign Up
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50" />}>
      <LoginContent />
    </Suspense>
  );
}
