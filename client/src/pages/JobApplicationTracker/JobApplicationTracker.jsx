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
  { key: 'INTERESTED', label: 'Interested', color: 'border-slate-500/20 bg-slate-500/10 text-slate-700 dark:text-slate-300' },
  { key: 'APPLIED', label: 'Applied', color: 'border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400' },
  { key: 'ASSESSMENT', label: 'Assessment', color: 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  { key: 'INTERVIEW', label: 'Interview', color: 'border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400' },
  { key: 'OFFER', label: 'Offer', color: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  { key: 'REJECTED', label: 'Rejected', color: 'border-rose-500/20 bg-rose-500/10 text-rose-600 dark:text-rose-400' },
  { key: 'WITHDRAWN', label: 'Withdrawn', color: 'border-slate-400/20 bg-slate-400/10 text-slate-500 dark:text-slate-400' },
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
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                <Briefcase className="w-3 h-3" /> Pipeline
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Conversion Funnel</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">Application Tracker</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Organize interview stages and follow-up schedules.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="glass-panel p-1 rounded-xl flex text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('KANBAN')}
                className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                  viewMode === 'KANBAN'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}
              >
                Kanban
              </button>
              <button
                type="button"
                onClick={() => setViewMode('LIST')}
                className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                  viewMode === 'LIST'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}
              >
                List
              </button>
            </div>

            <Link
              to="/career-progress"
              className="glass-panel px-3 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              Progress
            </Link>

            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Log App
            </button>
          </div>
        </div>

        {/* Stats Summary Cards */}
        {analytics && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="glass-panel p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total</span>
              <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">{analytics.total}</p>
            </div>
            <div className="glass-panel p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Active</span>
              <p className="text-lg font-black text-blue-600 dark:text-blue-400 mt-0.5">{analytics.activeApplications}</p>
            </div>
            <div className="glass-panel p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-violet-500 uppercase tracking-wider">Interviews</span>
              <p className="text-lg font-black text-violet-600 dark:text-violet-400 mt-0.5">{analytics.interviewCount}</p>
            </div>
            <div className="glass-panel p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Offers</span>
              <p className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{analytics.offerCount}</p>
            </div>
            <div className="glass-panel p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Conversion</span>
              <p className="text-lg font-black text-indigo-600 dark:text-indigo-400 mt-0.5">{analytics.interviewConversionRate}%</p>
            </div>
          </div>
        )}

        {/* Reminders Banner (if any) */}
        {reminders && (reminders.upcomingFollowUps?.length > 0 || reminders.overdueFollowUps?.length > 0) && (
          <div className="glass-panel p-3.5 rounded-2xl border border-amber-500/30 space-y-2">
            <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> Follow-Up Reminders
            </h4>
            <div className="flex flex-wrap gap-2 text-xs">
              {reminders.overdueFollowUps.map((rem, idx) => (
                <span key={idx} className="bg-rose-500/10 text-rose-600 dark:text-rose-400 font-semibold px-2.5 py-0.5 rounded-lg border border-rose-500/20 text-[11px]">
                  Overdue: {rem.company} ({rem.jobTitle})
                </span>
              ))}
              {reminders.upcomingFollowUps.map((rem, idx) => (
                <span key={idx} className="bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium px-2.5 py-0.5 rounded-lg border border-amber-500/20 text-[11px]">
                  Upcoming: {rem.company} ({new Date(rem.followUpDate).toLocaleDateString()})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="text-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-500 mx-auto" />
            <p className="text-xs text-slate-400 mt-2 font-mono">Loading pipeline...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="glass-panel text-center py-16 rounded-2xl">
            <Briefcase className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-2">No applications tracked</p>
            <p className="text-[11px] text-slate-400 mt-0.5 mb-4">Log applications or import from Job Discovery.</p>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition cursor-pointer"
            >
              Add First Application
            </button>
          </div>
        ) : viewMode === 'KANBAN' ? (
          /* KANBAN BOARD */
          <div className="flex gap-3 overflow-x-auto pb-4">
            {STAGES.map((stage) => {
              const stageApps = applications.filter((a) => a.status === stage.key);
              return (
                <div
                  key={stage.key}
                  className="w-72 shrink-0 glass-panel rounded-2xl p-3 flex flex-col max-h-[75vh]"
                >
                  <div className="flex items-center justify-between pb-2.5 px-1">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${stage.color}`}>
                      {stage.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 font-mono">{stageApps.length}</span>
                  </div>

                  <div className="space-y-2 overflow-y-auto flex-1 pr-0.5">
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
                        className="glass-panel p-3 rounded-xl hover:border-indigo-500/40 hover:shadow-xs transition cursor-pointer space-y-1.5 group bg-white/70 dark:bg-slate-800/60"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">{app.jobTitle}</h4>
                          <button
                            type="button"
                            onClick={(e) => handleDelete(e, app._id)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 rounded transition"
                            title="Delete"
                            aria-label="Delete application"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                          <Building className="w-3 h-3 text-slate-400" />
                          <span>{app.company}</span>
                        </div>

                        {app.followUpDate && (
                          <div className="flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20 font-medium">
                            <Clock className="w-3 h-3" />
                            <span>Follow-up: {new Date(app.followUpDate).toLocaleDateString()}</span>
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                          <select
                            aria-label="Change application stage"
                            value={app.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                            className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-700/60 border border-slate-200/80 dark:border-white/10 rounded-lg px-2 py-0.5 text-slate-700 dark:text-slate-200 focus:outline-none"
                          >
                            {STAGES.map((s) => (
                              <option key={s.key} value={s.key}>
                                {s.label}
                              </option>
                            ))}
                          </select>

                          {app.applicationUrl && (
                            <a
                              href={app.applicationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-slate-400 hover:text-indigo-500"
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
          <div className="glass-panel rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/10 text-slate-400 font-bold uppercase text-[10px]">
                  <th className="py-2.5 px-4">Company</th>
                  <th className="py-2.5 px-4">Job Title</th>
                  <th className="py-2.5 px-4">Stage</th>
                  <th className="py-2.5 px-4">Follow-Up</th>
                  <th className="py-2.5 px-4">Applied</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition cursor-pointer" onClick={() => openEditModal(app)}>
                    <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{app.company}</td>
                    <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{app.jobTitle}</td>
                    <td className="py-2.5 px-4">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300">
                        {app.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">
                      {app.followUpDate ? new Date(app.followUpDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">
                      {new Date(app.applicationDate || app.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, app._id)}
                        className="p-1 text-slate-400 hover:text-rose-500 rounded"
                        title="Delete"
                        aria-label="Delete application"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="glass-panel-elevated rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedApp ? 'Edit Application' : 'Log Application'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                  aria-label="Close application modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="app-company-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Company *</label>
                    <input
                      id="app-company-name"
                      type="text"
                      required
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="e.g. Stripe"
                      className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="app-job-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Job Title *</label>
                    <input
                      id="app-job-title"
                      type="text"
                      required
                      value={form.jobTitle}
                      onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                      placeholder="e.g. Full Stack Developer"
                      className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="app-stage-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Stage</label>
                    <select
                      id="app-stage-select"
                      aria-label="Current Stage"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                      className="w-full text-xs p-2.5 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 rounded-xl text-slate-900 dark:text-white"
                    >
                      {STAGES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="app-followup-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Follow-Up</label>
                    <input
                      id="app-followup-date"
                      type="date"
                      value={form.followUpDate}
                      onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                      className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="app-location" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                    <input
                      id="app-location"
                      type="text"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="e.g. Remote"
                      className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="app-salary" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Compensation</label>
                    <input
                      id="app-salary"
                      type="text"
                      value={form.salary}
                      onChange={(e) => setForm({ ...form, salary: e.target.value })}
                      placeholder="e.g. $120,000"
                      className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="app-url" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Application URL</label>
                  <input
                    id="app-url"
                    type="url"
                    value={form.applicationUrl}
                    onChange={(e) => setForm({ ...form, applicationUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label htmlFor="app-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Notes</label>
                  <textarea
                    id="app-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Interview feedback, recruiter notes..."
                    className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs transition shadow-xs cursor-pointer"
                  >
                    {selectedApp ? 'Save Changes' : 'Track'}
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
