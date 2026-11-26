import JobApplication from '../models/JobApplication.js';
import Job from '../models/Job.js';

/**
 * @desc    Create a job application record
 * @route   POST /api/applications
 * @access  Private
 */
export const createJobApplication = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      jobId,
      company,
      jobTitle,
      jobDescription = '',
      location = '',
      applicationUrl = '',
      resumeVersionId = null,
      coverLetterId = null,
      status = 'APPLIED',
      applicationDate = new Date(),
      interviewDates = [],
      recruiterContact = {},
      followUpDate = null,
      salary = null,
      notes = '',
    } = req.body;

    let finalCompany = company;
    let finalTitle = jobTitle;
    let finalDesc = jobDescription;
    let finalUrl = applicationUrl;

    if (jobId) {
      const job = await Job.findById(jobId);
      if (job) {
        if (!finalCompany) finalCompany = job.company;
        if (!finalTitle) finalTitle = job.title;
        if (!finalDesc) finalDesc = job.description;
        if (!finalUrl) finalUrl = job.applicationUrl;
      }
    }

    if (!finalCompany || !finalTitle) {
      return res.status(400).json({
        success: false,
        message: 'Company name and job title are required.',
      });
    }

    const application = await JobApplication.create({
      user: userId,
      job: jobId || null,
      company: finalCompany.trim(),
      jobTitle: finalTitle.trim(),
      jobDescription: finalDesc,
      location,
      applicationUrl: finalUrl,
      resumeVersion: resumeVersionId || null,
      coverLetter: coverLetterId || null,
      status,
      applicationDate,
      interviewDates,
      recruiterContact,
      followUpDate,
      salary,
      notes,
      history: [
        {
          previousStatus: 'NEW',
          newStatus: status,
          changedAt: new Date(),
          note: 'Initial application logged.',
        },
      ],
    });

    res.status(201).json({
      success: true,
      message: 'Job application tracked successfully.',
      application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's job applications with filtering
 * @route   GET /api/applications
 * @access  Private
 */
export const getJobApplications = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status, company, search } = req.query;

    const filter = { user: userId };

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (company) {
      filter.company = { $regex: company, $options: 'i' };
    }

    if (search) {
      filter.$or = [
        { company: { $regex: search, $options: 'i' } },
        { jobTitle: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } },
      ];
    }

    const applications = await JobApplication.find(filter)
      .sort({ updatedAt: -1, createdAt: -1 })
      .populate('job', 'title company location salary')
      .populate('resumeVersion', 'versionName targetRole')
      .populate('coverLetter', 'title documentType');

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single job application details
 * @route   GET /api/applications/:id
 * @access  Private
 */
export const getJobApplicationById = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const application = await JobApplication.findOne({
      _id: req.params.id,
      user: userId,
    })
      .populate('job')
      .populate('resumeVersion')
      .populate('coverLetter');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update job application
 * @route   PUT /api/applications/:id
 * @access  Private
 */
