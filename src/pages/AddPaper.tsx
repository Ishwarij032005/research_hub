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
import { Loader2 } from 'lucide-react';

const AddPaper = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [departments, setDepartments] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    summary: '',
    authors: '',
    guide: '',
    department_id: '',
    year: new Date().getFullYear(),
    publication_type: 'journal',
    conference: '',
    journal: '',
    doi: '',
    external_link: '',
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);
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

  const handleGenerateSummary = async () => {
    if (!formData.abstract) {
      toast({ title: 'Error', description: 'Please enter an abstract first', variant: 'destructive' });
      return;
    }
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-summary', {
        body: { abstract: formData.abstract }
      });
      if (error) throw error;
      setFormData(prev => ({ ...prev, summary: data.summary }));
      toast({ title: 'Success', description: 'Summary generated!' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let pdfPath = null;
      let certPath = null;

      if (pdfFile) {
        const pdfName = `${user!.id}/${Date.now()}_${pdfFile.name}`;
        const { error: uploadError } = await supabase.storage.from('papers').upload(pdfName, pdfFile);
        if (uploadError) throw uploadError;
        pdfPath = pdfName;
      }

      if (certFile) {
        const certName = `${user!.id}/${Date.now()}_${certFile.name}`;
        const { error: uploadError } = await supabase.storage.from('certificates').upload(certName, certFile);
        if (uploadError) throw uploadError;
        certPath = certName;
      }

      const { error } = await supabase.from('papers').insert({
        ...formData,
        authors: formData.authors.split(',').map(a => a.trim()),
        pdf_path: pdfPath,
        certificate_path: certPath,
        uploader: user!.id,
      });

      if (error) throw error;

      toast({ title: 'Success', description: 'Paper submitted successfully!' });
      navigate('/my-papers');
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
            <CardTitle>Submit Research Paper</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input id="title" required value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="abstract">Abstract *</Label>
                <Textarea id="abstract" required rows={4} value={formData.abstract} onChange={(e) => setFormData(prev => ({ ...prev, abstract: e.target.value }))} />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <Label htmlFor="summary">AI Summary</Label>
                  <Button type="button" size="sm" onClick={handleGenerateSummary} disabled={generating}>
                    {generating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Generate Summary
                  </Button>
                </div>
                <Textarea id="summary" rows={3} value={formData.summary} onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="authors">Authors (comma separated) *</Label>
                <Input id="authors" required value={formData.authors} onChange={(e) => setFormData(prev => ({ ...prev, authors: e.target.value }))} />
              </div>
              <div>
                <Label htmlFor="department">Department *</Label>
                <Select required value={formData.department_id} onValueChange={(value) => setFormData(prev => ({ ...prev, department_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(dept => (
                      <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="pdf">PDF File *</Label>
                <Input id="pdf" type="file" accept="application/pdf" required onChange={(e) => setPdfFile(e.target.files?.[0] || null)} />
              </div>
              <div>
                <Label htmlFor="cert">Certificate (Optional)</Label>
                <Input id="cert" type="file" accept="application/pdf,image/*" onChange={(e) => setCertFile(e.target.files?.[0] || null)} />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Submitting...' : 'Submit Paper'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddPaper;
