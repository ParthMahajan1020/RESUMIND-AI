import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

// Pages
import Landing from './pages/Landing.jsx';
import Login from './pages/Auth/Login.jsx';
import Register from './pages/Auth/Register.jsx';
import ForgotPassword from './pages/Auth/ForgotPassword.jsx';
import ResetPassword from './pages/Auth/ResetPassword.jsx';
import Dashboard from './pages/Dashboard/Dashboard.jsx';
import ResumeAnalysis from './pages/ResumeAnalysis/ResumeAnalysis.jsx';
import JobMatcher from './pages/JobMatcher/JobMatcher.jsx';
import SkillLab from './pages/SkillLab/SkillLab.jsx';
import InterviewRoom from './pages/InterviewRoom/InterviewRoom.jsx';
import CareerRoadmap from './pages/CareerRoadmap/CareerRoadmap.jsx';
import ResumeStudio from './pages/ResumeStudio/ResumeStudio.jsx';
import CareerProgress from './pages/CareerProgress/CareerProgress.jsx';
import RecruiterSimulator from './pages/RecruiterSimulator/RecruiterSimulator.jsx';
import JobDiscovery from './pages/JobDiscovery/JobDiscovery.jsx';
import ApplicationAssistant from './pages/ApplicationAssistant/ApplicationAssistant.jsx';
import JobApplicationTracker from './pages/JobApplicationTracker/JobApplicationTracker.jsx';
import CompanyIntelligence from './pages/CompanyIntelligence/CompanyIntelligence.jsx';
import Profile from './pages/Profile/Profile.jsx';
import Settings from './pages/Settings/Settings.jsx';
import Notifications from './pages/Notifications/Notifications.jsx';

// Admin Control Center
import { AdminThemeProvider } from './context/AdminThemeContext.jsx';
import { AdminAuthProvider } from './context/AdminAuthContext.jsx';
import AdminProtectedRoute from './components/admin/AdminProtectedRoute.jsx';
import AdminLogin from './pages/Admin/AdminLogin.jsx';

const AdminOverview = lazy(() => import('./pages/Admin/AdminOverview.jsx'));
const AdminUsers = lazy(() => import('./pages/Admin/AdminUsers.jsx'));
const AdminActivity = lazy(() => import('./pages/Admin/AdminActivity.jsx'));
const AdminAIUsage = lazy(() => import('./pages/Admin/AdminAIUsage.jsx'));
const AdminAnalytics = lazy(() => import('./pages/Admin/AdminAnalytics.jsx'));
const AdminSystemHealth = lazy(() => import('./pages/Admin/AdminSystemHealth.jsx'));
const AdminAuditLogs = lazy(() => import('./pages/Admin/AdminAuditLogs.jsx'));
const AdminSettings = lazy(() => import('./pages/Admin/AdminSettings.jsx'));

const AdminFallback = () => (
  <div className="min-h-screen bg-slate-50 dark:bg-[#060913] flex items-center justify-center">
    <div className="w-7 h-7 rounded-lg border-2 border-indigo-500 border-t-transparent animate-spin" />
  </div>
);

const AdminRouteGroup = () => (
  <AdminThemeProvider>
    <AdminAuthProvider>
      <Suspense fallback={<AdminFallback />}>
        <Routes>
        <Route
          path="login"
          element={
            <AdminProtectedRoute guestOnly>
              <AdminLogin />
            </AdminProtectedRoute>
          }
        />
        <Route
          index
          element={
            <AdminProtectedRoute>
              <AdminOverview />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <AdminProtectedRoute requiredPermission="users:view">
              <AdminUsers />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="activity"
          element={
            <AdminProtectedRoute requiredPermission="activity:view">
              <AdminActivity />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="ai-usage"
          element={
            <AdminProtectedRoute requiredPermission="ai_usage:view">
              <AdminAIUsage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="analytics"
          element={
            <AdminProtectedRoute requiredPermission="analytics:view">
              <AdminAnalytics />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="system-health"
          element={
            <AdminProtectedRoute requiredPermission="system:view">
              <AdminSystemHealth />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="audit-logs"
          element={
            <AdminProtectedRoute requiredPermission="audit_logs:view">
              <AdminAuditLogs />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="settings"
          element={
            <AdminProtectedRoute requiredPermission="settings:view">
              <AdminSettings />
            </AdminProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </AdminAuthProvider>
  </AdminThemeProvider>
);

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<Landing />} />

          {/* Guest Only Routes */}
          <Route
            path="/login"
            element={
              <ProtectedRoute guestOnly>
                <Login />
              </ProtectedRoute>
            }
          />
          <Route
            path="/register"
            element={
              <ProtectedRoute guestOnly>
                <Register />
              </ProtectedRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <ProtectedRoute guestOnly>
                <ForgotPassword />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reset-password"
            element={
              <ProtectedRoute guestOnly>
                <ResetPassword />
              </ProtectedRoute>
            }
          />

          {/* Protected Application Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-analysis"
            element={
              <ProtectedRoute>
                <ResumeAnalysis />
              </ProtectedRoute>
            }
          />
          <Route
            path="/job-matcher"
            element={
              <ProtectedRoute>
                <JobMatcher />
              </ProtectedRoute>
            }
          />
          <Route
            path="/skill-lab"
            element={
              <ProtectedRoute>
                <SkillLab />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview"
            element={
              <ProtectedRoute>
                <InterviewRoom />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview-room"
            element={
              <ProtectedRoute>
                <InterviewRoom />
              </ProtectedRoute>
            }
          />
          <Route
            path="/career-roadmap"
            element={
              <ProtectedRoute>
                <CareerRoadmap />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume-studio"
            element={
              <ProtectedRoute>
                <ResumeStudio />
              </ProtectedRoute>
            }
          />
          <Route
            path="/career-progress"
            element={
              <ProtectedRoute>
                <CareerProgress />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter-simulator"
            element={
              <ProtectedRoute>
                <RecruiterSimulator />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <ProtectedRoute>
                <JobDiscovery />
              </ProtectedRoute>
            }
          />
          <Route
            path="/application-assistant"
            element={
              <ProtectedRoute>
                <ApplicationAssistant />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <JobApplicationTracker />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company-intelligence"
            element={
              <ProtectedRoute>
                <CompanyIntelligence />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />

          {/* Admin Control Center Routes (Isolated Auth & Theme) */}
          <Route path="/admin/*" element={<AdminRouteGroup />} />

          {/* Fallback to Landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </ThemeProvider>
  );
}

export default App;
