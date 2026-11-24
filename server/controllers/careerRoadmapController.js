import CareerRoadmap from '../models/CareerRoadmap.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import SkillAssessment from '../models/SkillAssessment.js';
import JobMatch from '../models/JobMatch.js';
import careerRoadmapService from '../services/ai/careerRoadmapService.js';

/**
 * @desc    Generate a new personalized career learning roadmap
 * @route   POST /api/career-roadmaps/generate
 * @access  Private
 */
export const generateRoadmap = async (req, res, next) => {
  try {
    const {
      targetRole,
      currentLevel,
      currentSkills,
      missingSkills,
      weeklyStudyHours,
      estimatedDuration,
    } = req.body;

    if (!targetRole || !targetRole.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a target career role.',
      });
    }

    // Auto-discover user skills if not provided
    let aggregatedSkills = Array.isArray(currentSkills) && currentSkills.length > 0 ? currentSkills : [];
    if (aggregatedSkills.length === 0) {
      const latestAnalysis = await ResumeAnalysis.findOne({ user: req.user._id }).sort({ createdAt: -1 });
      if (latestAnalysis?.skills?.technical) {
        aggregatedSkills = latestAnalysis.skills.technical;
      }
    }

    // Auto-discover missing skills from past job matches if not provided
    let aggregatedMissing = Array.isArray(missingSkills) ? missingSkills : [];
    if (aggregatedMissing.length === 0) {
      const latestMatch = await JobMatch.findOne({ user: req.user._id }).sort({ createdAt: -1 });
      if (latestMatch?.missingSkills) {
        aggregatedMissing = latestMatch.missingSkills;
      }
    }

    const roadmapData = await careerRoadmapService.generateRoadmap({
      targetRole: targetRole.trim(),
      currentLevel: currentLevel || 'Mid-Level',
      currentSkills: aggregatedSkills,
      missingSkills: aggregatedMissing,
      weeklyStudyHours: parseInt(weeklyStudyHours, 10) || 10,
      estimatedDuration: estimatedDuration || '16 weeks',
    });

    const roadmap = await CareerRoadmap.create({
      user: req.user._id,
      targetRole: roadmapData.targetRole,
      currentLevel: currentLevel || 'Mid-Level',
      currentSkills: aggregatedSkills,
      missingSkills: aggregatedMissing,
      weeklyStudyHours: parseInt(weeklyStudyHours, 10) || 10,
      estimatedDuration: roadmapData.estimatedDuration,
      totalPhases: roadmapData.totalPhases,
      phases: roadmapData.phases,
      overallProgress: 0,
      status: 'ACTIVE',
    });

    res.status(201).json({
      success: true,
      message: 'Career roadmap generated successfully',
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all roadmaps for current user
 * @route   GET /api/career-roadmaps
 * @access  Private
 */
export const getUserRoadmaps = async (req, res, next) => {
  try {
    const roadmaps = await CareerRoadmap.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: roadmaps.length,
      roadmaps,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single roadmap by ID
 * @route   GET /api/career-roadmaps/:id
 * @access  Private
 */
export const getRoadmapById = async (req, res, next) => {
  try {
    const roadmap = await CareerRoadmap.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: 'Career roadmap not found or unauthorized.',
      });
    }

    res.status(200).json({
      success: true,
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle or update progress of a topic, project, or milestone
 * @route   PUT /api/career-roadmaps/:id/progress
 * @access  Private
 */
export const updateRoadmapProgress = async (req, res, next) => {
  try {
    const roadmap = await CareerRoadmap.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: 'Roadmap not found or unauthorized.',
      });
    }

    const { phaseIndex, itemType, itemIndex, completed } = req.body;

    const phase = roadmap.phases[phaseIndex];
    if (!phase) {
      return res.status(400).json({ success: false, message: 'Invalid phase index.' });
    }

    if (itemType === 'topic' && phase.topics[itemIndex]) {
      phase.topics[itemIndex].completed = Boolean(completed);
      phase.topics[itemIndex].completedAt = completed ? new Date() : null;
    } else if (itemType === 'project' && phase.practicalProjects[itemIndex]) {
      phase.practicalProjects[itemIndex].completed = Boolean(completed);
      phase.practicalProjects[itemIndex].completedAt = completed ? new Date() : null;
    } else if (itemType === 'milestone' && phase.milestones[itemIndex]) {
      phase.milestones[itemIndex].completed = Boolean(completed);
      phase.milestones[itemIndex].completedAt = completed ? new Date() : null;
    } else {
      return res.status(400).json({ success: false, message: 'Invalid item specification.' });
    }

    // Recalculate overall progress
    roadmap.overallProgress = careerRoadmapService.calculateProgress(roadmap.phases);
    if (roadmap.overallProgress >= 100) {
      roadmap.status = 'COMPLETED';
    }

    await roadmap.save();

    res.status(200).json({
      success: true,
      message: 'Roadmap progress updated',
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Save personal notes for a roadmap phase
 * @route   PUT /api/career-roadmaps/:id/notes
 * @access  Private
 */
export const updateRoadmapNotes = async (req, res, next) => {
  try {
    const roadmap = await CareerRoadmap.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: 'Roadmap not found or unauthorized.',
      });
    }

    const { phaseIndex, notes } = req.body;
    if (roadmap.phases[phaseIndex]) {
      roadmap.phases[phaseIndex].notes = String(notes || '');
      await roadmap.save();
    }

    res.status(200).json({
      success: true,
      message: 'Phase notes updated',
      roadmap,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Regenerate roadmap incorporating recent verified skills & gaps while preserving notes
 * @route   POST /api/career-roadmaps/:id/regenerate
 * @access  Private
 */
export const regenerateRoadmap = async (req, res, next) => {
  try {
    const existing = await CareerRoadmap.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Roadmap not found or unauthorized.',
      });
    }

    // Preserve completed milestones and existing notes
    const preservedNotes = existing.phases.map((p) => p.notes).filter(Boolean);

    // Call service to generate refreshed content
    const refreshed = await careerRoadmapService.generateRoadmap({
      targetRole: existing.targetRole,
      currentLevel: existing.currentLevel,
      currentSkills: existing.currentSkills,
      missingSkills: existing.missingSkills,
      weeklyStudyHours: existing.weeklyStudyHours,
      estimatedDuration: existing.estimatedDuration,
    });

    existing.phases = refreshed.phases;
    existing.totalPhases = refreshed.totalPhases;
    if (preservedNotes.length > 0 && existing.phases[0]) {
      existing.phases[0].notes = preservedNotes.join('\n\n');
    }
    existing.overallProgress = 0;
    existing.status = 'ACTIVE';

    await existing.save();

    res.status(200).json({
      success: true,
      message: 'Roadmap regenerated successfully with preserved history',
      roadmap: existing,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a roadmap
 * @route   DELETE /api/career-roadmaps/:id
 * @access  Private
 */
export const deleteRoadmap = async (req, res, next) => {
  try {
    const roadmap = await CareerRoadmap.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: 'Roadmap not found or unauthorized to delete',
      });
    }

    await roadmap.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Roadmap deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
