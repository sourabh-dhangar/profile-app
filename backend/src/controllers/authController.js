const User = require('../models/User');
const Profile = require('../models/Profile');
const Section = require('../models/Section');
const Reel = require('../models/Reel');
const ProfileLookup = require('../models/ProfileLookup');
const CoinTransaction = require('../models/CoinTransaction');
const { createNotificationHelper } = require('./notificationController');
const config = require('../config/env');
const mailer = require('../config/mailer');
const { generateToken } = require('../utils/jwt');
const { hashPhone, normalizePhone } = require('../utils/crypto');
const { generateQRCodeDataURL } = require('../utils/qr');
const {
  DEFAULT_SIGNUP_COINS,
  REFERRAL_REWARD_COINS,
  generateUniqueReferralCode,
  buildReferralLink,
  ensureUserEconomyInitialized,
} = require('../utils/coins');

/**
 * Initialize default 25 coins + unique referral code on verified signup
 * and credit +25 referral bonus to the referrer if a valid referralCode was provided.
 */
const applyRegistrationEconomyAndReferral = async (user, referralCodeInput) => {
  if (!user || !user._id) return user;

  if (typeof user.coins !== 'number') {
    user.coins = DEFAULT_SIGNUP_COINS;
  }
  if (typeof user.totalCoinsEarned !== 'number') {
    user.totalCoinsEarned = DEFAULT_SIGNUP_COINS;
  }
  if (typeof user.totalCoinsSpent !== 'number') {
    user.totalCoinsSpent = 0;
  }
  if (!user.referralCode) {
    user.referralCode = await generateUniqueReferralCode(user.name || user.email);
  }
  await user.save();

  const hasSignupTx = await CoinTransaction.exists({
    userId: user._id,
    type: 'signup_bonus',
  });
  if (!hasSignupTx) {
    await CoinTransaction.create({
      userId: user._id,
      type: 'signup_bonus',
      amount: DEFAULT_SIGNUP_COINS,
      balanceAfter: user.coins,
      description: 'Welcome bonus: +25 default coins on joining MyProfile',
    });
  }

  const cleanRef = typeof referralCodeInput === 'string' ? referralCodeInput.trim().toUpperCase() : '';
  if (cleanRef && !user.referredBy) {
    const referrer = await User.findOne({
      referralCode: cleanRef,
      isVerified: true,
      accountStatus: 'active',
    });

    if (referrer && referrer._id.toString() !== user._id.toString()) {
      await ensureUserEconomyInitialized(referrer);
      user.referredBy = referrer._id;
      await user.save();

      const updatedReferrer = await User.findByIdAndUpdate(
        referrer._id,
        {
          $inc: {
            coins: REFERRAL_REWARD_COINS,
            referralCount: 1,
            totalCoinsEarned: REFERRAL_REWARD_COINS,
          },
        },
        { new: true }
      );

      if (updatedReferrer) {
        await CoinTransaction.create({
          userId: referrer._id,
          type: 'referral_reward',
          amount: REFERRAL_REWARD_COINS,
          balanceAfter: updatedReferrer.coins,
          relatedUserId: user._id,
          description: `Referral reward: +25 coins (${user.name || user.email} joined with your code)`,
        });

        try {
          const newUserProfile = await Profile.findOne({ userId: user._id }).select('_id username name');
          await createNotificationHelper({
            recipientUserId: referrer._id,
            actorProfileId: newUserProfile?._id || null,
            type: 'referral',
            title: 'Referral Bonus: +25 Coins! 🪙',
            message: `${user.name || 'A friend'} joined using your referral link! You earned +25 coins to boost any post.`,
            entityId: user._id,
            entityType: 'User',
          });
        } catch (notifErr) {
          console.log('Referral notification notice:', notifErr.message);
        }
      }
    }
  }

  return user;
};

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim().toLowerCase());
};

/**
 * Helper to construct standard authentication response with linked profile, sections, and reels
 */
