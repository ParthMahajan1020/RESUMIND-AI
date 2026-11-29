import User from '../models/User.js';
import { generateToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Check duplicate account
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    // Create user (password automatically hashed by Mongoose pre-save hook)
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password
    });

    // Generate JWT and set HTTP-only cookie
    const token = generateToken(user._id);
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Find user by normalized email and explicitly select password (since select: false)
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Compare password using User model method
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT and set HTTP-only cookie
    const token = generateToken(user._id);
    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log out current user & clear cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = async (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
};

/**
 * @desc    Get profile of currently authenticated user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
};

/**
 * @desc    Update user profile and career preferences
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const {
      fullName,
      targetRole,
      targetIndustry,
      preferredLocations,
      employmentType,
      experienceLevel,
      careerGoals,
      weeklyLearningHours,
      notificationPreferences,
      themePreference,
      profileImage,
      headline,
      bio,
      location,
      portfolioWebsite,
      githubUrl,
      linkedinUrl,
      claimedSkills,
      education,
      experience,
      projects,
      certifications
    } = req.body;

    if (fullName) user.fullName = fullName.trim();
    if (targetRole !== undefined) user.targetRole = targetRole.trim();
    if (targetIndustry !== undefined) user.targetIndustry = targetIndustry.trim();
    if (preferredLocations !== undefined) user.preferredLocations = preferredLocations;
    if (employmentType !== undefined) user.employmentType = employmentType;
    if (experienceLevel !== undefined) user.experienceLevel = experienceLevel;
    if (careerGoals !== undefined) user.careerGoals = careerGoals;
    if (weeklyLearningHours !== undefined) user.weeklyLearningHours = Number(weeklyLearningHours);
    if (profileImage !== undefined) user.profileImage = profileImage;
    if (headline !== undefined) user.headline = headline.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (location !== undefined) user.location = location.trim();
    if (portfolioWebsite !== undefined) user.portfolioWebsite = portfolioWebsite.trim();
    if (githubUrl !== undefined) user.githubUrl = githubUrl.trim();
    if (linkedinUrl !== undefined) user.linkedinUrl = linkedinUrl.trim();
    if (claimedSkills !== undefined) user.claimedSkills = claimedSkills;
    if (education !== undefined) user.education = education;
    if (experience !== undefined) user.experience = experience;
    if (projects !== undefined) user.projects = projects;
    if (certifications !== undefined) user.certifications = certifications;
    if (notificationPreferences !== undefined) {
      user.notificationPreferences = {
        ...user.notificationPreferences,
        ...notificationPreferences
      };
    }
    if (themePreference !== undefined) user.themePreference = themePreference;

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile and preferences updated successfully',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};
