import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import Papers from "./pages/Papers";
import Events from "./pages/Events";
import MyPapers from "./pages/MyPapers";
import MyEvents from "./pages/MyEvents";
import AddPaper from "./pages/AddPaper";
import AddEvent from "./pages/AddEvent";
import Search from "./pages/Search";
import Notifications from "./pages/Notifications";
import Approvals from "./pages/Approvals";
import FacultyApprovals from "./pages/FacultyApprovals";
import Departments from "./pages/Departments";
import AnnualReport from "./pages/AnnualReport";
import { AuthProvider } from "./contexts/AuthContext";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
            <Route path="/papers" element={<Papers />} />
            <Route path="/events" element={<Events />} />
            <Route path="/my-papers" element={<MyPapers />} />
            <Route path="/my-events" element={<MyEvents />} />
            <Route path="/add-paper" element={<AddPaper />} />
            <Route path="/add-event" element={<AddEvent />} />
            <Route path="/search" element={<Search />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/admin/approvals" element={<Approvals />} />
            <Route path="/faculty/approvals" element={<FacultyApprovals />} />
            <Route path="/admin/departments" element={<Departments />} />
            <Route path="/admin/report" element={<AnnualReport />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