const buildAuthResponseData = async (user, fallbackProfileData = {}) => {
  user = await ensureUserEconomyInitialized(user);
  let profile = await Profile.findOne({ userId: user._id });

  if (!profile) {
    const resolvedName = fallbackProfileData.name?.trim() || user.name || 'New Creator';
    const resolvedBio = fallbackProfileData.bio?.trim() || 'Digital Creator building interactive experiences and modern solutions.';
    const validProfileTypes = [
      'Personal', 'Creator', 'Student', 'Sportsperson', 'Teacher',
      'Professional', 'Freelancer', 'ServiceProvider', 'SmallBusiness',
      'Engineer', 'Designer', 'StoreOwner', 'Businessman'
    ];

    let resolvedProfileType = 'Creator';
    if (fallbackProfileData.profileType && validProfileTypes.includes(fallbackProfileData.profileType)) {
      resolvedProfileType = fallbackProfileData.profileType;
    }

    const resolvedCategory = fallbackProfileData.category?.trim() || 'Content Creator & Artist';
    const sanitizedName = resolvedName.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 14);
    const defaultSlug = `${sanitizedName || 'user'}_${Math.random().toString(36).substring(2, 6)}`;
    const profileWebUrl = config.frontendUrl ? `${config.frontendUrl}/p/${defaultSlug}` : `http://localhost:8081/p/${defaultSlug}`;
    
    let qrCodeUrl = '';
    try {
      qrCodeUrl = await generateQRCodeDataURL(profileWebUrl);
    } catch (e) {
      console.log('QR generation notice in authController:', e.message);
    }

    profile = new Profile({
      userId: user._id,
      name: resolvedName,
      username: defaultSlug,
      profileType: resolvedProfileType,
      category: resolvedCategory,
      customCategory: fallbackProfileData.customCategory?.trim() || '',
      status: 'published',
      bio: resolvedBio,
      city: fallbackProfileData.city?.trim() || 'India',
      theme: 'default',
      completionPercentage: 85,
      qrCodeUrl,
      contactDetails: {
        email: user.email,
        phone: user.mobile || fallbackProfileData.mobile || '',
        showEmail: true,
        showPhone: Boolean(user.mobile || fallbackProfileData.mobile),
      },
      socialLinks: [
        { platform: 'website', url: 'https://example.com' },
        { platform: 'github', url: 'https://github.com' },
        { platform: 'linkedin', url: 'https://linkedin.com' },
      ],
    });
    profile.calculateCompletion();
    await profile.save();

    // Starter modular sections
    try {
      await Section.create([
        {
          profileId: profile._id,
          type: 'about',
          title: 'About Me',
          content: { text: resolvedBio },
          order: 0,
          visibility: 'public',
        },
        {
          profileId: profile._id,
          type: 'skills',
          title: 'Core Skills & Competencies',
          content: { items: ['Product Strategy', 'React & Mobile', 'Cloud Engineering', 'Problem Solving', 'UI/UX Design'] },
          order: 1,
          visibility: 'public',
        },
        {
          profileId: profile._id,
          type: 'experience',
          title: 'Experience & Roles',
          content: {
            items: [
              { role: 'Specialist & Creator', company: 'Digital Innovations', period: '2023 - Present', description: 'Architecting modern web solutions and creator experiences.' },
            ],
          },
          order: 2,
          visibility: 'public',
        },
        {
          profileId: profile._id,
          type: 'portfolio',
          title: 'Featured Projects',
          content: {
            items: [
              { title: 'MyProfile App', description: 'Modern digital identity platform with mobile reels & passwordless OTP.', link: 'https://example.com' },
            ],
          },
          order: 3,
          visibility: 'public',
        },
      ]);
    } catch (secErr) {
      console.log('Starter sections notice:', secErr.message);
    }
  } else {
    // If profile already exists, update with latest details
    let profileModified = false;
    if (fallbackProfileData.name && profile.name !== fallbackProfileData.name.trim()) {
      profile.name = fallbackProfileData.name.trim();
      profileModified = true;
    }
    if (fallbackProfileData.bio && profile.bio !== fallbackProfileData.bio.trim()) {
      profile.bio = fallbackProfileData.bio.trim();
      profileModified = true;
    }
    if (fallbackProfileData.city && profile.city !== fallbackProfileData.city.trim()) {
      profile.city = fallbackProfileData.city.trim();
      profileModified = true;
    }
    const targetPhone = user.mobile || fallbackProfileData.mobile;
    if (targetPhone && !profile.contactDetails?.phone) {
      profile.contactDetails = {
        ...(profile.contactDetails?.toObject?.() || profile.contactDetails || {}),
        phone: targetPhone,
        showPhone:
          typeof profile.contactDetails?.showPhone === 'boolean'
            ? profile.contactDetails.showPhone
            : true,
      };
      profileModified = true;
    }
    if (profileModified) {
      profile.calculateCompletion();
      await profile.save();
    }
  }

  const sections = await Section.find({ profileId: profile._id }).sort({ order: 1 });
  const reels = await Reel.find({ profileId: profile._id, status: 'active' }).sort({ createdAt: -1 });

  const token = generateToken({
    userId: user._id,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name || profile.name,
      role: user.role,
      isVerified: user.isVerified,
      accountStatus: user.accountStatus,
      mobile: user.mobile,
      coins: user.coins ?? DEFAULT_SIGNUP_COINS,
      referralCode: user.referralCode || '',
      referralLink: buildReferralLink(user.referralCode || ''),
      referralCount: user.referralCount || 0,
      totalCoinsEarned: user.totalCoinsEarned ?? DEFAULT_SIGNUP_COINS,
      totalCoinsSpent: user.totalCoinsSpent || 0,
    },
    profile: {
      id: profile._id,
      _id: profile._id,
      name: profile.name,
      username: profile.username,
      photoUrl: profile.photoUrl || '',
      profileType: profile.profileType,
      category: profile.category || 'IT & Software',
      customCategory: profile.customCategory || '',
      subCategory: profile.subCategory || '',
      bio: profile.bio || '',
      city: profile.city || 'India',
      theme: profile.theme || 'default',
      status: profile.status || 'published',
      completionPercentage: profile.completionPercentage || 75,
      qrCodeUrl: profile.qrCodeUrl || '',
      qrCodeDataUrl: profile.qrCodeUrl || '',
      socialLinks: profile.socialLinks || [],
      contactDetails: profile.contactDetails || {},
      businessDetails: profile.businessDetails || {},
      verifiedBadge: profile.verifiedBadge || 'verified_pro',
      isVerifiedBadge: Boolean(profile.isVerifiedBadge ?? true),
      followersCount: profile.followersCount || 0,
      followingCount: profile.followingCount || 0,
      testimonials: profile.testimonials || [],
    },
    sections,
    reels,
  };
};

