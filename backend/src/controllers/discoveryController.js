const ProfileLookup = require('../models/ProfileLookup');
const Profile = require('../models/Profile');
const User = require('../models/User');
const { hashPhone } = require('../utils/crypto');

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Search Profile by Phone Number
 * POST /api/v1/discovery/search-by-phone
 * Rate-limited: max 5 requests per minute
 * Body: { phone, countryCode }
 */
const searchByPhone = async (req, res, next) => {
  try {
    const { phone, countryCode = '+91' } = req.body;
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required',
      });
    }

    const hashed = hashPhone(phone, countryCode);

    // Check if user explicitly opted out of discovery
    const explicitlyHidden = await ProfileLookup.findOne({
      hashedPhone: hashed,
      allowDiscovery: false,
    });
    if (explicitlyHidden) {
      return res.status(404).json({
        success: false,
        message: 'No discoverable profile found for this phone number',
      });
    }

    // Query lookup table with allowDiscovery: true
    let lookup = await ProfileLookup.findOne({
      hashedPhone: hashed,
      allowDiscovery: true,
    });

    let profile = null;
    if (lookup) {
      profile = await Profile.findOne({
        _id: lookup.profileId,
        status: 'published',
      }).populate('userId', 'accountStatus');
    }

    // Dynamic fallback: matches last 10 digits in Profile contact/business OR User.mobile
    if (!profile) {
      const cleanDigits = phone.replace(/[^0-9]/g, '').slice(-10);
      if (cleanDigits.length === 10) {
        const digitRegex = new RegExp(`${escapeRegex(cleanDigits)}$`);
        let candidateProfile = await Profile.findOne({
          $or: [
            { 'contactDetails.phone': { $regex: digitRegex } },
            { 'contactDetails.whatsapp': { $regex: digitRegex } },
            { 'businessDetails.whatsappNumber': { $regex: digitRegex } },
          ],
          status: 'published',
        }).populate('userId', 'accountStatus');

        if (!candidateProfile) {
          const matchedUser = await User.findOne({
            mobile: { $regex: digitRegex },
            accountStatus: 'active',
          }).select('_id').lean();
          if (matchedUser?._id) {
            candidateProfile = await Profile.findOne({
              userId: matchedUser._id,
              status: 'published',
            }).populate('userId', 'accountStatus');
          }
        }

        if (candidateProfile) {
          const candidateLookup = await ProfileLookup.findOne({
            profileId: candidateProfile._id,
          }).lean();
          // Respect explicit opt-out (allowDiscovery === false), otherwise allow discovery
          if (!candidateLookup || candidateLookup.allowDiscovery !== false) {
            profile = candidateProfile;
          }
        }
      }
    }

    if (!profile || (profile.userId && profile.userId.accountStatus && profile.userId.accountStatus !== 'active')) {
      return res.status(404).json({
        success: false,
        message: 'No discoverable profile found for this phone number',
      });
    }

    // Return sanitized public fields only — never leak phone or private data
    res.status(200).json({
      success: true,
      data: {
        name: profile.name,
        username: profile.username,
        photoUrl: profile.photoUrl,
        profileType: profile.profileType,
        bio: profile.bio,
        city: profile.city,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user's phone discovery settings
 * GET /api/v1/discovery/settings
 */
const getDiscoverySettings = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    const hashed = hashPhone(req.user.mobile, req.user.countryCode);
    const lookup = await ProfileLookup.findOne({ hashedPhone: hashed });

    res.status(200).json({
      success: true,
      data: {
        allowDiscovery: lookup ? lookup.allowDiscovery : false,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update phone discovery opt-in / opt-out setting
 * PUT /api/v1/discovery/settings
 * Body: { allowDiscovery: boolean }
 */
const updateDiscoverySettings = async (req, res, next) => {
  try {
    const { allowDiscovery } = req.body;
    if (typeof allowDiscovery !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'allowDiscovery must be a boolean value (true or false)',
      });
    }

    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    const hashed = hashPhone(req.user.mobile, req.user.countryCode);

    // Upsert lookup entry
    const lookup = await ProfileLookup.findOneAndUpdate(
      { hashedPhone: hashed },
      {
        hashedPhone: hashed,
        profileId: profile._id,
        allowDiscovery,
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: allowDiscovery
        ? 'Phone discovery enabled. Others with your number can find your profile.'
        : 'Phone discovery disabled. Your profile cannot be searched by phone number.',
      data: {
        allowDiscovery: lookup.allowDiscovery,
      },
    });
  } catch (error) {
    next(error);
  }
};


/**
 * Browse profiles by category, city, or keyword search (name, username, or phone number)
 * GET /api/v1/discovery/browse?category=...&city=...&search=...
 */
const browseProfiles = async (req, res, next) => {
  try {
    const { category, search, city, limit = 50, page = 1 } = req.query;
    const andConditions = [{ status: 'published' }];

    if (category && category !== 'All') {
      if (/real\s*estate/i.test(category)) {
        andConditions.push({ category: { $regex: /real\s*estate/i } });
      } else if (/job|employment|recruitment/i.test(category)) {
        andConditions.push({ category: { $regex: /job|employment|recruitment/i } });
      } else if (/custom/i.test(category)) {
        const standardCategories = [
          'IT & Software', 'Salon & Beauty', 'Fitness & Health', 'Doctor & Clinic',
          'Restaurant & Food', 'Professional Services', 'Education & Coaching',
          'Retail & Commerce', 'Grocery & Supermarket', 'Fashion & Apparel',
          'Electronics & Mobile', 'Automobile & Garage', 'Content Creator & Artist',
          'Real Estate', 'Jobs & Employment'
        ];
        andConditions.push({
          $or: [
            { category: 'Custom Category' },
            { customCategory: { $exists: true, $ne: '' } },
            { category: { $nin: standardCategories } }
          ],
        });
      } else {
        andConditions.push({ category });
      }
    }

    if (city && city.trim()) {
      andConditions.push({ city: new RegExp(escapeRegex(city.trim()), 'i') });
    }

    if (search && search.trim()) {
      const trimmedSearch = search.trim();
      const withoutAt = trimmedSearch.replace(/^@+/, '');
      const safeRegex = new RegExp(escapeRegex(withoutAt || trimmedSearch), 'i');

      const searchOr = [
        { name: safeRegex },
        { username: safeRegex },
        { subCategory: safeRegex },
        { category: safeRegex },
        { customCategory: safeRegex },
        { profileType: safeRegex },
        { city: safeRegex },
        { bio: safeRegex },
        { 'businessDetails.businessName': safeRegex },
      ];

      // Phone / digit matching (handles +91, spaces, hyphens, or partial/full phone digits)
      const digitsOnly = trimmedSearch.replace(/[^0-9]/g, '');
      if (digitsOnly.length >= 3) {
        const last10 = digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;
        const phonePattern = last10.split('').map(escapeRegex).join('[\\s\\-]*');
        const phoneRegex = new RegExp(phonePattern, 'i');
        searchOr.push(
          { 'contactDetails.phone': phoneRegex },
          { 'contactDetails.whatsapp': phoneRegex },
          { 'businessDetails.whatsappNumber': phoneRegex }
        );

        const matchedUsers = await User.find({
          mobile: phoneRegex,
          accountStatus: 'active',
        }).select('_id').lean();
        if (matchedUsers.length > 0) {
          searchOr.push({ userId: { $in: matchedUsers.map((u) => u._id) } });
        }

        // Also check ProfileLookup if a full 10+ digit phone was entered
        if (digitsOnly.length >= 10) {
          const hashed = hashPhone(digitsOnly, '+91');
          const lookupMatch = await ProfileLookup.findOne({
            hashedPhone: hashed,
            allowDiscovery: { $ne: false },
          }).select('profileId').lean();
          if (lookupMatch?.profileId) {
            searchOr.push({ _id: lookupMatch.profileId });
          }
        }
      }

      andConditions.push({ $or: searchOr });
    }

    const query = andConditions.length === 1 ? andConditions[0] : { $and: andConditions };

    const profiles = await Profile.find(query)
      .select('name username photoUrl profileType category customCategory subCategory city theme verifiedBadge followersCount businessDetails bio contactDetails completionPercentage userId')
      .populate('userId', 'accountStatus')
      .sort({ followersCount: -1, updatedAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const activeProfiles = profiles
      .filter((p) => !p.userId || !p.userId.accountStatus || p.userId.accountStatus === 'active')
      .map((p) => {
        const obj = p.toObject();
        // Sanitize private phone/email unless explicitly set to public
        if (obj.contactDetails) {
          obj.contactDetails = {
            showPhone: Boolean(obj.contactDetails.showPhone),
            showWhatsapp: Boolean(obj.contactDetails.showWhatsapp),
            showEmail: Boolean(obj.contactDetails.showEmail),
            phone: obj.contactDetails.showPhone ? obj.contactDetails.phone || '' : '',
            whatsapp: obj.contactDetails.showWhatsapp ? obj.contactDetails.whatsapp || '' : '',
            email: obj.contactDetails.showEmail ? obj.contactDetails.email || '' : '',
          };
        }
        return obj;
      });

    const total = await Profile.countDocuments(query);
    res.status(200).json({
      success: true,
      data: {
        profiles: activeProfiles,
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchByPhone,
  getDiscoverySettings,
  updateDiscoverySettings,
  browseProfiles,
};
