import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Bell, LogOut, User, BookOpen, Calendar, Search, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const Navbar = () => {
  const { user, profile, signOut } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchUnread = async () => {
      const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('read', false);
      
      setUnreadCount(count || 0);
    };

    fetchUnread();

    // Realtime subscription
    const channel = supabase
      .channel('notifications-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        () => fetchUnread()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary">
                <BookOpen className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">Research Portal</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-1">
              <Button variant="ghost" asChild>
                <Link to="/papers">Papers</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/events">Events</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link to="/search"><Search className="h-4 w-4 mr-2" />Search</Link>
              </Button>
              
              {user && (
                <>
                  <Button variant="ghost" asChild>
                    <Link to="/dashboard"><LayoutDashboard className="h-4 w-4 mr-2" />Dashboard</Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link to="/my-papers">My Papers</Link>
                  </Button>
                  <Button variant="ghost" asChild>
                    <Link to="/my-events">My Events</Link>
                  </Button>
                  
                  {profile?.role === 'admin' && (
                    <>
                      <Button variant="ghost" asChild>
                        <Link to="/admin/approvals">Approvals</Link>
                      </Button>
                      <Button variant="ghost" asChild>
                        <Link to="/admin/departments">Departments</Link>
                      </Button>
                      <Button variant="ghost" asChild>
                        <Link to="/admin/report">Report</Link>
                      </Button>
                    </>
                  )}
                  
                  {profile?.role === 'faculty' && (
                    <Button variant="ghost" asChild>
                      <Link to="/faculty/approvals">Approvals</Link>
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Button variant="ghost" size="icon" asChild className="relative">
                  <Link to="/notifications">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <Badge 
                        variant="destructive" 
                        className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                      >
                        {unreadCount}
                      </Badge>
                    )}
                  </Link>
                </Button>
                <Button variant="ghost" size="icon" asChild>
                  <Link to="/dashboard">
                    <User className="h-5 w-5" />
                  </Link>
                </Button>
                <Button variant="ghost" size="icon" onClick={signOut}>
                  <LogOut className="h-5 w-5" />
                </Button>
              </>
            ) : (
              <Button asChild>
                <Link to="/auth">Login / Register</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
