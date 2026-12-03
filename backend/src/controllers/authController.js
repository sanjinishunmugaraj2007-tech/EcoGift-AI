const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { isValidEmail, isValidPhone, isStrongPassword } = require('../utils/validators');
const { cleanString } = require('../utils/sanitize');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  companyName: user.companyName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  accountStatus: user.accountStatus,
  createdAt: user.createdAt,
});

const register = async (req, res, next) => {
  try {
    const name = cleanString(req.body.name, 120);
    const companyName = cleanString(req.body.companyName, 160);
    const email = cleanString(req.body.email, 160).toLowerCase();
    const phone = cleanString(req.body.phone, 30);
    const { password, confirmPassword } = req.body;

    if (!name || !companyName || !email || !phone || !password || !confirmPassword) {
      return next(new AppError('All registration fields are required.', 400));
    }
    if (!isValidEmail(email)) {
      return next(new AppError('Please provide a valid email address.', 400));
    }
    if (!isValidPhone(phone)) {
      return next(new AppError('Please provide a valid phone number.', 400));
    }
    if (!isStrongPassword(password)) {
      return next(new AppError('Password must be at least 8 characters long.', 400));
    }
    if (password !== confirmPassword) {
      return next(new AppError('Passwords do not match.', 400));
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Explicitly enforce 'user' role; admin accounts cannot be created via public registration
    const user = await User.create({
      name,
      companyName,
      email,
      phone,
      passwordHash,
      role: 'user',
      accountStatus: 'active',
    });

    const token = signToken(user);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const email = cleanString(req.body.email, 160).toLowerCase();
    const { password } = req.body;

    if (!email || !password) {
      return next(new AppError('Email and password are required.', 400));
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return next(new AppError('Invalid email or password.', 401));
    }

    if (user.role !== 'user') {
      return next(
        new AppError('Please use the administrator portal to sign in to an admin account.', 403)
      );
    }

    if (user.accountStatus === 'disabled') {
      return next(
        new AppError('Your account has been disabled. Please contact customer support.', 403)
      );
    }

    const token = signToken(user);
    res.json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const loginAdmin = async (req, res, next) => {
  try {
    const email = cleanString(req.body.email, 160).toLowerCase();
    const { password } = req.body;

    if (!email || !password) {
      return next(new AppError('Email and password are required.', 400));
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return next(new AppError('Invalid administrator credentials.', 401));
    }

    if (user.role !== 'admin') {
      return next(new AppError('Access denied. Administrator privileges required.', 403));
    }

    if (user.accountStatus === 'disabled') {
      return next(new AppError('This administrator account is disabled.', 403));
    }

    const token = signToken(user);
    res.json({
      success: true,
      message: 'Administrator signed in successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
};

module.exports = {
  register,
  loginUser,
  loginAdmin,
  getMe,
};
