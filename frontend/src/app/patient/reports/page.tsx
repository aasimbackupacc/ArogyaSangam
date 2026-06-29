'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { 
  Download, 
  Search, 
  Calendar, 
  Stethoscope, 
  FlaskConical, 
  AlertCircle,
  CheckCircle,
  Eye,
  Building
} from 'lucide-react';

export default function PatientLabReports() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const res = await fetch('http://localhost:3001/patient/lab-reports', { headers });
      if (res.ok) {
        setReports(await res.json());
      } else {
        toast.error('Failed to fetch lab reports');
      }
    } catch (e) {
      toast.error('Network error while loading reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const viewReport = (url: string) => {
    window.open(url, '_blank');
  };

  const downloadReport = async (url: string, filename: string) => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Lab report downloaded');
    } catch (e) {
      toast.error('Failed to download lab report');
    }
  };

  const filteredReports = reports.filter((rep: any) => {
    const doctorName = rep.prescription?.doctor?.name?.toLowerCase() || '';
    const labName = rep.labTenant?.name?.toLowerCase() || '';
    const query = searchQuery.toLowerCase();
    
    return doctorName.includes(query) || labName.includes(query);
  });

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center flex-col gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        <p className="text-slate-500 font-medium animate-pulse">Loading your lab reports...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 px-4 pb-12">
      {/* Header and Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <FlaskConical className="w-8 h-8 text-teal-600" />
            Lab Reports
          </h1>
          <p className="text-slate-500 mt-1">View and download your completed laboratory test results.</p>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            className="pl-10 pr-4 py-2 border-slate-200 focus:border-teal-400 focus:ring-teal-400/20 bg-white/80 backdrop-blur-sm shadow-inner rounded-xl"
            placeholder="Search by doctor or laboratory..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Main Content */}
      {filteredReports.length === 0 ? (
        <Card className="border-0 shadow-lg shadow-slate-200/50 bg-white/80 backdrop-blur-sm rounded-2xl p-12 text-center">
          <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
            <div className="h-16 w-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 shadow-inner mb-4">
              <AlertCircle className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No lab reports found</h3>
            <p className="text-slate-500 mt-2 text-sm">
              {searchQuery ? "No reports match your search criteria. Try a different query." : "You do not have any lab reports uploaded yet. Once a partner laboratory completes and uploads your test results, they will appear here."}
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredReports.map((rep: any) => {
            const formattedDate = format(new Date(rep.uploadedAt), 'MMM dd, yyyy');
            const prescription = rep.prescription;
            
            return (
              <Card 
                key={rep.id} 
                className="border-0 shadow-md shadow-slate-200/40 hover:shadow-lg hover:shadow-slate-200/60 transition-all duration-300 rounded-2xl bg-white overflow-hidden"
              >
                {/* Card Header Section */}
                <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 bg-gradient-to-r from-teal-50/20 via-white to-transparent">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 bg-teal-100/60 text-teal-700 rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                      <FlaskConical className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-bold text-slate-800">{rep.fileName}</h2>
                        <span className="text-xs px-2.5 py-0.5 font-semibold text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-full flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-emerald-600" /> Verified Report
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> Uploaded on {formattedDate}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Building className="w-3.5 h-3.5 text-slate-400" /> Lab: {rep.labTenant?.name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 w-full md:w-auto self-stretch md:self-auto">
                    <Button 
                      variant="outline" 
                      onClick={() => viewReport(rep.fileUrl)}
                      className="flex-1 md:flex-initial gap-2 text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50 rounded-xl h-10 text-sm"
                    >
                      <Eye className="w-4 h-4" /> View Report
                    </Button>
                    <Button 
                      onClick={() => downloadReport(rep.fileUrl, rep.fileName)}
                      className="flex-1 md:flex-initial bg-teal-600 hover:bg-teal-700 text-white gap-2 font-semibold shadow-md rounded-xl h-10 text-sm transition-all hover:scale-105 active:scale-95"
                    >
                      <Download className="w-4 h-4" /> Download PDF
                    </Button>
                  </div>
                </div>

                {/* Report Info Details */}
                <div className="p-6 md:p-8 space-y-4 bg-slate-50/10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Stethoscope className="w-4 h-4 text-slate-400" /> Issued By Doctor
                      </h4>
                      <p className="text-slate-800 font-semibold text-base">Dr. {prescription?.doctor?.name}</p>
                      <p className="text-slate-500 text-xs font-medium">{prescription?.doctor?.specialization}</p>
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <FlaskConical className="w-4 h-4 text-slate-400" /> Prescribed Tests
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {prescription?.tests?.map((test: any) => (
                          <span 
                            key={test.id} 
                            className="inline-flex items-center text-xs px-2.5 py-1 rounded-md border font-medium bg-blue-50 text-blue-700 border-blue-200"
                          >
                            {test.testName}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
