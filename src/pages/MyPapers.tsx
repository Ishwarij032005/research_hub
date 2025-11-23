import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const MyPapers = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [papers, setPapers] = useState<any[]>([]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchMyPapers();
  }, [user, navigate]);

  const fetchMyPapers = async () => {
    const { data } = await supabase
      .from('papers')
      .select('*, departments(name)')
      .eq('uploader', user!.id)
      .order('created_at', { ascending: false });
    if (data) setPapers(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Papers</h1>
        <div className="grid gap-6">
          {papers.map(paper => (
            <Card key={paper.id}>
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle>{paper.title}</CardTitle>
                  <Badge variant={paper.status === 'approved' ? 'default' : paper.status === 'pending' ? 'secondary' : 'destructive'}>
                    {paper.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{paper.abstract}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyPapers;
