'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Search } from 'lucide-react';

export default function DoctorLaboratories() {
  const [laboratories, setLaboratories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLaboratories = async () => {
    try {
      const res = await fetch('http://localhost:3001/doctor/laboratories', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setLaboratories(await res.json());
      }
    } catch (e) {
      toast.error('Failed to load laboratories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLaboratories();
  }, []);

  const toggleShortlist = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:3001/doctor/laboratories/${id}/toggle`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Shortlist updated');
        fetchLaboratories();
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const filteredLaboratories = laboratories.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (l.address && l.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const shortlisted = filteredLaboratories.filter(l => l.isShortlisted);
  const others = filteredLaboratories.filter(l => !l.isShortlisted);

  const renderTable = (data: any[], emptyMessage: string) => (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Laboratory Name</TableHead>
            <TableHead>Address</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow><TableCell colSpan={3} className="text-center py-8 text-slate-500">{emptyMessage}</TableCell></TableRow>
          ) : (
            data.map(l => (
              <TableRow key={l.id}>
                <TableCell className="font-medium text-slate-900">{l.name}</TableCell>
                <TableCell className="text-slate-500">{l.address || '-'}</TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant={l.isShortlisted ? "default" : "outline"} 
                    onClick={() => toggleShortlist(l.id)}
                    className={l.isShortlisted ? "bg-indigo-600 hover:bg-indigo-700" : ""}
                  >
                    {l.isShortlisted ? 'Shortlisted' : 'Add to Shortlist'}
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Laboratories</h1>
        <p className="text-slate-500 mt-2">Manage your shortlisted partner laboratories</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <Input 
          placeholder="Search laboratories by name or address..." 
          className="pl-10 h-12 text-base"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading laboratories...</div>
      ) : (
        <>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-900 border-b pb-2">My Shortlist</h2>
            {renderTable(shortlisted, searchQuery ? "No shortlisted laboratories match your search." : "You haven't shortlisted any laboratories yet.")}
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-900 border-b pb-2">Other Available Laboratories</h2>
            {renderTable(others, searchQuery ? "No other laboratories match your search." : "No other laboratories available.")}
          </div>
        </>
      )}
    </div>
  );
}
