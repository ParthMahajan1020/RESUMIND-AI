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

          {/* Fallback to Landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </ThemeProvider>
  );
}

export default App;
