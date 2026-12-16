const User = require('../models/User');
const Profile = require('../models/Profile');
const CoinTransaction = require('../models/CoinTransaction');
const { normalizeMediaUrl } = require('../utils/url');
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
    const rawTransactions = await CoinTransaction.find({ userId: syncedUser._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate({
        path: 'relatedReelId',
        select: 'caption thumbnailUrl videoUrl mediaUrl mediaType boostCount boostedUntil status profileId',
        populate: {
          path: 'profileId',
          select: 'name username photoUrl',
        },
      })
      .lean();

    const nowMs = Date.now();
    const transactions = rawTransactions.map((tx) => {
      const reel = tx.relatedReelId && typeof tx.relatedReelId === 'object' && tx.relatedReelId._id
        ? {
            _id: tx.relatedReelId._id,
            caption: tx.relatedReelId.caption || '',
            thumbnailUrl: normalizeMediaUrl(tx.relatedReelId.thumbnailUrl, 'thumbnail'),
            mediaUrl: normalizeMediaUrl(tx.relatedReelId.mediaUrl || tx.relatedReelId.videoUrl, tx.relatedReelId.mediaType || 'video'),
            mediaType: tx.relatedReelId.mediaType || 'video',
            boostCount: tx.relatedReelId.boostCount || 0,
            boostedUntil: tx.relatedReelId.boostedUntil || null,
            isBoosted: Boolean(tx.relatedReelId.boostedUntil && new Date(tx.relatedReelId.boostedUntil).getTime() > nowMs),
            creatorName: tx.relatedReelId.profileId?.name || '',
            creatorUsername: tx.relatedReelId.profileId?.username || '',
            creatorPhotoUrl: normalizeMediaUrl(tx.relatedReelId.profileId?.photoUrl, 'image'),
          }
        : null;

      return {
        ...tx,
        relatedReel: reel,
        relatedReelId: reel ? reel._id : tx.relatedReelId,
      };
    });

    // Aggregate per-post boost spend history so users can always see WHICH posts they boosted
    const boostedMap = new Map();
    transactions.forEach((tx) => {
      if (tx.type !== 'boost_spend') return;
      const reel = tx.relatedReel;
      const key = reel?._id ? String(reel._id) : String(tx._id);
      const spentAmt = Math.abs(Number(tx.amount || 0));
      if (!boostedMap.has(key)) {
        boostedMap.set(key, {
          reelId: reel?._id || null,
          caption: reel?.caption || tx.description || 'Boosted Post',
          thumbnailUrl: reel?.thumbnailUrl || '',
          mediaType: reel?.mediaType || 'video',
          creatorName: reel?.creatorName || '',
          creatorUsername: reel?.creatorUsername || '',
          coinsSpent: spentAmt,
          timesBoostedByUser: 1,
          totalBoostsOnPost: reel?.boostCount || 1,
          boostedUntil: reel?.boostedUntil || null,
          isBoostActive: Boolean(reel?.isBoosted),
          lastBoostedAt: tx.createdAt,
        });
      } else {
        const prev = boostedMap.get(key);
        prev.coinsSpent += spentAmt;
        prev.timesBoostedByUser += 1;
      }
    });

    const boostedPosts = Array.from(boostedMap.values());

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
        boostedPosts,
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
