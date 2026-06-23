import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { sendResetPasswordEmail } from '../utils/emailService.js';

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_ecobin_jwt_key_9988776655', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/signup
 * @access  Public
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email and password' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Automatically make user an admin if email contains 'admin' (for easy developer testing)
    const role = email.toLowerCase().includes('admin') ? 'admin' : 'student';

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role,
      greenCredits: 0,
      totalWaste: 0,
      badges: ['Eco Starter']
    });

    if (user) {
      // Initialize login token for QR login
      user.generateLoginToken();
      await user.save();

      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        greenCredits: user.greenCredits,
        totalWaste: user.totalWaste,
        badges: user.badges,
        loginToken: user.loginToken,
        token: generateToken(user._id),
      });
    } else {
      return res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Signup Error:', error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Auth user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const authUser = async (req, res) => {
  try {
    const { email, password, loginToken } = req.body;

    if (!email && !loginToken) {
      return res.status(400).json({ message: 'Please provide email or login token' });
    }

    let user;
    if (loginToken) {
      // Login via QR Token
      user = await User.findOne({ loginToken });
      if (!user) {
        return res.status(401).json({ message: 'Invalid or expired login pass' });
      }
    } else {
      // Standard login
      user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }
    }

    // Ensure user has a login token for future use
    if (!user.loginToken) {
      user.generateLoginToken();
      await user.save();
    }

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      greenCredits: user.greenCredits,
      totalWaste: user.totalWaste,
      badges: user.badges,
      loginToken: user.loginToken,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get user profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        greenCredits: user.greenCredits,
        totalWaste: user.totalWaste,
        badges: user.badges,
        loginToken: user.loginToken,
      });
    } else {
      return res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Get Profile Error:', error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Forgot Password - Send reset email
 * @route   POST /api/auth/forgotpassword
 * @access  Public
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'There is no user with that email' });
    }

    // Get reset token
    const resetToken = user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    try {
      await sendResetPasswordEmail(user.email, resetToken);
      res.status(200).json({ success: true, message: 'Email sent' });
    } catch (err) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;

      await user.save({ validateBeforeSave: false });

      return res.status(500).json({ message: 'Email could not be sent' });
    }
  } catch (error) {
    console.error('Forgot Password Error:', error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Reset Password
 * @route   PUT /api/auth/resetpassword/:resettoken
 * @access  Public
 */
export const resetPassword = async (req, res) => {
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid token' });
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      token: generateToken(user._id),
      message: 'Password reset successful',
    });
  } catch (error) {
    console.error('Reset Password Error:', error);
    return res.status(500).json({ message: error.message });
  }
};

