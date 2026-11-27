import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  Plus,
  Loader2,
  Trash2,
  AlertTriangle,
  Building,
  ExternalLink,
  X,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { jobApplicationService } from '../../services/jobApplicationService.js';

const STAGES = [
  { key: 'INTERESTED', label: 'Interested', color: 'border-slate-300 bg-slate-50 text-slate-700' },
  { key: 'APPLIED', label: 'Applied', color: 'border-blue-300 bg-blue-50 text-blue-700' },
  { key: 'ASSESSMENT', label: 'Assessment', color: 'border-amber-300 bg-amber-50 text-amber-700' },
  { key: 'INTERVIEW', label: 'Interview', color: 'border-violet-300 bg-violet-50 text-violet-700' },
  { key: 'OFFER', label: 'Offer', color: 'border-emerald-300 bg-emerald-50 text-emerald-700' },
  { key: 'REJECTED', label: 'Rejected', color: 'border-rose-300 bg-rose-50 text-rose-700' },
  { key: 'WITHDRAWN', label: 'Withdrawn', color: 'border-slate-300 bg-slate-100 text-slate-500' },
];

export const JobApplicationTracker = () => {
  const [applications, setApplications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [reminders, setReminders] = useState(null);
  const [viewMode, setViewMode] = useState('KANBAN'); // 'KANBAN' | 'LIST'
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);

  // Form State
  const [form, setForm] = useState({
    company: '',
    jobTitle: '',
    jobDescription: '',
    location: '',
    applicationUrl: '',
    status: 'APPLIED',
    salary: '',
    followUpDate: '',
    notes: '',
  });

  const refetchData = async () => {
    try {
      const [appsRes, analyticsRes, remindersRes] = await Promise.all([
        jobApplicationService.getApplications(),
        jobApplicationService.getAnalytics().catch(() => null),
        jobApplicationService.getReminders().catch(() => null),
      ]);
      setApplications(appsRes.applications || []);
      if (analyticsRes) setAnalytics(analyticsRes.analytics);
      if (remindersRes) setReminders(remindersRes.reminders);
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      jobApplicationService.getApplications(),
      jobApplicationService.getAnalytics().catch(() => null),
      jobApplicationService.getReminders().catch(() => null),
    ]).then(([appsRes, analyticsRes, remindersRes]) => {
      if (!isMounted) return;
      setApplications(appsRes.applications || []);
      if (analyticsRes) setAnalytics(analyticsRes.analytics);
      if (remindersRes) setReminders(remindersRes.reminders);
      setIsLoading(false);
    }).catch((err) => {
      console.error('Fetch error:', err);
      if (isMounted) setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await jobApplicationService.updateStatus(appId, newStatus);
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: newStatus } : a))
      );
      // Refresh analytics
      jobApplicationService.getAnalytics().then((res) => {
        if (res.analytics) setAnalytics(res.analytics);
      }).catch(() => {});
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedApp) {
        const res = await jobApplicationService.updateApplication(selectedApp._id, form);
        if (res.success) {
          setApplications((prev) =>
            prev.map((a) => (a._id === selectedApp._id ? res.application : a))
          );
        }
      } else {
        const res = await jobApplicationService.createApplication(form);
        if (res.success && res.application) {
          setApplications((prev) => [res.application, ...prev]);
        }
      }
      setIsModalOpen(false);
      setSelectedApp(null);
      setForm({
        company: '',
        jobTitle: '',
        jobDescription: '',
        location: '',
        applicationUrl: '',
        status: 'APPLIED',
        salary: '',
        followUpDate: '',
        notes: '',
      });
      refetchData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Operation failed');
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this application record?')) return;
    try {
      await jobApplicationService.deleteApplication(id);
      setApplications((prev) => prev.filter((a) => a._id !== id));
      refetchData();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const openCreateModal = () => {
    setSelectedApp(null);
    setForm({
      company: '',
      jobTitle: '',
      jobDescription: '',
      location: '',
      applicationUrl: '',
      status: 'APPLIED',
      salary: '',
      followUpDate: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (app) => {
    setSelectedApp(app);
    setForm({
      company: app.company || '',
      jobTitle: app.jobTitle || '',
      jobDescription: app.jobDescription || '',
      location: app.location || '',
      applicationUrl: app.applicationUrl || '',
      status: app.status || 'APPLIED',
      salary: app.salary?.amount ? `${app.salary.amount}` : '',
      followUpDate: app.followUpDate ? new Date(app.followUpDate).toISOString().split('T')[0] : '',
      notes: app.notes || '',
    });
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 font-semibold text-xs border border-indigo-100 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" /> Module 4D
              </span>
              <span className="text-xs text-slate-500 font-medium">Application Tracker</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">Job Application Tracker</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Organize your job search funnel, schedule follow-ups, and track interview conversions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('KANBAN')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'KANBAN' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
                }`}
              >
                Kanban
              </button>
              <button
                type="button"
                onClick={() => setViewMode('LIST')}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'LIST' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
                }`}
              >
                List View
              </button>
            </div>

            <Link
              to="/career-progress"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              <span>Career Progress</span>
            </Link>

            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 rounded-xl transition shadow-md shadow-indigo-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Log Application
            </button>
          </div>
        </div>

        {/* Stats Summary Cards */}
        {analytics && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Total Logged</span>
              <p className="text-xl font-black text-slate-900 mt-0.5">{analytics.total}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-blue-600 uppercase">Active Pipeline</span>
              <p className="text-xl font-black text-blue-700 mt-0.5">{analytics.activeApplications}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-violet-600 uppercase">Interviews</span>
              <p className="text-xl font-black text-violet-700 mt-0.5">{analytics.interviewCount}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-emerald-600 uppercase">Offers</span>
              <p className="text-xl font-black text-emerald-700 mt-0.5">{analytics.offerCount}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-indigo-600 uppercase">Interview Rate</span>
              <p className="text-xl font-black text-indigo-700 mt-0.5">{analytics.interviewConversionRate}%</p>
            </div>
          </div>
        )}

        {/* Reminders Banner (if any) */}
        {reminders && (reminders.upcomingFollowUps?.length > 0 || reminders.overdueFollowUps?.length > 0) && (
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" /> Follow-Up Reminders
            </h4>
            <div className="flex flex-wrap gap-2 text-xs">
              {reminders.overdueFollowUps.map((rem, idx) => (
                <span key={idx} className="bg-rose-100 text-rose-800 font-semibold px-2.5 py-1 rounded-lg border border-rose-200">
                  Overdue: {rem.company} ({rem.jobTitle})
                </span>
              ))}
              {reminders.upcomingFollowUps.map((rem, idx) => (
                <span key={idx} className="bg-amber-100 text-amber-800 font-medium px-2.5 py-1 rounded-lg border border-amber-200">
                  Upcoming: {rem.company} ({new Date(rem.followUpDate).toLocaleDateString()})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="text-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
            <p className="text-xs text-slate-500 mt-2">Loading your application pipeline...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700 mt-2">No applications tracked yet.</p>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">Log applications manually or bookmark opportunities in Smart Job Discovery.</p>
            <Link
              to="/career-progress"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              <span>Career Progress</span>
            </Link>

            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition cursor-pointer"
            >
              Add First Application
            </button>
          </div>
        ) : viewMode === 'KANBAN' ? (
          /* KANBAN BOARD */
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STAGES.map((stage) => {
              const stageApps = applications.filter((a) => a.status === stage.key);
              return (
                <div
                  key={stage.key}
                  className="w-72 shrink-0 bg-slate-50/70 border border-slate-200/80 rounded-2xl p-3 flex flex-col max-h-[75vh]"
                >
                  <div className="flex items-center justify-between pb-3 px-1">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${stage.color}`}>
                      {stage.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">{stageApps.length}</span>
                  </div>

                  <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                    {stageApps.map((app) => (
                      <div
                        key={app._id}
                        role="button"
                        tabIndex={0}
                        onClick={() => openEditModal(app)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            openEditModal(app);
                          }
                        }}
                        className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs hover:border-indigo-300 hover:shadow-xs transition cursor-pointer space-y-2 group"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-900 leading-snug">{app.jobTitle}</h4>
                          <button
                            type="button"
                            onClick={(e) => handleDelete(e, app._id)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-600 rounded transition"
                            title="Delete"
                            aria-label="Delete application"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
                          <Building className="w-3 h-3 text-slate-400" />
                          <span>{app.company}</span>
                        </div>

                        {app.followUpDate && (
                          <div className="flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100 font-medium">
                            <Clock className="w-3 h-3" />
                            <span>Follow-up: {new Date(app.followUpDate).toLocaleDateString()}</span>
                          </div>
                        )}

                        {/* Stage Selector Pill */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <select
                            aria-label="Change application stage"
                            value={app.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            className="text-[10px] font-semibold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 focus:outline-none"
                          >
                            {STAGES.map((s) => (
                              <option key={s.key} value={s.key}>
                                Move to: {s.label}
                              </option>
                            ))}
                          </select>

                          {app.applicationUrl && (
                            <a
                              href={app.applicationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-slate-400 hover:text-indigo-600"
                              aria-label="Open application link"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* TABLE LIST VIEW */
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Job Title</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Follow-Up</th>
                  <th className="py-3 px-4">Applied Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/60 transition cursor-pointer" onClick={() => openEditModal(app)}>
                    <td className="py-3 px-4 font-bold text-slate-900">{app.company}</td>
                    <td className="py-3 px-4 text-slate-700">{app.jobTitle}</td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {app.followUpDate ? new Date(app.followUpDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(app.applicationDate || app.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, app._id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                        title="Delete"
                        aria-label="Delete application"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Create / Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  {selectedApp ? 'Edit Application Record' : 'Track New Application'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                  aria-label="Close application modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="app-company-name" className="block text-xs font-semibold text-slate-700 mb-1">Company *</label>
                    <input
                      id="app-company-name"
                      type="text"
                      required
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="e.g. Stripe"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label htmlFor="app-job-title" className="block text-xs font-semibold text-slate-700 mb-1">Job Title *</label>
                    <input
                      id="app-job-title"
                      type="text"
                      required
                      value={form.jobTitle}
                      onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                      placeholder="e.g. Full Stack Developer"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="app-stage-select" className="block text-xs font-semibold text-slate-700 mb-1">Current Stage</label>
                    <select
                      id="app-stage-select"
                      aria-label="Current Stage"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-white"
                    >
                      {STAGES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="app-followup-date" className="block text-xs font-semibold text-slate-700 mb-1">Follow-Up Date</label>
                    <input
                      id="app-followup-date"
                      type="date"
                      value={form.followUpDate}
                      onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="app-location" className="block text-xs font-semibold text-slate-700 mb-1">Location / Workplace</label>
                    <input
                      id="app-location"
                      type="text"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="e.g. Remote / New York"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label htmlFor="app-salary" className="block text-xs font-semibold text-slate-700 mb-1">Salary / Compensation</label>
                    <input
                      id="app-salary"
                      type="text"
                      value={form.salary}
                      onChange={(e) => setForm({ ...form, salary: e.target.value })}
                      placeholder="e.g. $110,000"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="app-url" className="block text-xs font-semibold text-slate-700 mb-1">Application URL</label>
                  <input
                    id="app-url"
                    type="url"
                    value={form.applicationUrl}
                    onChange={(e) => setForm({ ...form, applicationUrl: e.target.value })}
                    placeholder="https://company.com/jobs/123"
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label htmlFor="app-notes" className="block text-xs font-semibold text-slate-700 mb-1">Notes & Follow-up Details</label>
                  <textarea
                    id="app-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Recruiter contact, interview round takeaways, questions asked..."
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs transition shadow-sm cursor-pointer"
                  >
                    {selectedApp ? 'Save Changes' : 'Track Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default JobApplicationTracker;
