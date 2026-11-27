import { useState } from 'react';
import {
  User as UserIcon,
  Sliders,
  Bell,
  Sun,
  Moon,
  Laptop,
  CheckCircle2,
  Save,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../hooks/useTheme.js';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import Button from '../../components/ui/Button.jsx';

export const Settings = () => {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('PROFILE'); // 'PROFILE' | 'PREFERENCES' | 'NOTIFICATIONS' | 'APPEARANCE'
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Form State
  const [formData, setFormData] = useState(() => ({
    fullName: user?.fullName || '',
    targetRole: user?.targetRole || 'Full Stack Developer',
    targetIndustry: user?.targetIndustry || 'Technology / SaaS',
    employmentType: user?.employmentType || 'Full-time',
    experienceLevel: user?.experienceLevel || 'Mid-Level',
    careerGoals: user?.careerGoals || 'Advance to Senior Full Stack Engineer and lead architecture design.',
    weeklyLearningHours: user?.weeklyLearningHours || 5,
    preferredLocations: Array.isArray(user?.preferredLocations)
      ? user.preferredLocations.join(', ')
      : user?.preferredLocations || 'Remote, Hybrid',
    emailAlerts: user?.notificationPreferences?.emailAlerts ?? true,
    interviewReminders: user?.notificationPreferences?.interviewReminders ?? true,
    weeklyDigest: user?.notificationPreferences?.weeklyDigest ?? true,
  }));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const locations = formData.preferredLocations
        .split(',')
        .map((loc) => loc.trim())
        .filter(Boolean);

      const payload = {
        fullName: formData.fullName,
        targetRole: formData.targetRole,
        targetIndustry: formData.targetIndustry,
        employmentType: formData.employmentType,
        experienceLevel: formData.experienceLevel,
        careerGoals: formData.careerGoals,
        weeklyLearningHours: Number(formData.weeklyLearningHours),
        preferredLocations: locations,
        notificationPreferences: {
          emailAlerts: formData.emailAlerts,
          interviewReminders: formData.interviewReminders,
          weeklyDigest: formData.weeklyDigest,
        },
        themePreference: theme,
      };

      const result = await updateUser(payload);
      if (result.success) {
        setSuccessMessage('Settings updated successfully!');
      } else {
        setErrorMessage(result.message || 'Failed to update settings.');
      }
    } catch {
      setErrorMessage('An unexpected error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Workspace Settings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Personalize your career target roles, notifications, and visual workspace appearance.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
          {[
            { id: 'PROFILE', label: 'Career Identity', icon: UserIcon },
            { id: 'PREFERENCES', label: 'Job Search Scope', icon: Briefcase },
            { id: 'NOTIFICATIONS', label: 'Notifications', icon: Bell },
            { id: 'APPEARANCE', label: 'Theme & Appearance', icon: Sliders },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/80 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Status Alerts */}
        {successMessage && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleSave} className="space-y-6">
          {/* TAB 1: Profile / Career Identity */}
          {activeTab === 'PROFILE' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Professional Profile & Identity
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Used by AI Recruiter Simulator and Job Matcher to calibrate evaluations.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Account Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 px-3 py-2.5 text-slate-400 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label htmlFor="targetRole" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Target Job Title
                  </label>
                  <input
                    id="targetRole"
                    type="text"
                    name="targetRole"
                    value={formData.targetRole}
                    onChange={handleChange}
                    placeholder="e.g. Senior Full Stack Engineer"
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="targetIndustry" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Target Industry
                  </label>
                  <input
                    id="targetIndustry"
                    type="text"
                    name="targetIndustry"
                    value={formData.targetIndustry}
                    onChange={handleChange}
                    placeholder="e.g. Fintech, AI/ML, SaaS"
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="careerGoals" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Career Goals & Milestone Targets
                </label>
                <textarea
                  id="careerGoals"
                  name="careerGoals"
                  rows={3}
                  value={formData.careerGoals}
                  onChange={handleChange}
                  className="w-full text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Detail your desired technical mastery, compensation bracket, or leadership milestone..."
                />
              </div>
            </div>
          )}

          {/* TAB 2: Preferences / Job Scope */}
          {activeTab === 'PREFERENCES' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Job Search & Employment Preferences
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Filters opportunities in Smart Job Discovery and customizes Application Assistant pitches.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="experienceLevel" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Experience Level
                  </label>
                  <select
                    id="experienceLevel"
                    name="experienceLevel"
                    value={formData.experienceLevel}
                    onChange={handleChange}
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Internship">Internship</option>
                    <option value="Entry-Level">Entry-Level (0-2 yrs)</option>
                    <option value="Mid-Level">Mid-Level (3-5 yrs)</option>
                    <option value="Senior-Level">Senior-Level (5+ yrs)</option>
                    <option value="Lead / Staff">Lead / Staff</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="employmentType" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Employment Type
                  </label>
                  <select
                    id="employmentType"
                    name="employmentType"
                    value={formData.employmentType}
                    onChange={handleChange}
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                    <option value="Any">Any</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="preferredLocations" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Preferred Locations (Comma separated)
                  </label>
                  <input
                    id="preferredLocations"
                    type="text"
                    name="preferredLocations"
                    value={formData.preferredLocations}
                    onChange={handleChange}
                    placeholder="e.g. Remote, San Francisco, New York, Hybrid"
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label htmlFor="weeklyLearningHours" className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Weekly Roadmap Learning Hours: {formData.weeklyLearningHours} hrs
                  </label>
                  <input
                    id="weeklyLearningHours"
                    type="range"
                    name="weeklyLearningHours"
                    min="1"
                    max="40"
                    value={formData.weeklyLearningHours}
                    onChange={handleChange}
                    className="w-full accent-indigo-600 mt-2"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Notifications */}
          {activeTab === 'NOTIFICATIONS' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Notification Center Preferences
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Control which career events trigger platform notifications and reminders.
                </p>
              </div>

              <div className="space-y-3 divide-y divide-slate-100 dark:divide-slate-800">
                <label className="pt-3 flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Application Updates & Reminders
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Receive alerts when job follow-ups or Kanban application deadlines approach.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    name="emailAlerts"
                    checked={formData.emailAlerts}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700"
                  />
                </label>

                <label className="pt-3 flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Interview Room Alerts
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Notifications when mock session evaluations or Bar Raiser feedback is ready.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    name="interviewReminders"
                    checked={formData.interviewReminders}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700"
                  />
                </label>

                <label className="pt-3 flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Weekly Career Readiness Digest
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Weekly summary of verified skill assessments, milestone gains, and recruiter scans.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    name="weeklyDigest"
                    checked={formData.weeklyDigest}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 4: Appearance & Theme */}
          {activeTab === 'APPEARANCE' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Visual Theme & Workspace Appearance
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Select your interface theme preference. Applied immediately across all modules.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Light Theme Card */}
                <div
                  onClick={() => setTheme('light')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-3 ${
                    theme === 'light'
                      ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="h-20 rounded-xl bg-slate-50 border border-slate-200 p-2 flex flex-col justify-between">
                    <div className="w-12 h-2.5 rounded bg-slate-200" />
                    <div className="flex gap-1.5">
                      <div className="w-6 h-6 rounded-lg bg-indigo-600" />
                      <div className="flex-1 space-y-1">
                        <div className="w-full h-2 rounded bg-slate-200" />
                        <div className="w-2/3 h-2 rounded bg-slate-200" />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Sun className="w-4 h-4 text-amber-500" /> Light Mode
                    </span>
                    {theme === 'light' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                  </div>
                </div>

                {/* Dark Theme Card */}
                <div
                  onClick={() => setTheme('dark')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-3 ${
                    theme === 'dark'
                      ? 'border-indigo-500 bg-indigo-950/30 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="h-20 rounded-xl bg-slate-950 border border-slate-800 p-2 flex flex-col justify-between">
                    <div className="w-12 h-2.5 rounded bg-slate-800" />
                    <div className="flex gap-1.5">
                      <div className="w-6 h-6 rounded-lg bg-indigo-500" />
                      <div className="flex-1 space-y-1">
                        <div className="w-full h-2 rounded bg-slate-800" />
                        <div className="w-2/3 h-2 rounded bg-slate-800" />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Moon className="w-4 h-4 text-indigo-400" /> Dark Mode
                    </span>
                    {theme === 'dark' && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                  </div>
                </div>

                {/* System Default */}
                <div
                  onClick={() => setTheme('system')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-3 ${
                    theme === 'system'
                      ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="h-20 rounded-xl bg-gradient-to-r from-slate-100 to-slate-900 border border-slate-200 dark:border-slate-800 p-2 flex items-center justify-center">
                    <Laptop className="w-6 h-6 text-slate-500" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Laptop className="w-4 h-4 text-slate-500" /> System
                    </span>
                    {theme === 'system' && <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save Action Button */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              disabled={isSaving}
              icon={Save}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
