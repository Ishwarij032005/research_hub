import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

interface Event {
  id: string;
  title: string;
  description: string;
  organizer: string;
  venue: string;
  event_date: string;
  year: number;
  departments: { name: string } | null;
}

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [departments, setDepartments] = useState<any[]>([]);
  const [years, setYears] = useState<number[]>([]);

  useEffect(() => {
    fetchDepartments();
    fetchEvents();
  }, [selectedDept, selectedYear]);

  const fetchDepartments = async () => {
    const { data } = await supabase.from('departments').select('*').order('name');
    if (data) setDepartments(data);
  };

  const fetchEvents = async () => {
    setLoading(true);
    let query = supabase
      .from('events')
      .select('*, departments(name)')
      .eq('status', 'approved')
      .order('event_date', { ascending: false });

    if (selectedDept !== 'all') {
      query = query.eq('department_id', selectedDept);
    }

    if (selectedYear !== 'all') {
      query = query.eq('year', parseInt(selectedYear));
    }

    const { data } = await query;
    if (data) {
      setEvents(data as any);
      const uniqueYears = Array.from(new Set(data.map(e => e.year))).sort((a, b) => b - a);
      setYears(uniqueYears);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Academic Events</h1>
          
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
          <div className="text-center py-12">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">No events found</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {events.map(event => (
              <Card key={event.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{event.title}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {format(new Date(event.event_date), 'MMMM d, yyyy')}
                      </CardDescription>
                    </div>
                    {event.departments && (
                      <Badge variant="outline">{event.departments.name}</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">{event.description}</p>
                    <div className="text-sm">
                      <span className="font-semibold">Organizer: </span>
                      {event.organizer}
                    </div>
                    <div className="text-sm">
                      <span className="font-semibold">Venue: </span>
                      {event.venue}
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

export default Events;
