import { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

const AddEvent = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    organizer: '',
    venue: '',
    event_date: '',
    year: new Date().getFullYear(),
    department_id: '',
  });
  const [certFile, setCertFile] = useState<File | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchDepartments();
  }, [user, navigate]);

  const fetchDepartments = async () => {
    const { data } = await supabase.from('departments').select('*').order('name');
    if (data) setDepartments(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let certPath = null;
      if (certFile) {
        const certName = `${user!.id}/${Date.now()}_${certFile.name}`;
        const { error: uploadError } = await supabase.storage.from('certificates').upload(certName, certFile);
        if (uploadError) throw uploadError;
        certPath = certName;
      }

      const { error } = await supabase.from('events').insert({
        ...formData,
        certificate_path: certPath,
        uploader: user!.id,
      });

      if (error) throw error;
      toast({ title: 'Success', description: 'Event submitted successfully!' });
      navigate('/my-events');
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle>Submit Event</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><Label>Title *</Label><Input required value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} /></div>
              <div><Label>Description *</Label><Textarea required rows={4} value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} /></div>
              <div><Label>Organizer *</Label><Input required value={formData.organizer} onChange={(e) => setFormData(prev => ({ ...prev, organizer: e.target.value }))} /></div>
              <div><Label>Venue *</Label><Input required value={formData.venue} onChange={(e) => setFormData(prev => ({ ...prev, venue: e.target.value }))} /></div>
              <div><Label>Event Date *</Label><Input type="date" required value={formData.event_date} onChange={(e) => setFormData(prev => ({ ...prev, event_date: e.target.value, year: new Date(e.target.value).getFullYear() }))} /></div>
              <div><Label>Department *</Label>
                <Select required value={formData.department_id} onValueChange={(value) => setFormData(prev => ({ ...prev, department_id: value }))}>
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>{departments.map(dept => <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Certificate (Optional)</Label><Input type="file" accept="application/pdf,image/*" onChange={(e) => setCertFile(e.target.files?.[0] || null)} /></div>
              <Button type="submit" disabled={loading} className="w-full">{loading ? 'Submitting...' : 'Submit Event'}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddEvent;
