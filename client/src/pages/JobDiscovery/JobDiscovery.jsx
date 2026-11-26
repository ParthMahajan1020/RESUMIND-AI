import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Search,
  MapPin,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  Plus,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Building,
  DollarSign,
  Clock,
  X,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { jobService } from '../../services/jobService.js';
import resumeService from '../../services/resumeService.js';

export const JobDiscovery = () => {
  const navigate = useNavigate();

  // Active view: 'DISCOVER' | 'SAVED'
  const [activeTab, setActiveTab] = useState('DISCOVER');

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [employmentType, setEmploymentType] = useState('all');
  const [experienceLevel, setExperienceLevel] = useState('all');
  const [workplaceType, setWorkplaceType] = useState('all');

  // Data states
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  // Compatibility analysis state
  const [compatibilityData, setCompatibilityData] = useState(null);
  const [isMatching, setIsMatching] = useState(false);

  // Loading & Modal states
  const [isLoading, setIsLoading] = useState(true);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  // Manual Job Form
  const [manualForm, setManualForm] = useState({
    title: '',
    company: '',
    description: '',
    location: 'Remote',
    employmentType: 'full_time',
    experienceLevel: 'entry_level',
    workplaceType: 'remote',
    requiredSkills: '',
    applicationUrl: '',
    salary: '',
  });

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      jobService
        .getJobs({
          q: searchTerm || undefined,
          employmentType: employmentType !== 'all' ? employmentType : undefined,
          experienceLevel: experienceLevel !== 'all' ? experienceLevel : undefined,
          workplaceType: workplaceType !== 'all' ? workplaceType : undefined,
        })
        .catch((err) => {
          console.error('Error fetching jobs:', err);
          return { jobs: [] };
        }),
      jobService.getSavedJobs().catch(() => ({ savedJobs: [] })),
      (resumeService.getAllResumes ? resumeService.getAllResumes() : resumeService.getHistory()).catch(() => ({ resumes: [] })),
    ])
      .then(([jobsRes, savedRes, resumesRes]) => {
        if (!isMounted) return;
        setJobs(jobsRes?.jobs || []);
        setSavedJobs(savedRes?.savedJobs || []);
        const rList = resumesRes?.resumes || [];
        setResumes(rList);
        if (rList.length > 0 && !selectedResumeId) setSelectedResumeId(rList[0]._id);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Error loading jobs:', err);
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [searchTerm, employmentType, experienceLevel, workplaceType, selectedResumeId]);

  const handleToggleSave = async (jobId) => {
    const isSaved = savedJobs.some((s) => s.job?._id === jobId || s.job === jobId);
    try {
      if (isSaved) {
        await jobService.removeSavedJob(jobId);
        setSavedJobs((prev) => prev.filter((s) => s.job?._id !== jobId && s.job !== jobId));
        setNotification({ type: 'info', text: 'Removed from saved jobs.' });
      } else {
        const res = await jobService.saveJob(jobId);
        if (res.savedJob) {
          setSavedJobs((prev) => [res.savedJob, ...prev]);
        }
        setNotification({ type: 'success', text: 'Job saved to your bookmarks!' });
      }
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error('Save error:', err);
    }
  };

  const handleAnalyzeFit = async (job) => {
    setIsMatching(true);
    setCompatibilityData(null);
    try {
      const res = await jobService.matchJob(job._id, selectedResumeId || undefined);
      if (res.success && res.compatibility) {
        setCompatibilityData(res.compatibility);
      }
    } catch (err) {
      console.error('Matching error:', err);
    } finally {
      setIsMatching(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await jobService.addManualJob(manualForm);
      if (res.success && res.job) {
        setJobs((prev) => [res.job, ...prev]);
        setIsManualModalOpen(false);
        setManualForm({
          title: '',
          company: '',
          description: '',
          location: 'Remote',
          employmentType: 'full_time',
          experienceLevel: 'entry_level',
          workplaceType: 'remote',
          requiredSkills: '',
          applicationUrl: '',
          salary: '',
        });
        setNotification({ type: 'success', text: 'Job opportunity created successfully!' });
        setTimeout(() => setNotification(null), 3000);
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to save job');
    }
  };

  const isJobSaved = (jobId) => savedJobs.some((s) => s.job?._id === jobId || s.job === jobId);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 font-semibold text-xs border border-indigo-100 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" /> Module 4B
              </span>
              <span className="text-xs text-slate-500 font-medium">Job Intelligence</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">Smart Job Discovery</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Explore verified tech opportunities and test your resume compatibility.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsManualModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4 text-indigo-600" /> Add Job Manually
            </button>
          </div>
        </div>

        {/* Notifications */}
        {notification && (
          <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>{notification.text}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-slate-200 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('DISCOVER')}
            className={`pb-3 text-sm font-semibold transition border-b-2 cursor-pointer ${
              activeTab === 'DISCOVER'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Explore Opportunities ({jobs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('SAVED')}
            className={`pb-3 text-sm font-semibold transition border-b-2 cursor-pointer ${
              activeTab === 'SAVED'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Saved Bookmarks ({savedJobs.length})
          </button>
        </div>

        {/* Tab: DISCOVER */}
        {activeTab === 'DISCOVER' && (
          <div className="space-y-4">
            {/* Search & Filter Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by title, company, skills (e.g. React, Stripe, Backend)..."
                    className="w-full text-sm pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex gap-2 flex-wrap">
                  <select
                    aria-label="Filter by employment type"
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value)}
                    className="text-xs font-medium border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 focus:outline-none"
                  >
                    <option value="all">All Types</option>
                    <option value="full_time">Full-Time</option>
                    <option value="internship">Internship</option>
                    <option value="contract">Contract</option>
                  </select>

                  <select
                    aria-label="Filter by experience level"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="text-xs font-medium border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 focus:outline-none"
                  >
                    <option value="all">All Levels</option>
                    <option value="internship">Internship</option>
                    <option value="entry_level">Entry-Level</option>
                    <option value="mid_level">Mid-Level</option>
                    <option value="senior_level">Senior-Level</option>
                  </select>

                  <select
                    aria-label="Filter by workplace type"
                    value={workplaceType}
                    onChange={(e) => setWorkplaceType(e.target.value)}
                    className="text-xs font-medium border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 focus:outline-none"
                  >
                    <option value="all">All Workplaces</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Job Grid / List */}
            {isLoading ? (
              <div className="text-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
                <p className="text-xs text-slate-500 mt-2">Loading verified job postings...</p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 mt-2">No matching job opportunities found.</p>
                <p className="text-xs text-slate-500 mt-0.5">Try clearing your filters or add a manual job opening above.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {jobs.map((job) => (
                  <div
                    key={job._id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-indigo-300 hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 leading-snug">{job.title}</h3>
                          <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-0.5 font-medium">
                            <Building className="w-3.5 h-3.5 text-slate-400" />
                            <span>{job.company}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleSave(job._id)}
                          className={`p-1.5 rounded-lg border transition cursor-pointer ${
                            isJobSaved(job._id)
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                              : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
                          }`}
                          title="Save Job"
                          aria-label="Save Job"
                        >
                          {isJobSaved(job._id) ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" /> {job.location}
                        </span>
                        {job.salary && (
                          <span className="flex items-center gap-1 font-semibold text-emerald-700">
                            <DollarSign className="w-3 h-3 text-emerald-500" /> {job.salary}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase">
                          {job.employmentType?.replace('_', ' ')}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                          {job.workplaceType}
                        </span>
                      </div>

                      {/* Required skills chips */}
                      {job.requiredSkills?.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap pt-1">
                          {job.requiredSkills.slice(0, 4).map((sk, idx) => (
                            <span key={idx} className="text-[10px] bg-slate-50 border border-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded">
                              {sk}
                            </span>
                          ))}
                          {job.requiredSkills.length > 4 && (
                            <span className="text-[10px] text-slate-400">+{job.requiredSkills.length - 4}</span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedJob(job);
                          setCompatibilityData(null);
                        }}
                        className="flex-1 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl transition text-center border border-slate-200 cursor-pointer"
                      >
                        View Details
                      </button>

                      {job.applicationUrl && (
                        <a
                          href={job.applicationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition border border-indigo-100"
                          title="Apply on Official Site"
                          aria-label="Apply on Official Site"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: SAVED */}
        {activeTab === 'SAVED' && (
          <div>
            {savedJobs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                <Bookmark className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 mt-2">No saved jobs yet.</p>
                <p className="text-xs text-slate-500 mt-0.5">Click the bookmark icon on any job to save it for quick access.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {savedJobs.map((item) => {
                  const job = item.job;
                  if (!job) return null;
                  return (
                    <div
                      key={item._id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{job.title}</h3>
                        <p className="text-xs text-slate-600 font-medium">{job.company} • {job.location}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {job.employmentType}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Saved {item.savedAt ? new Date(item.savedAt).toLocaleDateString() : 'Recently'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedJob(job);
                            setCompatibilityData(null);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition cursor-pointer"
                        >
                          View Fit
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate(`/application-assistant?jobId=${job._id}`)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-sm cursor-pointer"
                        >
                          Prepare Application
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSave(job._id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition"
                          title="Remove bookmark"
                          aria-label="Remove bookmark"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Job Details Slide-Over / Modal */}
        {selectedJob && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-5">
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">{selectedJob.company}</span>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">{selectedJob.title}</h2>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {selectedJob.location}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {selectedJob.employmentType}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                {resumes.length > 0 && (
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-700 focus:outline-none"
                    aria-label="Select resume for compatibility match"
                  >
                    {resumes.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.fileName || 'Primary Resume'}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={() => handleAnalyzeFit(selectedJob)}
                  disabled={isMatching}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium text-xs hover:from-indigo-700 hover:to-violet-700 transition shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isMatching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Analyze AI Compatibility
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigate(`/application-assistant?jobId=${selectedJob._id}`);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-xs transition cursor-pointer"
                >
                  Generate Application Materials
                </button>

                {selectedJob.applicationUrl && (
                  <a
                    href={selectedJob.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium text-xs transition cursor-pointer"
                  >
                    Apply on Official Site <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* Compatibility Result */}
              {compatibilityData && (
                <div className="p-4 rounded-xl bg-slate-50 border border-indigo-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">AI Compatibility Score</span>
                    <span className="text-sm font-black text-indigo-600">{compatibilityData.matchScore}%</span>
                  </div>

                  {/* Matching vs Missing Skills */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-white rounded-lg border border-slate-200">
                      <p className="font-semibold text-emerald-700 mb-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Matching Skills
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {(compatibilityData.matchingSkills || []).map((sk, idx) => (
                          <span key={idx} className="bg-emerald-50 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-medium">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 bg-white rounded-lg border border-slate-200">
                      <p className="font-semibold text-rose-700 mb-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Missing Skills
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {(compatibilityData.missingSkills || []).map((sk, idx) => (
                          <span key={idx} className="bg-rose-50 text-rose-800 text-[10px] px-2 py-0.5 rounded font-medium">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Job Description */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Job Description</h4>
                <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {selectedJob.description}
                </div>
              </div>

              {/* Required Skills */}
              {selectedJob.requiredSkills?.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Required Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedJob.requiredSkills.map((sk, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold text-xs border border-indigo-100">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Add Manual Job Modal */}
        {isManualModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Add Manual Job Opportunity</h3>
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                  aria-label="Close add job modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleManualSubmit} className="space-y-3">
                <div>
                  <label htmlFor="manual-job-title" className="block text-xs font-semibold text-slate-700 mb-1">Job Title</label>
                  <input
                    id="manual-job-title"
                    type="text"
                    required
                    value={manualForm.title}
                    onChange={(e) => setManualForm({ ...manualForm, title: e.target.value })}
                    placeholder="e.g. Software Engineer"
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="manual-company" className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
                    <input
                      id="manual-company"
                      type="text"
                      required
                      value={manualForm.company}
                      onChange={(e) => setManualForm({ ...manualForm, company: e.target.value })}
                      placeholder="e.g. Acme Corp"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label htmlFor="manual-location" className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                    <input
                      id="manual-location"
                      type="text"
                      value={manualForm.location}
                      onChange={(e) => setManualForm({ ...manualForm, location: e.target.value })}
                      placeholder="e.g. Remote / New York"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="manual-desc" className="block text-xs font-semibold text-slate-700 mb-1">Job Description</label>
                  <textarea
                    id="manual-desc"
                    required
                    rows={4}
                    value={manualForm.description}
                    onChange={(e) => setManualForm({ ...manualForm, description: e.target.value })}
                    placeholder="Paste job overview, key responsibilities, and qualifications..."
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label htmlFor="manual-skills" className="block text-xs font-semibold text-slate-700 mb-1">Required Skills (Comma-separated)</label>
                  <input
                    id="manual-skills"
                    type="text"
                    value={manualForm.requiredSkills}
                    onChange={(e) => setManualForm({ ...manualForm, requiredSkills: e.target.value })}
                    placeholder="React, Node.js, TypeScript, SQL"
                    className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="manual-salary" className="block text-xs font-semibold text-slate-700 mb-1">Salary Range</label>
                    <input
                      id="manual-salary"
                      type="text"
                      value={manualForm.salary}
                      onChange={(e) => setManualForm({ ...manualForm, salary: e.target.value })}
                      placeholder="$90,000 - $120,000"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label htmlFor="manual-app-url" className="block text-xs font-semibold text-slate-700 mb-1">Application URL</label>
                    <input
                      id="manual-app-url"
                      type="url"
                      value={manualForm.applicationUrl}
                      onChange={(e) => setManualForm({ ...manualForm, applicationUrl: e.target.value })}
                      placeholder="https://company.com/apply"
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsManualModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs transition shadow-sm cursor-pointer"
                  >
                    Save Opportunity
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

export default JobDiscovery;
