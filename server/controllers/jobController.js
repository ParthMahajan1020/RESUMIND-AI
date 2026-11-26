import Job from '../models/Job.js';
import Resume from '../models/Resume.js';
import SkillAssessment from '../models/SkillAssessment.js';
import { ensureStarterJobs, calculateJobCompatibility } from '../services/jobService.js';

/**
 * @desc    Get all jobs with filters and search
 * @route   GET /api/jobs
 * @access  Private
 */
export const getJobs = async (req, res, next) => {
  try {
    await ensureStarterJobs();

    const {
      q,
      role,
      location,
      employmentType,
      experienceLevel,
      workplaceType,
      company,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};

    if (q && q.trim()) {
      filter.$or = [
        { title: { $regex: q.trim(), $options: 'i' } },
        { company: { $regex: q.trim(), $options: 'i' } },
        { description: { $regex: q.trim(), $options: 'i' } },
        { requiredSkills: { $in: [new RegExp(q.trim(), 'i')] } },
      ];
    }

    if (role && role.trim()) {
      filter.title = { $regex: role.trim(), $options: 'i' };
    }

    if (company && company.trim()) {
      filter.company = { $regex: company.trim(), $options: 'i' };
    }

    if (location && location.trim()) {
      filter.location = { $regex: location.trim(), $options: 'i' };
    }

    if (employmentType && employmentType !== 'all') {
      filter.employmentType = employmentType;
    }

    if (experienceLevel && experienceLevel !== 'all') {
      filter.experienceLevel = experienceLevel;
    }

    if (workplaceType && workplaceType !== 'all') {
      filter.workplaceType = workplaceType;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort({ postedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Job.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)) || 1,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search jobs with query
 * @route   GET /api/jobs/search
 * @access  Private
 */
export const searchJobs = async (req, res, next) => {
  return getJobs(req, res, next);
};

/**
 * @desc    Get single job by ID
 * @route   GET /api/jobs/:id
 * @access  Private
 */
export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Manually post / add a job opportunity
 * @route   POST /api/jobs/manual
 * @access  Private
 */
export const addJobManual = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      title,
      company,
      description,
      location = 'Remote',
      employmentType = 'full_time',
      experienceLevel = 'entry_level',
      workplaceType = 'remote',
      requiredSkills = [],
      applicationUrl = '',
      salary = '',
      source = 'Manual Entry',
    } = req.body;

    if (!title || !company || !description) {
      return res.status(400).json({
        success: false,
        message: 'Job title, company, and job description are required.',
      });
    }

    const parsedSkills = Array.isArray(requiredSkills)
      ? requiredSkills
      : String(requiredSkills)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const job = await Job.create({
      title: title.trim(),
      company: company.trim(),
      description: description.trim(),
      location: location.trim(),
      employmentType,
      experienceLevel,
      workplaceType,
      requiredSkills: parsedSkills,
      applicationUrl: applicationUrl.trim(),
      salary: salary.trim(),
      source: source.trim(),
      createdBy: userId,
      postedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Job opportunity created successfully.',
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Calculate candidate compatibility for a specific job
 * @route   POST /api/jobs/:id/match
 * @access  Private
 */
export const matchJobWithResume = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { resumeId } = req.body;

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    let resume = null;
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, user: userId });
    } else {
      resume = await Resume.findOne({ user: userId }).sort({ createdAt: -1 });
    }

    if (!resume) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume first to evaluate job compatibility.',
      });
    }

    // Pull verified skills
    const verifiedAssessments = await SkillAssessment.find({
      user: userId,
      status: 'COMPLETED',
      score: { $gte: 60 },
    });
    const verifiedSkills = verifiedAssessments.map((a) => a.skillName || a.skill);

    const compatibility = await calculateJobCompatibility({
      job,
      resumeText: resume.extractedText || '',
      verifiedSkills,
    });

    res.status(200).json({
      success: true,
      jobId: job._id,
      resumeId: resume._id,
      compatibility,
    });
  } catch (error) {
    next(error);
  }
};
