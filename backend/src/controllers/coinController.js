const User = require('../models/User');
const Profile = require('../models/Profile');
const CoinTransaction = require('../models/CoinTransaction');
const {
  BOOST_COST_COINS,
  REFERRAL_REWARD_COINS,
  DEFAULT_SIGNUP_COINS,
  buildReferralLink,
  ensureUserEconomyInitialized,
} = require('../utils/coins');

/**
 * Get current authenticated user's coin wallet, referral code, link, and transaction history
 * GET /api/v1/coins/wallet
 */
const getWallet = async (req, res, next) => {
  try {
    const syncedUser = await ensureUserEconomyInitialized(req.user);
    const transactions = await CoinTransaction.find({ userId: syncedUser._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        coins: syncedUser.coins ?? DEFAULT_SIGNUP_COINS,
        referralCode: syncedUser.referralCode || '',
        referralLink: buildReferralLink(syncedUser.referralCode || ''),
        referralCount: syncedUser.referralCount || 0,
        totalCoinsEarned: syncedUser.totalCoinsEarned ?? DEFAULT_SIGNUP_COINS,
        totalCoinsSpent: syncedUser.totalCoinsSpent || 0,
        boostCost: BOOST_COST_COINS,
        referralReward: REFERRAL_REWARD_COINS,
        defaultSignupCoins: DEFAULT_SIGNUP_COINS,
        transactions,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Validate a referral code for signup preview
 * GET /api/v1/coins/referral/:code  or  POST /api/v1/coins/referral/validate
 */
const validateReferralCode = async (req, res, next) => {
  try {
    const rawCode = req.params.code || req.body?.referralCode || req.body?.code || '';
    const code = String(rawCode).trim().toUpperCase();

    if (!code || code.length < 4) {
      return res.status(200).json({
        success: true,
        data: {
          valid: false,
          message: 'Enter a valid referral code',
        },
      });
    }

    const referrer = await User.findOne({
      referralCode: code,
      isVerified: true,
      accountStatus: 'active',
    }).select('_id name');

    if (!referrer) {
      return res.status(200).json({
        success: true,
        data: {
          valid: false,
          message: 'Referral code not found',
        },
      });
    }

    const profile = await Profile.findOne({ userId: referrer._id }).select('name username photoUrl');

    return res.status(200).json({
      success: true,
      data: {
        valid: true,
        referralCode: code,
        referrerName: profile?.name || referrer.name || 'MyProfile Creator',
        referrerUsername: profile?.username || '',
        referrerPhotoUrl: profile?.photoUrl || '',
        rewardCoins: REFERRAL_REWARD_COINS,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWallet,
  validateReferralCode,
};
