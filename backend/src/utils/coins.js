const crypto = require('crypto');
const User = require('../models/User');
const CoinTransaction = require('../models/CoinTransaction');
const config = require('../config/env');

const DEFAULT_SIGNUP_COINS = 25;
const REFERRAL_REWARD_COINS = 25;
const BOOST_COST_COINS = 25;
const BOOST_DURATION_HOURS = 24;

/**
 * Generate a collision-resistant uppercase referral code (e.g. MYP7A9K2X)
 */
async function generateUniqueReferralCode(seedName = '') {
  const cleanPrefix = String(seedName || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 3);
  const prefix = cleanPrefix.length >= 2 ? cleanPrefix : 'MYP';

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
    const candidate = `${prefix}${suffix}`;
    const exists = await User.exists({ referralCode: candidate });
    if (!exists) {
      return candidate;
    }
  }
  return `MYP${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

/**
 * Build public shareable web referral link for a referral code
 */
function buildReferralLink(referralCode) {
  const baseUrl = (config.frontendUrl && !config.frontendUrl.includes('localhost'))
    ? config.frontendUrl.replace(/\/+$/, '')
    : 'https://myprofile-official-web.vercel.app';
  const cleanCode = String(referralCode || '').trim();
  return cleanCode
    ? `${baseUrl}/ref/${encodeURIComponent(cleanCode)}`
    : `${baseUrl}/download`;
}

/**
 * Ensure user has stored DB fields for coins and referralCode (handles legacy accounts safely)
 */
async function ensureUserEconomyInitialized(user) {
  if (!user || !user._id) return user;

  // Check raw stored fields in MongoDB so Mongoose schema defaults don't mask missing DB fields
  const rawUser = await User.findById(user._id).lean();
  if (!rawUser) return user;

  const updates = {};
  let needsWelcomeTx = false;

  if (typeof rawUser.coins !== 'number') {
    updates.coins = DEFAULT_SIGNUP_COINS;
    updates.totalCoinsEarned = typeof rawUser.totalCoinsEarned === 'number'
      ? rawUser.totalCoinsEarned
      : DEFAULT_SIGNUP_COINS;
    updates.totalCoinsSpent = typeof rawUser.totalCoinsSpent === 'number'
      ? rawUser.totalCoinsSpent
      : 0;
    needsWelcomeTx = true;
  }

  if (!rawUser.referralCode) {
    updates.referralCode = await generateUniqueReferralCode(rawUser.name || rawUser.email);
  }

  if (Object.keys(updates).length > 0) {
    const updated = await User.findByIdAndUpdate(
      user._id,
      { $set: updates },
      { new: true }
    );
    if (needsWelcomeTx) {
      const existingWelcome = await CoinTransaction.exists({
        userId: user._id,
        type: 'signup_bonus',
      });
      if (!existingWelcome) {
        await CoinTransaction.create({
          userId: user._id,
          type: 'signup_bonus',
          amount: DEFAULT_SIGNUP_COINS,
          balanceAfter: updated?.coins ?? DEFAULT_SIGNUP_COINS,
          description: 'Welcome bonus: +25 default coins on joining MyProfile',
        });
      }
    }
    return updated || user;
  }

  return user;
}

/**
 * Attach normalized boost metadata to serialized reel objects
 */
function attachBoostMeta(obj) {
  if (!obj) return obj;
  const now = Date.now();
  const boostedUntilMs = obj.boostedUntil ? new Date(obj.boostedUntil).getTime() : 0;
  obj.boostCount = obj.boostCount || 0;
  obj.boostCoinsTotal = obj.boostCoinsTotal || 0;
  obj.isBoosted = Boolean(boostedUntilMs > now);
  obj.boostedUntil = obj.boostedUntil || null;
  return obj;
}

module.exports = {
  DEFAULT_SIGNUP_COINS,
  REFERRAL_REWARD_COINS,
  BOOST_COST_COINS,
  BOOST_DURATION_HOURS,
  generateUniqueReferralCode,
  buildReferralLink,
  ensureUserEconomyInitialized,
  attachBoostMeta,
};
