import SavedJob from '../models/SavedJob.js';
import Job from '../models/Job.js';

/**
 * @desc    Save a job
 * @route   POST /api/saved-jobs/:jobId
 * @access  Private
 */
export const saveJob = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { jobId } = req.params;
    const { notes = '' } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.',
      });
    }

    const saved = await SavedJob.findOneAndUpdate(
      { user: userId, job: jobId },
      { $set: { notes, savedAt: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).populate('job');

    res.status(200).json({
      success: true,
      message: 'Job saved successfully.',
      savedJob: saved,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's saved jobs
 * @route   GET /api/saved-jobs
 * @access  Private
 */
export const getSavedJobs = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const savedJobs = await SavedJob.find({ user: userId })
      .sort({ savedAt: -1 })
      .populate('job');

    res.status(200).json({
      success: true,
      count: savedJobs.length,
      savedJobs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove a saved job
 * @route   DELETE /api/saved-jobs/:jobId
 * @access  Private
 */
export const removeSavedJob = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { jobId } = req.params;

    const removed = await SavedJob.findOneAndDelete({
      user: userId,
      job: jobId,
    });

    if (!removed) {
      return res.status(404).json({
        success: false,
        message: 'Saved job not found or already removed.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Job removed from saved list.',
    });
  } catch (error) {
    next(error);
  }
};
