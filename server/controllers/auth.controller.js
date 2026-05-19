const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { sendEmail, emailVerificationTemplate, passwordResetTemplate } = require('../services/email.service');

const generateTokens = (userId, role) => {
  const accessToken = jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
  return { accessToken, refreshToken };
};

const isSmtpConfigured = () => {
  return process.env.SMTP_PASS && process.env.SMTP_PASS !== 'your_app_password';
};

// POST /auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role, tinNumber, agencyName } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const verifyToken = crypto.randomBytes(32).toString('hex');

    // In development without SMTP, auto-verify so users can log in immediately
    const autoVerify = process.env.NODE_ENV !== 'production' || !isSmtpConfigured();

    const user = new User({
      name,
      email,
      phone,
      passwordHash: password,
      role: role === 'agent' ? 'agent' : 'seeker',
      tinNumber: role === 'agent' ? (tinNumber || '') : '',
      agencyName: role === 'agent' ? (agencyName || '') : '',
      emailVerifyToken: autoVerify ? undefined : verifyToken,
      emailVerified: autoVerify,
    });
    await user.save();

    if (!autoVerify && isSmtpConfigured()) {
      const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;
      sendEmail({
        to: email,
        subject: 'Verify your email — Ethiopia Real Estate',
        html: emailVerificationTemplate(name, verifyUrl),
      }).catch(err => console.error('Email send error:', err.message));
    }

    const message = autoVerify
      ? 'Registration successful! You can now log in.'
      : 'Registration successful. Please check your email to verify your account.';

    res.status(201).json({ message });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: err.message });
  }
};

// GET /auth/verify-email/:token
exports.verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({ emailVerifyToken: req.params.token });
    if (!user) return res.status(400).json({ message: 'Invalid or expired verification link' });
    user.emailVerified = true;
    user.emailVerifyToken = undefined;
    await user.save();
    res.json({ message: 'Email verified successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account has been deactivated' });
    }

    if (user.isLocked) {
      return res.status(423).json({ message: 'Account locked. Try again in 15 minutes.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        user.loginAttempts = 0;
      }
      await user.save();
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.emailVerified) {
      return res.status(403).json({ message: 'Please verify your email before logging in' });
    }

    user.loginAttempts = 0;
    user.lockUntil = undefined;
    await user.save();

    const { accessToken, refreshToken } = generateTokens(user._id, user.role);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePhoto: user.profilePhoto,
        tinVerified: user.tinVerified,
        featuredPlan: user.featuredPlan,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: err.message });
  }
};

// POST /auth/logout
exports.logout = (req, res) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  });
  res.json({ message: 'Logged out successfully' });
};

// POST /auth/refresh
exports.refresh = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ message: 'No refresh token' });

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user || !user.isActive) return res.status(401).json({ message: 'User not found' });

    const { accessToken, refreshToken } = generateTokens(user._id, user.role);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken });
  } catch (err) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
};

// POST /auth/forgot-password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user) return res.json({ message: 'If that email exists, an OTP has been sent.' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOtp = otp;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    if (isSmtpConfigured()) {
      sendEmail({
        to: email,
        subject: 'Password Reset OTP — Ethiopia Real Estate',
        html: passwordResetTemplate(user.name, otp),
      }).catch(err => console.error('Email send error:', err.message));
    } else {
      // In dev without SMTP, log OTP to console
      console.log(`🔑 DEV OTP for ${email}: ${otp}`);
    }

    res.json({ message: 'If that email exists, an OTP has been sent.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({
      email: email?.toLowerCase(),
      resetPasswordOtp: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) return res.status(400).json({ message: 'Invalid or expired OTP' });

    user.passwordHash = newPassword;
    user.resetPasswordOtp = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