export const updateJobApplication = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const {
      company,
      jobTitle,
      jobDescription,
      location,
      applicationUrl,
      resumeVersionId,
      coverLetterId,
      status,
      applicationDate,
      interviewDates,
      recruiterContact,
      followUpDate,
      salary,
      notes,
    } = req.body;

    const existing = await JobApplication.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Application not found or unauthorized.',
      });
    }

    if (status && status !== existing.status) {
      existing.history.push({
        previousStatus: existing.status,
        newStatus: status,
        changedAt: new Date(),
        note: `Status updated to ${status}`,
      });
      existing.status = status;
    }

    if (company) existing.company = company.trim();
    if (jobTitle) existing.jobTitle = jobTitle.trim();
    if (jobDescription !== undefined) existing.jobDescription = jobDescription;
    if (location !== undefined) existing.location = location;
    if (applicationUrl !== undefined) existing.applicationUrl = applicationUrl;
    if (resumeVersionId !== undefined) existing.resumeVersion = resumeVersionId || null;
    if (coverLetterId !== undefined) existing.coverLetter = coverLetterId || null;
    if (applicationDate) existing.applicationDate = applicationDate;
    if (interviewDates) existing.interviewDates = interviewDates;
    if (recruiterContact) existing.recruiterContact = recruiterContact;
    if (followUpDate !== undefined) existing.followUpDate = followUpDate;
    if (salary) existing.salary = salary;
    if (notes !== undefined) existing.notes = notes;

    await existing.save();

    res.status(200).json({
      success: true,
      message: 'Application updated successfully.',
      application: existing,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Quick update status (Kanban drag-and-drop / column transition)
 * @route   PATCH /api/applications/:id/status
 * @access  Private
 */
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { status, note = '' } = req.body;

    const validStatuses = [
      'INTERESTED',
      'APPLIED',
      'ASSESSMENT',
      'INTERVIEW',
      'OFFER',
      'REJECTED',
      'WITHDRAWN',
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid application status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const application = await JobApplication.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found or unauthorized.',
      });
    }

    const previousStatus = application.status;
    application.status = status;
    application.history.push({
      previousStatus,
      newStatus: status,
      changedAt: new Date(),
      note: note || `Stage moved from ${previousStatus} to ${status}`,
    });

    await application.save();

    res.status(200).json({
      success: true,
      message: `Status updated to ${status}`,
      application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete job application
 * @route   DELETE /api/applications/:id
 * @access  Private
 */
export const deleteJobApplication = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const application = await JobApplication.findOneAndDelete({
      _id: req.params.id,
      user: userId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get application tracker analytics & conversion rates
 * @route   GET /api/applications/analytics
 * @access  Private
 */
export const getApplicationAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const applications = await JobApplication.find({ user: userId });

    const total = applications.length;
    const statusCounts = {
      INTERESTED: 0,
      APPLIED: 0,
      ASSESSMENT: 0,
      INTERVIEW: 0,
      OFFER: 0,
      REJECTED: 0,
      WITHDRAWN: 0,
    };

    const companyDistribution = {};
    const roleDistribution = {};

    applications.forEach((app) => {
      if (statusCounts[app.status] !== undefined) {
        statusCounts[app.status]++;
      }
      companyDistribution[app.company] = (companyDistribution[app.company] || 0) + 1;
      roleDistribution[app.jobTitle] = (roleDistribution[app.jobTitle] || 0) + 1;
    });

    const activeApplications = total - (statusCounts.OFFER + statusCounts.REJECTED + statusCounts.WITHDRAWN);
    const interviewCount = statusCounts.INTERVIEW + statusCounts.OFFER;
    const offerCount = statusCounts.OFFER;

    const interviewConversionRate = total > 0 ? Math.round((interviewCount / total) * 100) : 0;
    const offerConversionRate = total > 0 ? Math.round((offerCount / total) * 100) : 0;

    res.status(200).json({
      success: true,
      analytics: {
        total,
        activeApplications,
        interviewCount,
        offerCount,
        interviewConversionRate,
        offerConversionRate,
        statusCounts,
        topCompanies: Object.entries(companyDistribution)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([name, count]) => ({ name, count })),
        topRoles: Object.entries(roleDistribution)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([title, count]) => ({ title, count })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get follow-up reminders & scheduled interviews
 * @route   GET /api/applications/reminders
 * @access  Private
 */
export const getApplicationReminders = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const applications = await JobApplication.find({
      user: userId,
      status: { $nin: ['OFFER', 'REJECTED', 'WITHDRAWN'] },
    }).sort({ followUpDate: 1 });

    const upcomingFollowUps = [];
    const overdueFollowUps = [];
    const upcomingInterviews = [];

    applications.forEach((app) => {
      if (app.followUpDate) {
        if (new Date(app.followUpDate) < now) {
          overdueFollowUps.push({
            applicationId: app._id,
            company: app.company,
            jobTitle: app.jobTitle,
            followUpDate: app.followUpDate,
          });
        } else {
          upcomingFollowUps.push({
            applicationId: app._id,
            company: app.company,
            jobTitle: app.jobTitle,
            followUpDate: app.followUpDate,
          });
        }
      }

      if (Array.isArray(app.interviewDates)) {
        app.interviewDates.forEach((inv) => {
          if (new Date(inv.date) >= now && !inv.completed) {
            upcomingInterviews.push({
              applicationId: app._id,
              company: app.company,
              jobTitle: app.jobTitle,
              roundName: inv.roundName,
              date: inv.date,
              notes: inv.notes,
            });
          }
        });
      }
    });

    res.status(200).json({
      success: true,
      reminders: {
        upcomingFollowUps,
        overdueFollowUps,
        upcomingInterviews: upcomingInterviews.sort((a, b) => new Date(a.date) - new Date(b.date)),
      },
    });
  } catch (error) {
    next(error);
  }
};
