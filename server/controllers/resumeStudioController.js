import ResumeVersion from '../models/ResumeVersion.js';
import Resume from '../models/Resume.js';
import resumeStudioService from '../services/ai/resumeStudioService.js';
import extractionService from '../services/extractionService.js';

/**
 * @desc    Get all resume studio versions for user
 * @route   GET /api/resume-studio/versions
 * @access  Private
 */
export const getVersions = async (req, res, next) => {
  try {
    const versions = await ResumeVersion.find({ user: req.user._id }).sort({
      updatedAt: -1,
    });

    res.status(200).json({
      success: true,
      count: versions.length,
      versions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single resume version by ID
 * @route   GET /api/resume-studio/versions/:id
 * @access  Private
 */
export const getVersionById = async (req, res, next) => {
  try {
    const version = await ResumeVersion.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!version) {
      return res.status(404).json({
        success: false,
        message: 'Resume version not found',
      });
    }

    res.status(200).json({
      success: true,
      version,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new resume version (blank or imported from an uploaded resume)
 * @route   POST /api/resume-studio/versions
 * @access  Private
 */
export const createVersion = async (req, res, next) => {
  try {
    const { versionName, targetRole, sourceResumeId, initialData } = req.body;

    let parsedData = {};

    if (sourceResumeId) {
      const sourceResume = await Resume.findOne({
        _id: sourceResumeId,
        user: req.user._id,
      });

      if (sourceResume) {
        let resumeText = sourceResume.extractedText;
        if (!resumeText && sourceResume.filePath) {
          const extraction = await extractionService.extractText(
            sourceResume.filePath,
            sourceResume.fileType,
            sourceResume.originalName
          );
          resumeText = extraction.text;
        }

        if (resumeText && resumeText.trim().length >= 30) {
          try {
            parsedData = await resumeStudioService.parseResumeTextToStructured(resumeText);
          } catch (parseErr) {
            console.error('Failed to parse resume text to studio structured format:', parseErr);
          }
        }
      }
    }

    const version = await ResumeVersion.create({
      user: req.user._id,
      sourceResume: sourceResumeId || null,
      versionName: (versionName || 'New Tailored Resume').trim(),
      targetRole: (targetRole || parsedData.targetRole || 'Software Engineer').trim(),
      contactInformation: {
        fullName: initialData?.contactInformation?.fullName || parsedData.fullName || req.user.name || '',
        email: initialData?.contactInformation?.email || parsedData.email || req.user.email || '',
        phone: initialData?.contactInformation?.phone || parsedData.phone || '',
        location: initialData?.contactInformation?.location || parsedData.location || '',
        linkedin: initialData?.contactInformation?.linkedin || parsedData.linkedin || '',
        github: initialData?.contactInformation?.github || parsedData.github || '',
        website: initialData?.contactInformation?.website || '',
      },
      professionalSummary:
        initialData?.professionalSummary ||
        parsedData.professionalSummary ||
        'Results-driven software engineer with proven experience designing and delivering scalable web platforms and services.',
      skills:
        initialData?.skills ||
        parsedData.skills ||
        ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Git'],
      experience:
        initialData?.experience ||
        parsedData.experience ||
        [
          {
            company: 'Tech Solutions Inc.',
            role: 'Software Developer',
            location: 'San Francisco, CA',
            startDate: '2023',
            endDate: 'Present',
            current: true,
            description: [
              'Architected high-throughput REST APIs and microservices handling 50k+ daily requests.',
              'Spearheaded frontend migration to React, accelerating page load speeds by 38%.',
            ],
          },
        ],
      education:
        initialData?.education ||
        parsedData.education ||
        [
          {
            institution: 'University of Technology',
            degree: 'Bachelor of Science',
            fieldOfStudy: 'Computer Science',
            startDate: '2019',
            endDate: '2023',
          },
        ],
      projects:
        initialData?.projects ||
        parsedData.projects ||
        [
          {
            title: 'Cloud Career Intelligence Platform',
            technologies: ['React', 'Node.js', 'Tailwind CSS', 'AI'],
            link: 'https://github.com',
            description: [
              'Developed an end-to-end full stack career intelligence platform with real-time ATS scoring.',
            ],
          },
        ],
    });

    res.status(201).json({
      success: true,
      message: 'Resume version created successfully',
      version,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing resume version
 * @route   PUT /api/resume-studio/versions/:id
 * @access  Private
 */
export const updateVersion = async (req, res, next) => {
  try {
    const version = await ResumeVersion.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!version) {
      return res.status(404).json({
        success: false,
        message: 'Resume version not found',
      });
    }

    const {
      versionName,
      targetRole,
      contactInformation,
      professionalSummary,
      skills,
      experience,
      education,
      projects,
      certifications,
    } = req.body;

    if (versionName) version.versionName = versionName;
    if (targetRole) version.targetRole = targetRole;
    if (contactInformation) version.contactInformation = contactInformation;
    if (professionalSummary !== undefined) version.professionalSummary = professionalSummary;
    if (skills) version.skills = skills;
    if (experience) version.experience = experience;
    if (education) version.education = education;
    if (projects) version.projects = projects;
    if (certifications) version.certifications = certifications;

    await version.save();

    res.status(200).json({
      success: true,
      message: 'Resume version updated successfully',
      version,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a resume version
 * @route   DELETE /api/resume-studio/versions/:id
 * @access  Private
 */
export const deleteVersion = async (req, res, next) => {
  try {
    const version = await ResumeVersion.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!version) {
      return res.status(404).json({
        success: false,
        message: 'Resume version not found',
      });
    }

    await version.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Resume version deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Trigger AI improvement tool for summary, bullet, or skills
 * @route   POST /api/resume-studio/ai/improve
 * @access  Private
 */
export const aiImproveAction = async (req, res, next) => {
  try {
    const { actionType, summary, bulletText, targetRole, existingSkills } = req.body;

    if (actionType === 'summary') {
      const result = await resumeStudioService.improveSummary(summary, targetRole);
      return res.status(200).json({ success: true, result });
    }

    if (actionType === 'bullet') {
      const result = await resumeStudioService.improveBulletPoint(bulletText, targetRole);
      return res.status(200).json({ success: true, result });
    }

    if (actionType === 'skills') {
      const result = await resumeStudioService.suggestSkills(targetRole, existingSkills);
      return res.status(200).json({ success: true, result });
    }

    return res.status(400).json({
      success: false,
      message: 'Invalid actionType. Supported types: summary, bullet, skills',
    });
  } catch (error) {
    next(error);
  }
};
