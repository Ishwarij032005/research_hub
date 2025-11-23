import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, Users, CheckCircle, XCircle, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalPapers: 0,
    totalEvents: 0,
    pendingPapers: 0,
    pendingEvents: 0,
    approvedPapers: 0,
    approvedEvents: 0,
  });

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/auth');
      } else if (profile?.role !== 'admin') {
        navigate('/dashboard');
      } else {
        fetchStats();
      }
    }
  }, [user, profile, loading, navigate]);

  const fetchStats = async () => {
    const { count: totalPapers } = await supabase.from('papers').select('*', { count: 'exact', head: true });
    const { count: totalEvents } = await supabase.from('events').select('*', { count: 'exact', head: true });
    const { count: pendingPapers } = await supabase.from('papers').select('*', { count: 'exact', head: true }).eq('status', 'pending');
    const { count: pendingEvents } = await supabase.from('events').select('*', { count: 'exact', head: true }).eq('status', 'pending');
    const { count: approvedPapers } = await supabase.from('papers').select('*', { count: 'exact', head: true }).eq('status', 'approved');
    const { count: approvedEvents } = await supabase.from('events').select('*', { count: 'exact', head: true }).eq('status', 'approved');

    setStats({
      totalPapers: totalPapers || 0,
      totalEvents: totalEvents || 0,
      pendingPapers: pendingPapers || 0,
      pendingEvents: pendingEvents || 0,
      approvedPapers: approvedPapers || 0,
      approvedEvents: approvedEvents || 0,
    });
  };

  if (loading || !profile) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Welcome, {profile.full_name}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Total Papers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalPapers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-accent" />
                Total Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalEvents}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-warning" />
                Pending Approvals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.pendingPapers + stats.pendingEvents}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Manage Approvals</CardTitle>
              <CardDescription>Review pending submissions</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link to="/admin/approvals">View Approvals</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Manage Departments</CardTitle>
              <CardDescription>Add, edit, or remove departments</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link to="/admin/departments">Manage Departments</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Annual Report</CardTitle>
              <CardDescription>View and export annual statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link to="/admin/report">View Report</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
