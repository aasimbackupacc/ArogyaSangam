import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface AbhaVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (abhaNumber: string) => void;
}

export function AbhaVerificationModal({ isOpen, onClose, onSuccess }: AbhaVerificationModalProps) {
  const [step, setStep] = useState<'ENTER_ABHA' | 'ENTER_OTP'>('ENTER_ABHA');
  const [abhaNumber, setAbhaNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleInitiateAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!abhaNumber.trim()) {
      toast.error('Please enter a valid ABHA Number');
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await fetch('http://localhost:3001/abdm/init-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ abhaNumber }),
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success('OTP sent to your registered mobile number!');
        setStep('ENTER_OTP');
      } else {
        toast.error(data.error || 'Failed to initiate ABHA link');
      }
    } catch (error) {
      toast.error('Network error during ABHA init');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error('Please enter the OTP');
      return;
    }

    setIsLoading(true);
    try {
      // In a real flow, this calls the confirm API to verify the OTP.
      // Mocking success here as M1 webhook integration takes time.
      setTimeout(() => {
        toast.success('ABHA Account successfully linked!');
        onSuccess(abhaNumber);
        onClose();
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      toast.error('Failed to verify OTP');
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-center text-slate-800">
            {step === 'ENTER_ABHA' ? 'Link ABHA Account' : 'Verify OTP'}
          </DialogTitle>
        </DialogHeader>

        {step === 'ENTER_ABHA' && (
          <form onSubmit={handleInitiateAuth} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="abha">Enter your 14-digit ABHA Number</Label>
              <Input
                id="abha"
                placeholder="e.g. 91-1234-5678-9012"
                value={abhaNumber}
                onChange={(e) => setAbhaNumber(e.target.value)}
                className="text-center font-mono tracking-widest"
              />
            </div>
            <p className="text-xs text-slate-500 text-center px-4">
              By proceeding, you consent to sharing your ABHA details with our HMIS.
            </p>
            <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600" disabled={isLoading}>
              {isLoading ? 'Initiating...' : 'Send OTP'}
            </Button>
          </form>
        )}

        {step === 'ENTER_OTP' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="otp">Enter the 6-digit OTP sent to your phone</Label>
              <Input
                id="otp"
                placeholder="------"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="text-center text-2xl font-mono tracking-widest"
              />
            </div>
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
              {isLoading ? 'Verifying...' : 'Verify & Link'}
            </Button>
            <Button type="button" variant="ghost" className="w-full" onClick={() => setStep('ENTER_ABHA')} disabled={isLoading}>
              Back
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
