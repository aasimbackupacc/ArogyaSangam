'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, ShieldCheck, ShieldAlert, FileText } from 'lucide-react';

export default function PatientConsentsPage() {
  const [consents, setConsents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Hardcoded for sandbox demo
  const MOCK_ABHA = '91-1234-5678-9012';

  const fetchConsents = async () => {
    try {
      // In a real app, use the authenticated user's token
      const res = await fetch(`/api/phr/consents/${MOCK_ABHA}`);
      if (res.ok) {
        setConsents(await res.json());
      }
    } catch (e) {
      toast.error('Failed to fetch consent requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsents();
  }, []);

  const handleAction = async (consentId: string, action: 'approve' | 'deny') => {
    setProcessingId(consentId);
    try {
      const res = await fetch(`/api/phr/consents/${consentId}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: action === 'approve' ? JSON.stringify({ linkedRecords: ['RX-123'] }) : '{}'
      });

      if (res.ok) {
        toast.success(`Consent ${action === 'approve' ? 'Approved' : 'Denied'} successfully`);
        setConsents(consents.filter(c => c.id !== consentId));
      } else {
        toast.error(`Failed to ${action} consent`);
      }
    } catch (e) {
      toast.error('Network Error');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
        <span className="text-slate-500 font-medium">Loading consent requests…</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-teal-100 p-2.5 rounded-xl">
          <ShieldCheck className="w-6 h-6 text-teal-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Consent Management (PHR)</h1>
          <p className="text-slate-500">Approve or deny requests from doctors to view your health records.</p>
        </div>
      </div>

      {consents.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">No Pending Requests</h3>
            <p className="text-slate-500">You do not have any pending consent requests from doctors.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {consents.map((consent) => (
            <Card key={consent.id} className="border-l-4 border-l-amber-500 shadow-sm">
              <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                      PENDING ACTION
                    </span>
                    <span className="text-slate-400 text-sm">{new Date(consent.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Data Access Request</h3>
                  <p className="text-slate-600 mt-1">
                    <span className="font-semibold text-slate-800">{consent.requester.name}</span> is requesting access to your health records.
                  </p>
                  
                  <div className="mt-3 flex gap-4 text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div>
                      <span className="block text-[11px] uppercase tracking-wide font-semibold text-slate-400">Purpose</span>
                      <span className="font-medium text-slate-700">{consent.purpose.text}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] uppercase tracking-wide font-semibold text-slate-400">Requested Types</span>
                      <span className="font-medium text-slate-700 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-teal-600" />
                        {consent.hiTypes.join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col gap-3 shrink-0">
                  <Button 
                    onClick={() => handleAction(consent.id, 'approve')}
                    disabled={processingId === consent.id}
                    className="bg-teal-600 hover:bg-teal-700 text-white w-full sm:w-32"
                  >
                    {processingId === consent.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Approve'}
                  </Button>
                  <Button 
                    onClick={() => handleAction(consent.id, 'deny')}
                    disabled={processingId === consent.id}
                    variant="outline" 
                    className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 w-full sm:w-32"
                  >
                    Deny
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
