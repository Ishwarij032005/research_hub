import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { ExternalLink, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Paper {
  id: string;
  title: string;
  abstract: string;
  summary: string | null;
  authors: string[];
  year: number;
  publication_type: string;
  conference: string | null;
  journal: string | null;
  doi: string | null;
  external_link: string | null;
  pdf_path: string | null;
  departments: { name: string } | null;
}

const Papers = () => {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [departments, setDepartments] = useState<any[]>([]);
  const [years, setYears] = useState<number[]>([]);

  useEffect(() => {
    fetchDepartments();
    fetchPapers();
  }, [selectedDept, selectedYear]);

  const fetchDepartments = async () => {
    const { data } = await supabase.from('departments').select('*').order('name');
    if (data) setDepartments(data);
  };

  const fetchPapers = async () => {
    setLoading(true);
    let query = supabase
      .from('papers')
      .select('*, departments(name)')
      .eq('status', 'approved')
      .order('year', { ascending: false });

    if (selectedDept !== 'all') {
      query = query.eq('department_id', selectedDept);
    }

    if (selectedYear !== 'all') {
      query = query.eq('year', parseInt(selectedYear));
    }

    const { data } = await query;
    if (data) {
      setPapers(data as any);
      const uniqueYears = Array.from(new Set(data.map(p => p.year))).sort((a, b) => b - a);
      setYears(uniqueYears);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Research Papers</h1>
          
          <div className="flex flex-wrap gap-4">
            <Select value={selectedDept} onValueChange={setSelectedDept}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Years" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years.map(year => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading papers...</div>
        ) : papers.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">No papers found</div>
        ) : (
          <div className="grid gap-6">
            {papers.map(paper => (
              <Card key={paper.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{paper.title}</CardTitle>
                      <CardDescription>
                        {paper.authors.join(', ')} • {paper.year}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="secondary">{paper.publication_type}</Badge>
                      {paper.departments && (
                        <Badge variant="outline">{paper.departments.name}</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {paper.summary && (
                      <div>
                        <h4 className="font-semibold mb-1 text-sm">Summary</h4>
                        <p className="text-sm text-muted-foreground">{paper.summary}</p>
                      </div>
                    )}
                    
                    <div>
                      <h4 className="font-semibold mb-1 text-sm">Abstract</h4>
                      <p className="text-sm text-muted-foreground">{paper.abstract}</p>
                    </div>

                    {(paper.conference || paper.journal) && (
                      <div className="text-sm">
                        <span className="font-semibold">Published in: </span>
                        {paper.conference || paper.journal}
                      </div>
                    )}

                    <div className="flex gap-2">
                      {paper.doi && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            DOI
                          </a>
                        </Button>
                      )}
                      {paper.external_link && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={paper.external_link} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Link
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Papers;
