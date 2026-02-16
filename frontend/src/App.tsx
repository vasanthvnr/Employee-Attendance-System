import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore_vasanth } from "@/stores/attendanceStore";
import LoginPage_vasanth from "./pages/Login";
import RegisterPage_vasanth from "./pages/Register";
import EmployeeDashboard_vasanth from "./pages/employee/Dashboard";
import MarkAttendance_vasanth from "./pages/employee/MarkAttendance";
import AttendanceHistory_vasanth from "./pages/employee/AttendanceHistory";
import ProfilePage_vasanth from "./pages/employee/Profile";
import ManagerDashboard_vasanth from "./pages/manager/Dashboard";
import AllEmployeesAttendance_vasanth from "./pages/manager/AllEmployees";
import TeamCalendar_vasanth from "./pages/manager/TeamCalendar";
import ReportsPage_vasanth from "./pages/manager/Reports";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute_vasanth({ children, role }: { children: React.ReactNode; role?: "employee" | "manager" }) {
  const { isAuthenticated_vasanth, currentUser_vasanth } = useAuthStore_vasanth();
  if (!isAuthenticated_vasanth) return <Navigate to="/login" replace />;
  if (role && currentUser_vasanth?.role !== role) {
    return <Navigate to={currentUser_vasanth?.role === "manager" ? "/manager/dashboard" : "/dashboard"} replace />;
  }
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage_vasanth />} />
          <Route path="/register" element={<RegisterPage_vasanth />} />

          {/* Employee Routes */}
          <Route path="/dashboard" element={<ProtectedRoute_vasanth><EmployeeDashboard_vasanth /></ProtectedRoute_vasanth>} />
          <Route path="/attendance" element={<ProtectedRoute_vasanth><MarkAttendance_vasanth /></ProtectedRoute_vasanth>} />
          <Route path="/history" element={<ProtectedRoute_vasanth><AttendanceHistory_vasanth /></ProtectedRoute_vasanth>} />
          <Route path="/profile" element={<ProtectedRoute_vasanth><ProfilePage_vasanth /></ProtectedRoute_vasanth>} />

          {/* Manager Routes */}
          <Route path="/manager/dashboard" element={<ProtectedRoute_vasanth role="manager"><ManagerDashboard_vasanth /></ProtectedRoute_vasanth>} />
          <Route path="/manager/employees" element={<ProtectedRoute_vasanth role="manager"><AllEmployeesAttendance_vasanth /></ProtectedRoute_vasanth>} />
          <Route path="/manager/calendar" element={<ProtectedRoute_vasanth role="manager"><TeamCalendar_vasanth /></ProtectedRoute_vasanth>} />
          <Route path="/manager/reports" element={<ProtectedRoute_vasanth role="manager"><ReportsPage_vasanth /></ProtectedRoute_vasanth>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