/**
 * 1. Request Registration OTP
 * POST /api/v1/auth/register/request-otp
 * Body: { email, name }
 */
const registerRequestOtp = async (req, res, next) => {
  try {
    const { email, name } = req.body;
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'A valid email address is required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    let user = await User.findOne({ email: normalizedEmail });

    if (user && user.isVerified) {
      return res.status(409).json({
        success: false,
        code: 'USER_ALREADY_EXISTS',
        message: 'An account is already registered with this email. Please sign in.',
      });
    }

    if (user && user.accountStatus && user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.accountStatus}. Please contact support.`,
      });
    }

    if (!user) {
      user = new User({
        email: normalizedEmail,
        name: name?.trim() || '',
        role: normalizedEmail === 'admin@myprofile.com' ? 'admin' : 'user',
        isVerified: false,
      });
    } else if (name) {
      user.name = name.trim();
    }

    // Generate 6-digit OTP code & 10 min expiration
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    user.otp = {
      code,
      expiresAt,
      attempts: 0,
      purpose: 'registration',
    };
    await user.save();

    // Send styled HTML email via Nodemailer
    await mailer.sendRegistrationOtp(normalizedEmail, code);

    return res.status(200).json({
      success: true,
      message: 'Verification code sent to your email address. Please check your inbox.',
      data: {
        email: normalizedEmail,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 1.5. Validate Registration OTP (Pre-verification check for multi-step onboarding)
 * POST /api/v1/auth/register/validate-otp
 * Body: { email, otp }
 */
const registerValidateOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and verification code are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('otp');

    if (!user || !user.otp || !user.otp.code || user.otp.purpose !== 'registration') {
      return res.status(400).json({
        success: false,
        message: 'No pending registration request found for this email. Please request a new OTP.',
      });
    }

    if (new Date() > new Date(user.otp.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new verification code.',
      });
    }

    if (user.otp.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many failed verification attempts. Please request a new OTP.',
      });
    }

    const isDev = config.otpMode === 'dev';
    const isMatch = user.otp.code === otp.trim() || (isDev && otp.trim() === '123456');

    if (!isMatch) {
      user.otp.attempts += 1;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code. Please check and try again.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Email verification code verified successfully!',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Verify Registration OTP & Set Password, Compulsory Mobile & Profile Details
 * POST /api/v1/auth/register/verify
 * Body: { email, otp, password, mobile, countryCode, name, bio, city, profileType, category, customCategory }
 */
const registerVerify = async (req, res, next) => {
  try {
    const {
      email,
      otp,
      password,
      mobile,
      countryCode,
      name,
      bio,
      city,
      profileType,
      category,
      customCategory,
      referralCode,
    } = req.body;

    if (!email || !otp || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email, OTP, and password are required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    if (!mobile || typeof mobile !== 'string' || !mobile.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number is compulsory. Please enter your 10-digit mobile number.',
      });
    }

    const trimmedMobile = mobile.trim();
    const digitsOnly = trimmedMobile.replace(/\D/g, '');
    const isExact10 = /^\d{10}$/.test(digitsOnly);
    const hasCountryPrefixWith10 = /^\+\d{1,3}/.test(trimmedMobile) && digitsOnly.length >= 11 && digitsOnly.length <= 13;
    if (!isExact10 && !hasCountryPrefixWith10) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit mobile number.',
      });
    }

    const last10 = digitsOnly.slice(-10);
    const resolvedCountryCode = (countryCode && countryCode.trim())
      ? (countryCode.startsWith('+') ? countryCode.trim() : `+${countryCode.trim()}`)
      : '+91';
    const formattedMobile = `${resolvedCountryCode}${last10}`;

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !user.otp || !user.otp.code || user.otp.purpose !== 'registration') {
      return res.status(400).json({
        success: false,
        message: 'No pending registration request found for this email. Please request a new OTP.',
      });
    }

    if (user.accountStatus && user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.accountStatus}. Please contact support.`,
      });
    }

    if (new Date() > new Date(user.otp.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new verification code.',
      });
    }

    if (user.otp.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many failed verification attempts. Please request a new OTP.',
      });
    }

    const isDev = config.otpMode === 'dev';
    const isMatch = user.otp.code === otp || (isDev && otp === '123456');

    if (!isMatch) {
      user.otp.attempts += 1;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code',
      });
    }

    // Set password, mobile, countryCode, and verify (multiple accounts may share the same mobile number)
    user.password = password;
    user.mobile = formattedMobile;
    user.countryCode = resolvedCountryCode;
    user.isVerified = true;
    user.otp = undefined;
    if (name) user.name = name.trim();
    if (normalizedEmail === 'admin@myprofile.com') user.role = 'admin';
    await user.save();
    await applyRegistrationEconomyAndReferral(user, referralCode);

    const authData = await buildAuthResponseData(user, {
      name: name || user.name,
      bio: bio?.trim() || '',
      city: city?.trim() || 'India',
      mobile: formattedMobile,
      profileType,
      category,
      customCategory,
    });

    return res.status(200).json({
      success: true,
      message: 'Account created and profile published successfully!',
      data: authData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 3. Direct Sign-In with Email and Password
 * POST /api/v1/auth/login
 * Body: { email, password }
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (user.accountStatus && user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.accountStatus}. Please contact support.`,
      });
    }

    if (!user.isVerified) {
      return res.status(401).json({
        success: false,
        message: 'Account is not verified. Please complete email verification.',
      });
    }

    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: 'Password is not set for this account. Please use "Forgot Password" to set a secure password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const authData = await buildAuthResponseData(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: authData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 3.5. Login with OTP - Request 6-digit OTP to email
 * POST /api/v1/auth/login/request-otp
 * Body: { email }
 */
const loginRequestOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'A valid email address is required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !user.isVerified) {
      return res.status(404).json({
        success: false,
        message: 'No verified account found with this email. Please register first.',
      });
    }

    if (user.accountStatus && user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.accountStatus}. Please contact support.`,
      });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    user.otp = {
      code,
      expiresAt,
      attempts: 0,
      purpose: 'login',
    };
    await user.save();

    await mailer.sendLoginOtp(normalizedEmail, code);

    return res.status(200).json({
      success: true,
      message: 'Login OTP sent to your email address. Please check your inbox.',
      data: {
        email: normalizedEmail,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 3.6. Login with OTP - Verify OTP and Sign In
 * POST /api/v1/auth/login/verify-otp
 * Body: { email, otp }
 */
const loginVerifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !isValidEmail(email) || !otp || !String(otp).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email and 6-digit OTP are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !user.isVerified) {
      return res.status(404).json({
        success: false,
        message: 'No verified account found with this email.',
      });
    }

    if (user.accountStatus && user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.accountStatus}. Please contact support.`,
      });
    }

    if (!user.otp || !user.otp.code || user.otp.purpose !== 'login') {
      return res.status(400).json({
        success: false,
        message: 'No pending login OTP found. Please request a new code.',
      });
    }

    if (new Date() > new Date(user.otp.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: 'Login OTP has expired. Please request a new one.',
      });
    }

    if (user.otp.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many failed verification attempts. Please request a new login code.',
      });
    }

    const isDev = config.otpMode === 'dev';
    const trimmedOtp = String(otp).trim();
    const isMatch = user.otp.code === trimmedOtp || (isDev && trimmedOtp === '123456');

    if (!isMatch) {
      user.otp.attempts += 1;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP code. Please check and try again.',
      });
    }

    user.otp = undefined;
    await user.save();

    const authData = await buildAuthResponseData(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: authData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 4. Forgot Password - Send Reset OTP
 * POST /api/v1/auth/forgot-password
 * Body: { email }
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'A valid email address is required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        success: false,
        code: 'USER_NOT_FOUND',
        message: 'No account registered with this email address.',
      });
    }

    if (user.accountStatus && user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.accountStatus}. Please contact support.`,
      });
    }

    if (!user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'This email address is not yet verified. Please complete registration first.',
      });
    }

    // Generate 6-digit OTP code & 10 min expiration
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    user.otp = {
      code,
      expiresAt,
      attempts: 0,
      purpose: 'forgot_password',
    };
    await user.save();

    // Send styled HTML reset email via Nodemailer
    await mailer.sendPasswordResetOtp(normalizedEmail, code);

    return res.status(200).json({
      success: true,
      message: 'Password reset code sent to your email address. Please check your inbox.',
      data: {
        email: normalizedEmail,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 4.5 Validate Forgot Password Recovery Code (OTP)
 * POST /api/v1/auth/forgot-password/validate-otp
 * Body: { email, otp }
 */
const validateResetOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and recovery code are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !user.otp || !user.otp.code || user.otp.purpose !== 'forgot_password') {
      return res.status(400).json({
        success: false,
        message: 'No pending password recovery request found for this email. Please request a new code.',
      });
    }

    if (new Date() > new Date(user.otp.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: 'Recovery code has expired. Please request a new one.',
      });
    }

    if (user.otp.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many failed verification attempts. Please request a new recovery code.',
      });
    }

    const isDev = config.otpMode === 'dev';
    const isMatch = user.otp.code === otp.trim() || (isDev && otp.trim() === '123456');

    if (!isMatch) {
      user.otp.attempts += 1;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Invalid recovery code. Please check and try again.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Recovery code verified successfully! You can now set your new password.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 5. Reset Password with OTP
 * POST /api/v1/auth/reset-password
 * Body: { email, otp, newPassword }
 */
const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, OTP code, and new password are required',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !user.otp || !user.otp.code || user.otp.purpose !== 'forgot_password') {
      return res.status(400).json({
        success: false,
        message: 'No pending password reset request found for this email. Please request a new code.',
      });
    }

    if (user.accountStatus && user.accountStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is ${user.accountStatus}. Please contact support.`,
      });
    }

    if (new Date() > new Date(user.otp.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: 'Password reset code has expired. Please request a new one.',
      });
    }

    if (user.otp.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Too many failed reset attempts. Please request a new OTP.',
      });
    }

    const isDev = config.otpMode === 'dev';
    const isMatch = user.otp.code === otp || (isDev && otp === '123456');

    if (!isMatch) {
      user.otp.attempts += 1;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Invalid password reset code',
      });
    }

    // Set new password (will be hashed by pre-save hook)
    user.password = newPassword;
    const wasVerified = Boolean(user.isVerified);
    user.isVerified = true;
    user.otp = undefined;
    await user.save();
    if (!wasVerified) {
      await applyRegistrationEconomyAndReferral(user, req.body.referralCode);
    }

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully. You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 6. Get Current Authenticated User & Profile
 * GET /api/v1/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    const syncedUser = await ensureUserEconomyInitialized(req.user);
    const profile = await Profile.findOne({ userId: syncedUser._id });
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: syncedUser._id,
          email: syncedUser.email,
          name: syncedUser.name || profile?.name,
          role: syncedUser.role,
          isVerified: syncedUser.isVerified,
          accountStatus: syncedUser.accountStatus,
          mobile: syncedUser.mobile,
          coins: syncedUser.coins ?? DEFAULT_SIGNUP_COINS,
          referralCode: syncedUser.referralCode || '',
          referralLink: buildReferralLink(syncedUser.referralCode || ''),
          referralCount: syncedUser.referralCount || 0,
          totalCoinsEarned: syncedUser.totalCoinsEarned ?? DEFAULT_SIGNUP_COINS,
          totalCoinsSpent: syncedUser.totalCoinsSpent || 0,
        },
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Legacy Mobile / Direct OTP Fallbacks
 */
const requestOtp = async (req, res, next) => {
  if (req.body.email) {
    return registerRequestOtp(req, res, next);
  }
  try {
    const { mobile, countryCode = '+91' } = req.body;
    if (!mobile) {
      return res.status(400).json({ success: false, message: 'Mobile number or email is required' });
    }
    const normalized = normalizePhone(mobile, countryCode);
    let user = await User.findOne({ mobile: normalized });
    if (user && user.accountStatus && user.accountStatus !== 'active') {
      return res.status(403).json({ success: false, message: `Your account is ${user.accountStatus}. Please contact support.` });
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    if (!user) {
      user = new User({ email: `user_${Date.now()}@myprofile.com`, mobile: normalized, countryCode, role: 'user' });
    }
    user.otp = { code, expiresAt, attempts: 0, purpose: 'verification' };
    await user.save();
    return res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      data: {
        mobile: normalized,
        ...(config.otpMode === 'dev' ? { devOtp: '123456' } : {}),
      },
    });
  } catch (err) {
    next(err);
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    const { email, mobile, otp, countryCode = '+91' } = req.body;
    let user = null;
    if (email) {
      user = await User.findOne({ email: email.trim().toLowerCase() });
    } else if (mobile) {
      user = await User.findOne({ mobile: normalizePhone(mobile, countryCode) });
    } else {
      return res.status(400).json({ success: false, message: 'Email or mobile number is required' });
    }

    if (!user) {
      return res.status(400).json({ success: false, message: 'No pending OTP request found' });
    }

    if (user.accountStatus && user.accountStatus !== 'active') {
      return res.status(403).json({ success: false, message: `Your account is ${user.accountStatus}. Please contact support.` });
    }

    if (!user.otp || !user.otp.code) {
      return res.status(400).json({ success: false, message: 'No pending OTP request found' });
    }

    if (new Date() > new Date(user.otp.expiresAt)) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    const isDev = config.otpMode === 'dev';
    const isMatch = user.otp.code === otp || (isDev && otp === '123456');
    if (!isMatch) {
      user.otp.attempts += 1;
      await user.save();
      return res.status(400).json({ success: false, message: 'Invalid OTP code' });
    }

    const wasVerified = Boolean(user.isVerified);
    user.isVerified = true;
    user.otp = undefined;
    await user.save();
    if (!wasVerified) {
      await applyRegistrationEconomyAndReferral(user, req.body.referralCode);
    }

    const authData = await buildAuthResponseData(user);
    return res.status(200).json({ success: true, message: 'Authentication successful', data: authData });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerRequestOtp,
  registerValidateOtp,
  registerVerify,
  login,
  loginRequestOtp,
  loginVerifyOtp,
  forgotPassword,
  validateResetOtp,
  resetPassword,
  getMe,
  requestOtp,
  verifyOtp,
};
