import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Award, TrendingUp, MessageCircle } from 'lucide-react';
import heroImage from '@/assets/hero-research.png';
import { ChatBot } from '@/components/ChatBot';
import { useAuth } from '@/contexts/AuthContext';

const Index = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-90" />
        <div 
          className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-30"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        
        <div className="relative container mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              Advancing Research Excellence
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/90 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-150">
              A comprehensive platform for managing academic papers, events, and research collaboration. 
              Empowering students, faculty, and researchers to showcase their work.
            </p>
            <div className="flex flex-wrap gap-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
              {user ? (
                <>
                  <Button size="lg" asChild className="shadow-lg">
                    <Link to="/dashboard">Go to Dashboard</Link>
                  </Button>
                  <Button size="lg" variant="secondary" asChild className="shadow-lg">
                    <Link to="/add-paper">Submit Paper</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button size="lg" asChild className="shadow-lg">
                    <Link to="/auth">Get Started</Link>
                  </Button>
                  <Button size="lg" variant="secondary" asChild className="shadow-lg">
                    <Link to="/papers">Browse Papers</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Key Features</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-card p-6 rounded-lg shadow-md border border-border hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Paper Management</h3>
              <p className="text-muted-foreground">
                Submit, track, and manage research papers with AI-powered summaries and automated workflows.
              </p>
            </div>

            <div className="bg-card p-6 rounded-lg shadow-md border border-border hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <Award className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Event Tracking</h3>
              <p className="text-muted-foreground">
                Document conferences, workshops, and academic events with certificate management.
              </p>
            </div>

            <div className="bg-card p-6 rounded-lg shadow-md border border-border hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Analytics & Reports</h3>
              <p className="text-muted-foreground">
                Comprehensive annual reports and department-wise analytics for insights.
              </p>
            </div>

            <div className="bg-card p-6 rounded-lg shadow-md border border-border hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-warning/10 flex items-center justify-center mb-4">
                <Search className="h-6 w-6 text-warning" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Smart Search</h3>
              <p className="text-muted-foreground">
                Advanced search and filtering capabilities with AI-powered chatbot assistance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">1000+</div>
              <div className="text-muted-foreground">Research Papers</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-accent mb-2">500+</div>
              <div className="text-muted-foreground">Events Documented</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-success mb-2">50+</div>
              <div className="text-muted-foreground">Departments</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 bg-muted/30">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2024 Research Portal. All rights reserved.</p>
        </div>
      </footer>

      <ChatBot />
    </div>
  );
};

export default Index;
