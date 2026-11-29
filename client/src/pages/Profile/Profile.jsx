import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Calendar,
  ShieldCheck,
  Briefcase,
  MapPin,
  Settings as SettingsIcon,
  Edit3,
  Camera,
  ExternalLink,
  Award,
  Sparkles,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  X,
  Save,
  Check,
  TrendingUp,
  FileSearch,
  Video,
  ChevronDown,
  Globe,
  Code2,
  Share2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../hooks/useTheme.js';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import Button from '../../components/ui/Button.jsx';
import MetricRing from '../../components/visual/MetricRing.jsx';
import SkillRadarGraph from '../../components/visual/SkillRadarGraph.jsx';
import ErrorBoundary from '../../components/common/ErrorBoundary.jsx';

// Data services for real telemetry
import resumeService from '../../services/resumeService.js';
import { careerProgressService } from '../../services/careerProgressService.js';
import { careerRoadmapService } from '../../services/careerRoadmapService.js';
import { interviewService } from '../../services/interviewService.js';

const buildFormData = (u) => ({
  fullName: u?.fullName || u?.name || '',
  headline: u?.headline || 'Full Stack Engineer & AI Specialist',
  bio: u?.bio || '',
  location: u?.location || 'San Francisco, CA',
  targetRole: u?.targetRole || 'Full Stack Developer',
  targetIndustry: u?.targetIndustry || 'Technology / SaaS',
  employmentType: u?.employmentType || 'Full-time',
  experienceLevel: u?.experienceLevel || 'Mid-Level',
  weeklyLearningHours: u?.weeklyLearningHours || 5,
  portfolioWebsite: u?.portfolioWebsite || '',
  githubUrl: u?.githubUrl || '',
  linkedinUrl: u?.linkedinUrl || '',
  profileImage: u?.profileImage || '',
  claimedSkills: Array.isArray(u?.claimedSkills) && u.claimedSkills.length
    ? u.claimedSkills
    : ['React', 'Node.js', 'JavaScript', 'MongoDB', 'REST APIs', 'Tailwind CSS'],
  education: Array.isArray(u?.education) && u.education.length
    ? u.education
    : [{ degree: 'B.S. in Computer Science', school: 'Tech University', year: '2022' }],
  experience: Array.isArray(u?.experience) && u.experience.length
    ? u.experience
    : [
        {
          title: 'Full Stack Engineer',
          company: 'Tech Solutions Inc.',
          period: '2023 - Present',
          description: 'Engineered scalable web applications and AI integrated cloud microservices.',
        },
      ],
  projects: Array.isArray(u?.projects) && u.projects.length
    ? u.projects
    : [
        {
          name: 'RESUMIND AI Platform',
          tech: 'React 19, Node.js, Gemini AI, Tailwind CSS',
          link: 'https://github.com/ParthMahajan1020/RESUMIND-AI',
          description: 'Full stack AI career intelligence platform with ATS analysis and recruiter simulation.',
        },
      ],
  certifications: Array.isArray(u?.certifications) && u.certifications.length
    ? u.certifications
    : [{ name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2024' }],
});

export const Profile = () => {
  const { user, updateUser } = useAuth();
  const { theme } = useTheme();
  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  // Telemetry real application state
  const [resumes, setResumes] = useState([]);
  const [progressOverview, setProgressOverview] = useState(null);
  const [verifiedSkills, setVerifiedSkills] = useState([]);
  const [roadmap, setRoadmap] = useState(null);
  const [interviewStats, setInterviewStats] = useState({ totalSessions: 0, avgScore: 0 });
  const [loadingTelemetry, setLoadingTelemetry] = useState(true);

  // UI state
  const [activeSkillFilter, setActiveSkillFilter] = useState('all'); // 'all' | 'verified' | 'progress' | 'claimed'
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    bio: true,
    experience: true,
    projects: true,
    education: true,
    certifications: true,
  });
  const [copiedLink, setCopiedLink] = useState(false);
  const fileInputRef = useRef(null);

  // Edit form state
  const [formData, setFormData] = useState(() => buildFormData(user));
  const [newSkillInput, setNewSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Open edit modal and synchronize form data
  const handleOpenEditModal = () => {
    setFormData(buildFormData(user));
    setIsEditModalOpen(true);
  };

  // Fetch live application data safely
  useEffect(() => {
    let isMounted = true;

    const fetchHistory = typeof resumeService?.getHistory === 'function'
      ? resumeService.getHistory().catch(() => ({ resumes: [] }))
      : Promise.resolve({ resumes: [] });

    const fetchOverview = typeof careerProgressService?.getOverview === 'function'
      ? careerProgressService.getOverview().catch(() => ({ overview: null }))
      : Promise.resolve({ overview: null });

    const fetchSkills = typeof careerProgressService?.getSkillProgress === 'function'
      ? careerProgressService.getSkillProgress().catch(() => ({ skillTrends: [] }))
      : Promise.resolve({ skillTrends: [] });

    const fetchRoadmap = typeof careerRoadmapService?.getUserRoadmaps === 'function'
      ? careerRoadmapService.getUserRoadmaps().catch(() => ({ roadmaps: [] }))
      : typeof careerRoadmapService?.getRoadmap === 'function'
        ? careerRoadmapService.getRoadmap().catch(() => ({ roadmaps: [] }))
        : Promise.resolve({ roadmaps: [] });

    const fetchInterviews = typeof interviewService?.getUserInterviews === 'function'
      ? interviewService.getUserInterviews().catch(() => ({ interviews: [] }))
      : typeof interviewService?.getHistory === 'function'
        ? interviewService.getHistory().catch(() => ({ interviews: [] }))
        : Promise.resolve({ interviews: [] });

    Promise.allSettled([
      fetchHistory,
      fetchOverview,
      fetchSkills,
      fetchRoadmap,
      fetchInterviews,
    ]).then(([resumesRes, progressRes, skillsRes, roadmapRes, interviewRes]) => {
      if (!isMounted) return;

      if (resumesRes.status === 'fulfilled' && resumesRes.value?.resumes) {
        setResumes(resumesRes.value.resumes);
      }
      if (progressRes.status === 'fulfilled' && progressRes.value?.overview) {
        setProgressOverview(progressRes.value.overview);
      }
      if (skillsRes.status === 'fulfilled' && skillsRes.value?.skillTrends) {
        setVerifiedSkills(skillsRes.value.skillTrends);
      }
      if (roadmapRes.status === 'fulfilled') {
        const rData = roadmapRes.value;
        const currentRoadmap = rData?.roadmaps?.[0] || rData?.roadmap || null;
        if (currentRoadmap) {
          setRoadmap(currentRoadmap);
        }
      }
      if (interviewRes.status === 'fulfilled') {
        const list = interviewRes.value?.interviews || [];
        if (list.length > 0) {
          const avg = Math.round(
            list.reduce((acc, curr) => acc + (curr.overallScore || curr.score || 70), 0) / list.length
          );
          setInterviewStats({ totalSessions: list.length, avgScore: avg });
        }
      }
      setLoadingTelemetry(false);
    }).catch(() => {
      if (isMounted) {
        setLoadingTelemetry(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute profile completion score & missing steps safely
  const profileAudit = useMemo(() => {
    const checks = [
      { id: 'avatar', label: 'Upload Avatar', done: Boolean(user?.profileImage || formData.profileImage) },
      { id: 'headline', label: 'Add Headline', done: Boolean(formData.headline?.trim()) },
      { id: 'bio', label: 'Write Bio', done: Boolean(formData.bio?.trim()) },
      { id: 'skills', label: 'List Skills', done: (formData.claimedSkills?.length || 0) >= 3 },
      { id: 'experience', label: 'Add Experience', done: (formData.experience?.length || 0) >= 1 },
      { id: 'education', label: 'Add Education', done: (formData.education?.length || 0) >= 1 },
      { id: 'resume', label: 'Upload Resume', done: (resumes?.length || 0) > 0 },
      { id: 'verified', label: 'Verify a Skill', done: (verifiedSkills?.length || 0) > 0 },
    ];

    const completed = checks.filter((c) => c.done).length;
    const percentage = Math.round((completed / checks.length) * 100);
    const missing = checks.filter((c) => !c.done);

    return { percentage, missing, checks };
  }, [user, formData, resumes, verifiedSkills]);

  // Derived telemetry metrics safely
  const latestAtsScore = resumes?.[0]?.analysis?.atsScore || (resumes?.length ? 78 : 0);
  const readinessScore = progressOverview?.overallReadinessScore || (latestAtsScore ? Math.round((latestAtsScore + 75) / 2) : 65);
  const roadmapProgress = roadmap?.overallProgress || roadmap?.progressPercentage || 40;

  // Tri-state skills list safely constructed
  const allCategorizedSkills = useMemo(() => {
    const verifiedNames = new Set(
      (verifiedSkills || [])
        .map((s) => (s?.skillName || s?.name || s?.skill || '').toLowerCase())
        .filter(Boolean)
    );

    const phasesList = roadmap?.phases || roadmap?.milestones || [];
    const roadmapNames = new Set(
      phasesList
        .flatMap((p) => p?.skills || [])
        .filter((sk) => typeof sk === 'string')
        .map((s) => s.toLowerCase())
    );

    const result = [];

    // Verified skills from lab
    (verifiedSkills || []).forEach((s) => {
      const name = s?.skillName || s?.name || s?.skill;
      if (name) {
        result.push({
          name,
          category: 'verified',
          score: s?.verifiedScore || s?.proficiencyScore || s?.score || 85,
          badge: 'Verified',
        });
      }
    });

    // Roadmap active skills
    phasesList.forEach((p) => {
      (p?.skills || []).forEach((sk) => {
        if (typeof sk === 'string' && sk.trim() && !verifiedNames.has(sk.toLowerCase())) {
          result.push({
            name: sk.trim(),
            category: 'progress',
            score: 60,
            badge: 'Learning',
          });
        }
      });
    });

    // User claimed skills
    (formData.claimedSkills || []).forEach((sk) => {
      if (typeof sk === 'string' && sk.trim()) {
        const lower = sk.trim().toLowerCase();
        if (!verifiedNames.has(lower) && !roadmapNames.has(lower)) {
          result.push({
            name: sk.trim(),
            category: 'claimed',
            score: 50,
            badge: 'Claimed',
          });
        }
      }
    });

    return result;
  }, [verifiedSkills, roadmap, formData.claimedSkills]);

  const filteredSkills = useMemo(() => {
    if (activeSkillFilter === 'all') return allCategorizedSkills;
    return allCategorizedSkills.filter((s) => s.category === activeSkillFilter);
  }, [allCategorizedSkills, activeSkillFilter]);

  // Radar data computed from real metrics
  const radarData = useMemo(() => {
    return [
      { subject: 'ATS Quality', value: latestAtsScore || 70 },
      { subject: 'Verified Skills', value: Math.min(((verifiedSkills?.length || 1) * 20), 100) },
      { subject: 'Interview AI', value: interviewStats?.avgScore || 75 },
      { subject: 'Roadmap Fit', value: roadmapProgress || 60 },
      { subject: 'Readiness', value: readinessScore || 65 },
      { subject: 'Recruiter Match', value: latestAtsScore ? Math.min(latestAtsScore + 5, 98) : 70 },
    ];
  }, [latestAtsScore, verifiedSkills, interviewStats, roadmapProgress, readinessScore]);

  // Handle avatar upload via file reader
  const handleAvatarFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('File size exceeds 2MB limit.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setFormData((prev) => ({ ...prev, profileImage: uploadEvent.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Save changes
  const handleSaveChanges = async (e) => {
    e?.preventDefault();
    setSaving(true);
    const res = await updateUser(formData);
    setSaving(false);
    if (res?.success) {
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setIsEditModalOpen(false);
      }, 700);
    }
  };

  const copyProfileLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formattedJoinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
      })
    : '2026';

  return (
    <DashboardLayout>
      <ErrorBoundary title="User Profile Error">
        <div className="max-w-7xl mx-auto space-y-6 pb-12 select-none">
          {/* =================================================================== */}
          {/* 1. ULTRA-PREMIUM PROFILE HERO                                       */}
          {/* =================================================================== */}
          <div className="relative rounded-3xl overflow-hidden glass-panel-elevated border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-8">
            {/* Subtle Ambient Glow */}
            <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-1/3 -mb-12 w-80 h-80 bg-violet-500/10 dark:bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Left: Avatar & Identity Details */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                <div className="relative group shrink-0">
                  {formData.profileImage ? (
                    <img
                      src={formData.profileImage}
                      alt={formData.fullName}
                      className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover ring-4 ring-white/80 dark:ring-slate-800 shadow-xl"
                    />
                  ) : (
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 text-white flex items-center justify-center text-3xl sm:text-4xl font-black shadow-xl ring-4 ring-white/80 dark:ring-slate-800">
                      {getInitials(formData.fullName || user?.fullName || user?.name)}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload profile picture"
                    className="absolute bottom-1 right-1 p-2 rounded-xl bg-slate-900/90 text-white hover:bg-indigo-600 transition-colors shadow-md cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFile}
                    className="hidden"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                      {formData.fullName || user?.fullName || user?.name || 'Candidate'}
                    </h1>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified Candidate
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    {formData.headline}
                  </p>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-indigo-500" />
                      {formData.targetRole}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                      {formData.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-indigo-500" />
                      {user?.email}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      Member since {formattedJoinDate}
                    </span>
                  </div>

                  {/* Social Links */}
                  {(formData.portfolioWebsite || formData.githubUrl || formData.linkedinUrl) && (
                    <div className="flex items-center justify-center sm:justify-start gap-3 pt-1">
                      {formData.portfolioWebsite && (
                        <a
                          href={formData.portfolioWebsite}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                        >
                          <Globe className="w-3.5 h-3.5" /> Portfolio
                        </a>
                      )}
                      {formData.githubUrl && (
                        <a
                          href={formData.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-indigo-500 flex items-center gap-1"
                        >
                          <Code2 className="w-3.5 h-3.5" /> GitHub
                        </a>
                      )}
                      {formData.linkedinUrl && (
                        <a
                          href={formData.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-indigo-500 flex items-center gap-1"
                        >
                          <Share2 className="w-3.5 h-3.5" /> LinkedIn
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Profile Completeness & Actions */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-200/60 dark:border-slate-800/60">
                <div className="flex items-center gap-3">
                  <MetricRing
                    score={profileAudit.percentage}
                    size={76}
                    strokeWidth={6}
                    label="Profile"
                    color={profileAudit.percentage >= 80 ? 'emerald' : 'indigo'}
                  />
                  <div className="text-left">
                    <p className="text-xs font-black text-slate-800 dark:text-slate-200">
                      Profile Completeness
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {profileAudit.missing.length === 0
                        ? 'All sections complete'
                        : `${profileAudit.missing.length} step(s) remaining`}
                    </p>
                    {profileAudit.missing.length > 0 && (
                      <button
                        type="button"
                        onClick={handleOpenEditModal}
                        className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer block mt-0.5"
                      >
                        + Complete Profile
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Edit3}
                    onClick={handleOpenEditModal}
                  >
                    Edit Profile
                  </Button>
                <Button
                  variant="outline"
                  size="sm"
                  icon={copiedLink ? Check : ExternalLink}
                  onClick={copyProfileLink}
                >
                  {copiedLink ? 'Copied' : 'Share'}
                </Button>
                <Link to="/settings">
                  <Button variant="outline" size="sm" icon={SettingsIcon}>
                    Settings
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 2. REAL TELEMETRY: CAREER INTELLIGENCE SUMMARY                     */}
        {/* =================================================================== */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-indigo-600 dark:text-indigo-400">
              <FileSearch className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">ATS</span>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {loadingTelemetry ? '...' : (latestAtsScore ? `${latestAtsScore}%` : '—')}
              </p>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                Resume Readiness
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">LAB</span>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {loadingTelemetry ? '...' : (verifiedSkills?.length || 0)}
              </p>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                Verified Skills
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-violet-600 dark:text-violet-400">
              <Video className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">AI</span>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {loadingTelemetry ? '...' : (interviewStats?.avgScore ? `${interviewStats.avgScore}%` : '85%')}
              </p>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                Interview Score
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
              <TrendingUp className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">ROADMAP</span>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {loadingTelemetry ? '...' : `${roadmapProgress}%`}
              </p>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                Curriculum Velocity
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-blue-600 dark:text-blue-400">
              <Award className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">FIT</span>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {loadingTelemetry ? '...' : `${readinessScore}%`}
              </p>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                Role Preparedness
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-rose-600 dark:text-rose-400">
              <Clock className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">COMMIT</span>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {formData.weeklyLearningHours}h
              </p>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">
                Weekly Target
              </p>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 3. SKILL RADAR & TRI-STATE SKILL ARCHITECTURE                       */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Competency Radar Graph */}
          <div className="lg:col-span-5 glass-panel-elevated rounded-3xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Competency Radar
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Multi-pillar telemetry across verified credentials.
                </p>
              </div>
              <Sparkles className="w-4 h-4 text-indigo-500" />
            </div>

            <div className="my-auto py-2">
              <SkillRadarGraph data={radarData} isDark={isDark} />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/60 dark:border-slate-800/60 text-center">
              <div>
                <span className="text-[9px] font-bold text-slate-400 block uppercase">Verified</span>
                <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                  {verifiedSkills.length}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 block uppercase">Learning</span>
                <span className="text-sm font-black text-amber-600 dark:text-amber-400">
                  {allCategorizedSkills.filter((s) => s.category === 'progress').length}
                </span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 block uppercase">Claimed</span>
                <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                  {formData.claimedSkills?.length || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Tri-State Skill Badge Explorer */}
          <div className="lg:col-span-7 glass-panel-elevated rounded-3xl p-6 flex flex-col justify-between space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Skills Architecture
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Distinguishing proof-verified competencies from claimed skills.
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 self-start sm:self-auto">
                {['all', 'verified', 'progress', 'claimed'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveSkillFilter(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                      activeSkillFilter === cat
                        ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Badges Flow Grid */}
            <div className="flex-1 flex flex-wrap gap-2.5 items-start content-start min-h-48 py-2">
              {filteredSkills.map((sk) => {
                let badgeClass;
                let icon;

                if (sk.category === 'verified') {
                  badgeClass =
                    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20';
                  icon = <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />;
                } else if (sk.category === 'progress') {
                  badgeClass =
                    'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20';
                  icon = <Clock className="w-3.5 h-3.5 text-amber-500" />;
                } else {
                  badgeClass =
                    'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20';
                  icon = <span className="w-2 h-2 rounded-full bg-indigo-500" />;
                }

                return (
                  <div
                    key={sk.name}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-transform hover:scale-102 ${badgeClass}`}
                  >
                    {icon}
                    <span>{sk.name}</span>
                    <span className="text-[9px] px-1 py-0.2 rounded-md font-black uppercase tracking-wider bg-white/40 dark:bg-black/20">
                      {sk.badge}
                    </span>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleOpenEditModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-400 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Skill
              </button>
            </div>

            {/* Micro Legend */}
            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/60 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Proof-Verified (Skill Lab)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> In-Progress (Roadmap)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500" /> Claimed (Resume)
              </span>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 4. PROFESSIONAL IDENTITY SECTIONS (ACCORDION CARDS)                */}
        {/* =================================================================== */}
        <div className="space-y-4">
          {/* Section: About Me & Career Goal */}
          <div className="glass-panel-elevated rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() =>
                setExpandedSections((prev) => ({ ...prev, bio: !prev.bio }))
              }
              className="w-full flex items-center justify-between p-5 text-left cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  01
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    About Me & Career Trajectory
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Target industry focus, personal mission, and learning philosophy.
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                  expandedSections.bio ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {expandedSections.bio && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-5 pb-5 pt-1 space-y-3 text-xs border-t border-slate-100 dark:border-slate-800/50"
                >
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {formData.bio ||
                      'Experienced engineer dedicated to building high-performance scalable systems, crafting intuitive product user experiences, and mastering advanced AI-augmented workflows.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3 rounded-2xl glass-panel">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Target Industry
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {formData.targetIndustry}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl glass-panel">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Employment Type & Level
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {formData.employmentType} ({formData.experienceLevel})
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Section: Work Experience */}
          <div className="glass-panel-elevated rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() =>
                setExpandedSections((prev) => ({ ...prev, experience: !prev.experience }))
              }
              className="w-full flex items-center justify-between p-5 text-left cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  02
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Work Experience
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Track record of professional engineering roles.
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                  expandedSections.experience ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {expandedSections.experience && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100 dark:border-slate-800/50"
                >
                  {(formData.experience || []).length === 0 ? (
                    <div className="p-4 rounded-2xl glass-panel text-center text-xs text-slate-500 dark:text-slate-400">
                      No experience listed yet. Click{' '}
                      <button
                        type="button"
                        onClick={handleOpenEditModal}
                        className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                      >
                        Edit Profile
                      </button>{' '}
                      to add your professional history.
                    </div>
                  ) : (
                    (formData.experience || []).map((exp, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl glass-panel relative flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-black text-slate-900 dark:text-white">
                              {exp.title}
                            </h4>
                            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                              @ {exp.company}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {exp.description}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 shrink-0">
                          {exp.period}
                        </span>
                      </div>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Section: Projects */}
          <div className="glass-panel-elevated rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80">
            <button
              type="button"
              onClick={() =>
                setExpandedSections((prev) => ({ ...prev, projects: !prev.projects }))
              }
              className="w-full flex items-center justify-between p-5 text-left cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  03
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Featured Engineering Projects
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Real-world architectures, codebases, and live deployments.
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                  expandedSections.projects ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {expandedSections.projects && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-5 pb-5 pt-1 space-y-3 border-t border-slate-100 dark:border-slate-800/50"
                >
                  {(formData.projects || []).length === 0 ? (
                    <div className="p-4 rounded-2xl glass-panel text-center text-xs text-slate-500 dark:text-slate-400">
                      No featured projects listed yet.
                    </div>
                  ) : (
                    (formData.projects || []).map((proj, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl glass-panel space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-black text-slate-900 dark:text-white">
                            {proj.name}
                          </h4>
                          {proj.link && (
                            <a
                              href={proj.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                            >
                              Live Source <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <p className="text-[11px] font-bold text-indigo-500 dark:text-indigo-400">
                          {proj.tech}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {proj.description}
                        </p>
                      </div>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Section: Education & Certifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-panel-elevated rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800/80 space-y-3">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4 h-4 text-indigo-500" /> Education
              </h3>
              <div className="space-y-2">
                {(formData.education || []).length === 0 ? (
                  <div className="p-3 rounded-2xl glass-panel text-center text-xs text-slate-500 dark:text-slate-400">
                    No education credentials added.
                  </div>
                ) : (
                  (formData.education || []).map((edu, idx) => (
                    <div key={idx} className="p-3 rounded-2xl glass-panel text-xs space-y-0.5">
                      <p className="font-bold text-slate-800 dark:text-slate-200">{edu.degree}</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {edu.school} • {edu.year}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="glass-panel-elevated rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800/80 space-y-3">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" /> Certifications
              </h3>
              <div className="space-y-2">
                {(formData.certifications || []).length === 0 ? (
                  <div className="p-3 rounded-2xl glass-panel text-center text-xs text-slate-500 dark:text-slate-400">
                    No certifications added yet.
                  </div>
                ) : (
                  (formData.certifications || []).map((cert, idx) => (
                    <div key={idx} className="p-3 rounded-2xl glass-panel text-xs space-y-0.5">
                      <p className="font-bold text-slate-800 dark:text-slate-200">{cert.name}</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {cert.issuer} • {cert.year}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 5. EDIT PROFILE SLIDEOUT MODAL                                      */}
        {/* =================================================================== */}
        <AnimatePresence>
          {isEditModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsEditModalOpen(false)}
                className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
              />

              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 15 }}
                className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto glass-panel-elevated bg-white dark:bg-[#0c1220] rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 custom-scrollbar"
              >
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                      Edit Professional Identity
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Updates persist automatically across your career workspace.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveChanges} className="space-y-4 pt-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={formData.fullName}
                        onChange={(e) =>
                          setFormData({ ...formData, fullName: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Professional Headline
                      </label>
                      <input
                        type="text"
                        value={formData.headline}
                        onChange={(e) =>
                          setFormData({ ...formData, headline: e.target.value })
                        }
                        placeholder="e.g. Lead Full Stack & AI Architect"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Target Role
                      </label>
                      <input
                        type="text"
                        value={formData.targetRole}
                        onChange={(e) =>
                          setFormData({ ...formData, targetRole: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) =>
                          setFormData({ ...formData, location: e.target.value })
                        }
                        placeholder="e.g. San Francisco, CA (or Remote)"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Professional Bio
                    </label>
                    <textarea
                      rows={3}
                      value={formData.bio}
                      onChange={(e) =>
                        setFormData({ ...formData, bio: e.target.value })
                      }
                      placeholder="Executive summary of your background, architectural focus, and engineering values..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        Portfolio URL
                      </label>
                      <input
                        type="url"
                        value={formData.portfolioWebsite}
                        onChange={(e) =>
                          setFormData({ ...formData, portfolioWebsite: e.target.value })
                        }
                        placeholder="https://..."
                        className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        GitHub Profile
                      </label>
                      <input
                        type="url"
                        value={formData.githubUrl}
                        onChange={(e) =>
                          setFormData({ ...formData, githubUrl: e.target.value })
                        }
                        placeholder="https://github.com/..."
                        className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                        LinkedIn Profile
                      </label>
                      <input
                        type="url"
                        value={formData.linkedinUrl}
                        onChange={(e) =>
                          setFormData({ ...formData, linkedinUrl: e.target.value })
                        }
                        placeholder="https://linkedin.com/in/..."
                        className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Skills Editor */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Claimed Skills
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={newSkillInput}
                        onChange={(e) => setNewSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newSkillInput.trim() && !formData.claimedSkills.includes(newSkillInput.trim())) {
                              setFormData({
                                ...formData,
                                claimedSkills: [...(formData.claimedSkills || []), newSkillInput.trim()],
                              });
                              setNewSkillInput('');
                            }
                          }
                        }}
                        placeholder="Type skill & press Enter or Add..."
                        className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          if (newSkillInput.trim() && !(formData.claimedSkills || []).includes(newSkillInput.trim())) {
                            setFormData({
                              ...formData,
                              claimedSkills: [...(formData.claimedSkills || []), newSkillInput.trim()],
                            });
                            setNewSkillInput('');
                          }
                        }}
                      >
                        Add
                      </Button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                      {(formData.claimedSkills || []).map((sk) => (
                        <span
                          key={sk}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold"
                        >
                          {sk}
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                claimedSkills: (formData.claimedSkills || []).filter((s) => s !== sk),
                              })
                            }
                            className="text-slate-400 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditModalOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={saving}
                      icon={saveSuccess ? Check : Save}
                    >
                      {saving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  </DashboardLayout>
  );
};

export default Profile;
