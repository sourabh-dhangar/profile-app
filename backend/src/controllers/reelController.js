const mongoose = require('mongoose');
const Reel = require('../models/Reel');
const Profile = require('../models/Profile');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Follow = require('../models/Follow');
const Bookmark = require('../models/Bookmark');
const CoinTransaction = require('../models/CoinTransaction');
const { createNotificationHelper } = require('./notificationController');
const config = require('../config/env');
const { normalizeMediaUrl } = require('../utils/url');
const {
  BOOST_COST_COINS,
  BOOST_DURATION_HOURS,
  ensureUserEconomyInitialized,
  attachBoostMeta,
} = require('../utils/coins');
const {
  cloudinary,
  optimizeCloudinaryVideoUrl,
  getCloudinaryVideoThumbnail,
} = require('../config/cloudinary');

/**
 * Instagram-Style Discovery & Algorithmic Ranking for Reels
 * Factors:
 * 1. Freshness / Discovery Boost (new reels < 24-48h get boosted to the front row for platform-wide exposure)
 * 2. Real Engagement Velocity (Likes, Comments, Shares, Bookmarks, Views)
 * 3. Gravity Time Decay (ensures older posts don't permanently crowd out fresh creator uploads)
 * 4. Pinned Reel Weight
 */
const calculateReelScore = (reel) => {
  const now = Date.now();
  const createdAt = new Date(reel.createdAt || now).getTime();
  const ageHours = Math.max(0, (now - createdAt) / (1000 * 60 * 60));

  // 1. Freshness Boost
  let freshnessBoost = 0;
  if (ageHours < 6) {
    freshnessBoost = 1000; // Ultra-fresh (guaranteed front row for newly posted reels)
  } else if (ageHours < 24) {
    freshnessBoost = 600;  // Fresh today
  } else if (ageHours < 72) {
    freshnessBoost = 250;  // Fresh this week
  }

  // 2. Engagement Points
  const likes = reel.likesCount || 0;
  const comments = reel.commentsCount || 0;
  const shares = reel.sharesCount || 0;
  const bookmarks = reel.bookmarksCount || 0;
  const views = reel.viewsCount || 0;

  const engagementPoints = (likes * 4) + (comments * 6) + (shares * 8) + (bookmarks * 5) + (views * 0.1);

  // 3. Gravity Time Decay (Instagram / HackerNews engagement decay curve)
  const gravity = 1.15;
  const decayedEngagement = (engagementPoints + 20) / Math.pow(ageHours + 2, gravity);

  // 4. High Pin weight
  const pinBoost = reel.isPinned ? 5000 : 0;

  // 5. Paid / Coin Boost weight (25 coins per boost, active for 24h)
  const boostCount = reel.boostCount || 0;
  const isActivelyBoosted = Boolean(reel.boostedUntil && new Date(reel.boostedUntil).getTime() > now);
  const activeBoostPoints = isActivelyBoosted
    ? 12000 + Math.min(boostCount, 20) * 2500
    : Math.min(boostCount * 150, 1000);

  // 6. Platform creator priority
  const creatorUser = (reel.profileId && typeof reel.profileId === 'object') ? (reel.profileId.username || '') : '';
  const isPlatformCreator = creatorUser === 'sourabh' || creatorUser === 'sourabh-dhangar';
  const creatorBoost = isPlatformCreator ? 10000 : 0;

  // Deprioritize automated test generated reels
  const isTest = creatorUser.startsWith('tester_') || creatorUser.startsWith('creator_mv') || creatorUser.startsWith('peer_');
  const testPenalty = isTest ? -3000 : 0;

  return creatorBoost + pinBoost + activeBoostPoints + freshnessBoost + decayedEngagement + testPenalty;
};

const shuffleArray = (items = []) => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Get Public Reels Feed (currently randomized for everyone)
 * Note: Once reel volume grows, switch sorting to interest-based / algorithmicScore ranking.
 * GET /api/v1/reels/feed?page=1&limit=50
 */
const getFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    const skip = (page - 1) * limit;
    const { tag, search } = req.query;

    const query = {
      status: 'active',
      visibility: 'public',
    };

    if (tag && tag.toLowerCase() !== 'all') {
      query.caption = { $regex: tag.replace('#', ''), $options: 'i' };
    }

    if (search && search.trim()) {
      query.caption = { $regex: search.trim(), $options: 'i' };
    }

    // Retrieve active public candidate reels
    const allCandidates = await Reel.find(query)
      .populate({
        path: 'profileId',
        select: 'name username photoUrl profileType city verifiedBadge isVerifiedBadge userId',
        populate: {
          path: 'userId',
          select: 'accountStatus role',
        },
      });

    // Filter out reels whose creator user account is suspended or inactive
    const validCandidates = allCandidates.filter((r) => {
      if (!r.profileId) return false;
      if (!r.profileId.userId) return false;
      const accountStatus = r.profileId.userId.accountStatus;
      if (accountStatus && accountStatus !== 'active') {
        return false;
      }
      return true;
    });

    const total = validCandidates.length;

    // Randomize reels for everyone on each feed load
    // (When reel volume grows, replace shuffle with interest-based ranking using algorithmicScore)
    const formattedReels = validCandidates.map((r) => {
      const obj = r.toObject ? r.toObject() : { ...r };
      obj.streamUrl = `${config.publicUrl}/api/v1/reels/${obj._id}/stream`;
      obj.videoUrl = normalizeMediaUrl(obj.videoUrl, obj.mediaType || 'video');
      obj.mediaUrl = normalizeMediaUrl(obj.mediaUrl || obj.videoUrl, obj.mediaType || 'video');
      obj.thumbnailUrl = normalizeMediaUrl(obj.thumbnailUrl, 'thumbnail');
      attachBoostMeta(obj);
      obj.algorithmicScore = calculateReelScore(obj);
      return obj;
    });

    const randomizedReels = shuffleArray(formattedReels);
    const paginatedReels = randomizedReels.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      data: {
        reels: paginatedReels,
        algorithm: 'random_discovery_v1',
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a Reel
 * POST /api/v1/reels
 * Multipart: video file or videoUrl, caption, durationSeconds, visibility
 */
const createReel = async (req, res, next) => {
  try {
    let profile = await Profile.findOne({ userId: req.user._id });
    if (!profile && req.user.mobile) {
      profile = await Profile.findOne({ 'contactDetails.phone': req.user.mobile });
    }
    if (!profile) {
      // Auto-create profile record for the authenticated user so they are never blocked
      const userMobile = req.user.mobile || '';
      const fallbackName = req.user.name || 'Creator';
      const cleanSlug = fallbackName.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 12);
      profile = new Profile({
        userId: req.user._id,
        name: fallbackName,
        username: `${cleanSlug}_${Math.random().toString(36).substring(2, 6)}`,
        bio: 'Digital Creator on MyProfile',
        profileType: 'Creator',
        status: 'published',
        contactDetails: {
          phone: userMobile,
          showPhone: true,
        },
      });
      await profile.save();
    }

    let mediaType = req.body.mediaType || 'video';
    let videoUrl = req.body.videoUrl || req.body.mediaUrl || '';
    let durationSeconds = req.body.durationSeconds || 15;
    let thumbnailUrl = req.body.thumbnailUrl || '';

    if (req.file) {
      try {
        const isImage = req.file.mimetype && req.file.mimetype.startsWith('image/');
        const cloudUpload = await cloudinary.uploader.upload(req.file.path, {
          resource_type: isImage ? 'image' : 'video',
          folder: 'reels',
        });
        videoUrl = cloudUpload.secure_url;
        if (isImage) {
          mediaType = 'image';
        } else {
          mediaType = 'video';
          videoUrl = optimizeCloudinaryVideoUrl(videoUrl);
          if (!thumbnailUrl) {
            thumbnailUrl = getCloudinaryVideoThumbnail(videoUrl);
          }
          if (cloudUpload.duration) {
            durationSeconds = Math.min(60, Math.round(cloudUpload.duration));
          }
        }
      } catch (cloudErr) {
        console.warn('⚠️ Cloudinary direct upload failed, fallback to local:', cloudErr.message);
        videoUrl = `${config.publicUrl}/uploads/reels/${req.file.filename}`;
        if (req.file.mimetype && req.file.mimetype.startsWith('image/')) {
          mediaType = 'image';
        }
      }
    }

    // Auto-optimize Cloudinary URLs if sent directly from client
    if (videoUrl && videoUrl.includes('cloudinary.com')) {
      if (mediaType === 'video') {
        videoUrl = optimizeCloudinaryVideoUrl(videoUrl);
        if (!thumbnailUrl || thumbnailUrl.includes('unsplash.com') || thumbnailUrl.endsWith('.mp4')) {
          thumbnailUrl = getCloudinaryVideoThumbnail(videoUrl);
        }
      }
    }

    // Auto-detect image URLs if mediaType is not specified
    if (
      mediaType === 'image' ||
      videoUrl.match(/\.(jpeg|jpg|png|webp|gif|svg)($|\?)/i) ||
      (req.body.imageUrl && !req.body.videoUrl)
    ) {
      mediaType = 'image';
      videoUrl = videoUrl || req.body.imageUrl || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1080';
    }

    // Default video clip fallback if user only provided caption
    if (mediaType === 'video' && (!videoUrl || !videoUrl.trim())) {
      videoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4';
    }

    const {
      caption = '',
      visibility = 'public',
      audioTitle,
      audioArtist,
      audioTrack,
    } = req.body;

    videoUrl = normalizeMediaUrl(videoUrl, mediaType);

    // Validate duration limit
    let duration = parseFloat(durationSeconds);
    if (!isNaN(duration) && duration > 60) {
      return res.status(400).json({
        success: false,
        message: 'Reel duration cannot exceed 60 seconds',
      });
    }
    if (isNaN(duration) || duration <= 0) {
      duration = 15;
    }

    // Sanitize thumbnail: ensure it is a valid image, NOT an .mp4 or empty
    let resolvedThumbnail = (thumbnailUrl && typeof thumbnailUrl === 'string') ? thumbnailUrl.trim() : '';
    if (mediaType === 'image') {
      resolvedThumbnail = normalizeMediaUrl(videoUrl, 'image');
    } else if (
      !resolvedThumbnail ||
      resolvedThumbnail.toLowerCase().endsWith('.mp4') ||
      resolvedThumbnail.toLowerCase().endsWith('.mov') ||
      resolvedThumbnail.toLowerCase().endsWith('.webm')
    ) {
      resolvedThumbnail = 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800';
    }

    const resolvedAudioTitle =
      (audioTrack && typeof audioTrack === 'object' && audioTrack.title) ||
      audioTitle;
    const resolvedAudioArtist =
      (audioTrack && typeof audioTrack === 'object' && audioTrack.artist) ||
      audioArtist;

    const reel = new Reel({
      profileId: profile._id,
      mediaType,
      mediaUrl: videoUrl.trim(),
      videoUrl: videoUrl.trim(),
      thumbnailUrl: normalizeMediaUrl(resolvedThumbnail, 'thumbnail'),
      caption: caption.trim() || (mediaType === 'image' ? 'My showcase post 📸' : 'My showcase reel 🚀'),
      durationSeconds: Math.round(duration),
      visibility: visibility || 'public',
      status: 'active',
      audioTrack: {
        title: resolvedAudioTitle && resolvedAudioTitle.trim() ? resolvedAudioTitle.trim() : 'Original Sound',
        artist: resolvedAudioArtist && resolvedAudioArtist.trim() ? resolvedAudioArtist.trim() : profile.name || 'Creator',
      },
    });

    await reel.save();
    await reel.populate({
      path: 'profileId',
      select: 'name username photoUrl profileType city verifiedBadge isVerifiedBadge',
    });

    res.status(201).json({
      success: true,
      message: 'Reel posted successfully',
      data: reel,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Reel by ID
 * GET /api/v1/reels/:id
 */
const getReelById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reel = await Reel.findById(id).populate({
      path: 'profileId',
      select: 'name username photoUrl profileType userId',
      populate: {
        path: 'userId',
        select: 'accountStatus role',
      },
    });

    if (
      !reel ||
      reel.status === 'taken_down' ||
      (reel.profileId?.userId?.accountStatus && reel.profileId.userId.accountStatus !== 'active')
    ) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    const obj = reel.toObject ? reel.toObject() : { ...reel };
    obj.streamUrl = `${config.publicUrl}/api/v1/reels/${obj._id}/stream`;
    obj.videoUrl = normalizeMediaUrl(obj.videoUrl, obj.mediaType || 'video');
    obj.mediaUrl = normalizeMediaUrl(obj.mediaUrl || obj.videoUrl, obj.mediaType || 'video');
    obj.thumbnailUrl = normalizeMediaUrl(obj.thumbnailUrl, 'thumbnail');
    attachBoostMeta(obj);

    res.status(200).json({
      success: true,
      data: obj,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Record Reel View
 * POST /api/v1/reels/:id/view
 */
const recordView = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reel = await Reel.findByIdAndUpdate(
      id,
      { $inc: { viewsCount: 1 } },
      { new: true }
    );

    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    res.status(200).json({
      success: true,
      data: { viewsCount: reel.viewsCount },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Like a Reel
 * POST /api/v1/reels/:id/like
 */
const likeReel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reel = await Reel.findByIdAndUpdate(
      id,
      { $inc: { likesCount: 1 } },
      { new: true }
    );

    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    // Trigger notification if authenticated user liked another creator's reel
    if (req.user) {
      try {
        const targetProfile = await Profile.findById(reel.profileId);
        if (targetProfile && targetProfile.userId && targetProfile.userId.toString() !== req.user._id.toString()) {
          const actorProfile = await Profile.findOne({ userId: req.user._id });
          await createNotificationHelper({
            recipientUserId: targetProfile.userId,
            actorProfileId: actorProfile?._id,
            type: 'like',
            title: 'New Reel Like ❤️',
            message: `@${actorProfile?.username || 'A creator'} liked your video reel`,
            entityId: reel._id,
            entityType: 'Reel',
          });
        }
      } catch (notifErr) {
        console.error('Notification like error:', notifErr.message);
      }
    }

    res.status(200).json({
      success: true,
      data: { likesCount: reel.likesCount },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Track Share & Get Shareable Link
 * POST /api/v1/reels/:id/share
 */
const shareReel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reel = await Reel.findByIdAndUpdate(
      id,
      { $inc: { sharesCount: 1 } },
      { new: true }
    ).populate({
      path: 'profileId',
      select: 'name username photoUrl profileType',
    });

    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    const baseUrl = (config.frontendUrl && !config.frontendUrl.includes('localhost'))
      ? config.frontendUrl.replace(/\/+$/, '')
      : 'https://profilego.in';
    const shareUrl = `${baseUrl}/r/${reel._id}`;
    res.status(200).json({
      success: true,
      message: 'Reel shared successfully',
      data: {
        sharesCount: reel.sharesCount || 1,
        shareUrl,
        reelId: reel._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a Reel
 * DELETE /api/v1/reels/:id
 */
const deleteReel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reel = await Reel.findById(id).populate('profileId');
    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    const profile = await Profile.findOne({ userId: req.user._id });
    const isOwner =
      (profile && reel.profileId && reel.profileId._id.toString() === profile._id.toString()) ||
      (reel.profileId && reel.profileId.userId && reel.profileId.userId.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this reel' });
    }

    await Promise.all([
      Reel.findByIdAndDelete(id),
      Comment.deleteMany({ reelId: id }),
      Bookmark.deleteMany({ reelId: id }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Reel deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Reels from Followed Creators
 * GET /api/v1/reels/feed/following?page=1&limit=10
 */
const getFollowingFeed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 30);
    const skip = (page - 1) * limit;

    // Find all creators this user follows
    const follows = await Follow.find({ followerId: req.user._id }).select('followingProfileId');
    const followingProfileIds = follows.map((f) => f.followingProfileId);

    const query = {
      profileId: { $in: followingProfileIds },
      status: 'active',
      visibility: 'public',
    };

    const reels = await Reel.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'profileId',
        select: 'name username photoUrl profileType city followersCount verifiedBadge isVerifiedBadge userId',
        populate: {
          path: 'userId',
          select: 'accountStatus',
        },
      });

    const activeReels = reels.filter((r) => {
      if (!r.profileId) return false;
      if (r.profileId.userId && r.profileId.userId.accountStatus && r.profileId.userId.accountStatus !== 'active') {
        return false;
      }
      return true;
    });

    const total = await Reel.countDocuments(query);

    const mappedReels = activeReels.map((r) => {
      const obj = r.toObject ? r.toObject() : { ...r };
      obj.streamUrl = `${config.publicUrl}/api/v1/reels/${obj._id}/stream`;
      obj.videoUrl = normalizeMediaUrl(obj.videoUrl, obj.mediaType || 'video');
      obj.mediaUrl = normalizeMediaUrl(obj.mediaUrl || obj.videoUrl, obj.mediaType || 'video');
      obj.thumbnailUrl = normalizeMediaUrl(obj.thumbnailUrl, 'thumbnail');
      attachBoostMeta(obj);
      return obj;
    });

    res.status(200).json({
      success: true,
      data: {
        reels: mappedReels,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add Comment to a Reel
 * POST /api/v1/reels/:id/comments
 * Body: { text }
 */
const addComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    const reel = await Reel.findById(id);
    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    let profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = await Profile.create({
        userId: req.user._id,
        name: req.user.mobile,
        username: `user_${req.user.mobile.slice(-4)}`,
      });
    }

    const comment = await Comment.create({
      reelId: reel._id,
      userId: req.user._id,
      profileId: profile._id,
      text: text.trim(),
    });

    // Increment reel comments count
    reel.commentsCount = (reel.commentsCount || 0) + 1;
    await reel.save();

    const populatedComment = await Comment.findById(comment._id).populate(
      'profileId',
      'name username photoUrl'
    );

    res.status(201).json({
      success: true,
      message: 'Comment posted successfully',
      data: populatedComment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Comments for a Reel
 * GET /api/v1/reels/:id/comments
 */
const getComments = async (req, res, next) => {
  try {
    const { id } = req.params;
    const comments = await Comment.find({ reelId: id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('profileId', 'name username photoUrl');

    res.status(200).json({
      success: true,
      data: {
        comments,
        commentsCount: comments.length,
        total: comments.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a Comment
 * DELETE /api/v1/reels/:id/comments/:commentId
 */
const deleteComment = async (req, res, next) => {
  try {
    const { id, commentId } = req.params;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const reel = await Reel.findById(id);
    const profile = await Profile.findOne({ userId: req.user._id });

    // Allowed if requester is comment author, reel owner, or admin
    const isCommentAuthor = comment.userId.toString() === req.user._id.toString();
    const isReelOwner = reel && profile && reel.profileId.toString() === profile._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCommentAuthor && !isReelOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Unauthorized to delete this comment' });
    }

    await Comment.findByIdAndDelete(commentId);

    let updatedCount = 0;
    if (reel && reel.commentsCount > 0) {
      reel.commentsCount -= 1;
      await reel.save();
      updatedCount = reel.commentsCount;
    }

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
      data: {
        commentsCount: updatedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle Bookmark on a Reel
 * POST /api/v1/reels/:id/bookmark
 */
const toggleBookmark = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reel = await Reel.findById(id);
    if (!reel || reel.status === 'taken_down') {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    const existing = await Bookmark.findOne({ userId: req.user._id, reelId: id });
    let isBookmarked = false;

    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      reel.bookmarksCount = Math.max(0, (reel.bookmarksCount || 1) - 1);
      await reel.save();
      isBookmarked = false;
    } else {
      await Bookmark.create({ userId: req.user._id, reelId: id });
      reel.bookmarksCount = (reel.bookmarksCount || 0) + 1;
      await reel.save();
      isBookmarked = true;

      // Trigger notification to reel owner
      try {
        const targetProfile = await Profile.findById(reel.profileId);
        if (targetProfile && targetProfile.userId && targetProfile.userId.toString() !== req.user._id.toString()) {
          const actorProfile = await Profile.findOne({ userId: req.user._id });
          await createNotificationHelper({
            recipientUserId: targetProfile.userId,
            actorProfileId: actorProfile?._id,
            type: 'bookmark',
            title: 'Reel Saved 🔖',
            message: `@${actorProfile?.username || 'A creator'} saved your video reel to their vault`,
            entityId: reel._id,
            entityType: 'Reel',
          });
        }
      } catch (notifErr) {
        console.error('Notification bookmark error:', notifErr.message);
      }
    }

    res.status(200).json({
      success: true,
      message: isBookmarked ? 'Reel saved to bookmarks vault' : 'Reel removed from bookmarks',
      data: {
        isBookmarked,
        bookmarksCount: reel.bookmarksCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get User Saved / Bookmarked Reels
 * GET /api/v1/reels/feed/saved?page=1&limit=20
 */
const getSavedReels = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
    const skip = (page - 1) * limit;

    const bookmarks = await Bookmark.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'reelId',
        match: { status: 'active', visibility: 'public' },
        populate: {
          path: 'profileId',
          select: 'name username photoUrl profileType city verifiedBadge isVerifiedBadge',
        },
      });

    const reels = bookmarks
      .filter((b) => b.reelId)
      .map((b) => {
        const obj = b.reelId.toObject ? b.reelId.toObject() : { ...b.reelId };
        obj.streamUrl = `${config.publicUrl}/api/v1/reels/${obj._id}/stream`;
        obj.videoUrl = normalizeMediaUrl(obj.videoUrl, obj.mediaType || 'video');
        obj.mediaUrl = normalizeMediaUrl(obj.mediaUrl || obj.videoUrl, obj.mediaType || 'video');
        obj.thumbnailUrl = normalizeMediaUrl(obj.thumbnailUrl, 'thumbnail');
        obj.isBookmarked = true;
        obj.bookmarkedAt = b.createdAt;
        attachBoostMeta(obj);
        return obj;
      });

    const total = await Bookmark.countDocuments({ userId: req.user._id });

    res.status(200).json({
      success: true,
      data: {
        reels,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle Pin Reel to Profile Showcase
 * POST /api/v1/reels/:id/pin
 */
const togglePinReel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile required' });
    }

    const reel = await Reel.findById(id);
    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    const isOwner = reel.profileId.toString() === profile._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Unauthorized to pin this reel' });
    }

    const willBePinned = !reel.isPinned;
    if (willBePinned) {
      // Unpin any previously pinned reels for this creator
      await Reel.updateMany(
        { profileId: profile._id, isPinned: true },
        { $set: { isPinned: false } }
      );
      reel.isPinned = true;
    } else {
      reel.isPinned = false;
    }

    await reel.save();

    res.status(200).json({
      success: true,
      message: willBePinned ? 'Reel pinned as Master Pitch 📌' : 'Reel unpinned',
      data: {
        isPinned: reel.isPinned,
        reel,
      },
    });
  } catch (error) {
    next(error);
  }
};


/**
 * Get My Reels (Authenticated creator)
 * GET /api/v1/reels/my-reels
 */
const getMyReels = async (req, res, next) => {
  try {
    const profiles = await Profile.find({ userId: req.user._id });
    if (!profiles || profiles.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          reels: [],
          total: 0,
        },
      });
    }

    const profileIds = profiles.map((p) => p._id);
    const reels = await Reel.find({
      profileId: { $in: profileIds },
    })
      .sort({ createdAt: -1 })
      .populate({
        path: 'profileId',
        select: 'name username photoUrl profileType',
      });

    const mappedReels = reels.map((r) => {
      const obj = r.toObject ? r.toObject() : { ...r };
      obj.streamUrl = `${config.publicUrl}/api/v1/reels/${obj._id}/stream`;
      obj.videoUrl = normalizeMediaUrl(obj.videoUrl, obj.mediaType || 'video');
      obj.mediaUrl = normalizeMediaUrl(obj.mediaUrl || obj.videoUrl, obj.mediaType || 'video');
      obj.thumbnailUrl = normalizeMediaUrl(obj.thumbnailUrl, 'thumbnail');
      attachBoostMeta(obj);
      return obj;
    });

    res.status(200).json({
      success: true,
      data: {
        reels: mappedReels,
        total: mappedReels.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update Reel details (Caption, Visibility, Thumbnail)
 * PUT /api/v1/reels/:id
 * Body: { caption, visibility, thumbnailUrl }
 */
const updateReel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { caption, visibility, thumbnailUrl } = req.body;

    const reel = await Reel.findById(id).populate('profileId');
    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    const profile = await Profile.findOne({ userId: req.user._id });
    const isOwner =
      (profile && reel.profileId && reel.profileId._id.toString() === profile._id.toString()) ||
      (reel.profileId && reel.profileId.userId && reel.profileId.userId.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to edit this reel. Only the creator or administrator can edit.',
      });
    }

    if (caption !== undefined) {
      if (typeof caption !== 'string') {
        return res.status(400).json({ success: false, message: 'Caption must be a string' });
      }
      if (caption.length > 300) {
        return res.status(400).json({ success: false, message: 'Caption cannot exceed 300 characters' });
      }
      reel.caption = caption.trim();
    }

    if (visibility !== undefined) {
      const validVisibilities = ['public', 'profile-only', 'private'];
      if (!validVisibilities.includes(visibility)) {
        return res.status(400).json({
          success: false,
          message: `Invalid visibility. Must be one of: ${validVisibilities.join(', ')}`,
        });
      }
      reel.visibility = visibility;
    }

    if (thumbnailUrl !== undefined) {
      reel.thumbnailUrl = thumbnailUrl;
    }

    await reel.save();
    await reel.populate({
      path: 'profileId',
      select: 'name username photoUrl profileType',
    });

    res.status(200).json({
      success: true,
      message: 'Reel updated successfully',
      data: reel,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update Reel Visibility
 * PUT /api/v1/reels/:id/visibility
 */
const updateReelVisibility = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { visibility } = req.body;

    const validVisibilities = ['public', 'profile-only', 'private'];
    if (!visibility || !validVisibilities.includes(visibility)) {
      return res.status(400).json({
        success: false,
        message: `Invalid visibility. Must be one of: ${validVisibilities.join(', ')}`,
      });
    }

    const reel = await Reel.findById(id).populate('profileId');
    if (!reel) {
      return res.status(404).json({
        success: false,
        message: 'Reel not found',
      });
    }

    const profile = await Profile.findOne({ userId: req.user._id });
    const isOwner =
      (profile && reel.profileId && reel.profileId._id.toString() === profile._id.toString()) ||
      (reel.profileId && reel.profileId.userId && reel.profileId.userId.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this reel visibility',
      });
    }

    reel.visibility = visibility;
    await reel.save();
    await reel.populate({
      path: 'profileId',
      select: 'name username photoUrl profileType',
    });

    res.status(200).json({
      success: true,
      message: 'Reel visibility updated successfully',
      data: reel,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * Stream reel video directly with Range support & Content-Disposition: inline
 * GET /api/v1/reels/:id/stream
 */
const streamReelVideo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reel = await Reel.findById(id).populate({
      path: 'profileId',
      populate: { path: 'userId', select: 'accountStatus' },
    });
    if (!reel) {
      return res.status(404).json({ success: false, message: 'Reel not found' });
    }

    if (
      reel.status === 'taken_down' ||
      (reel.profileId?.userId?.accountStatus && reel.profileId.userId.accountStatus !== 'active')
    ) {
      return res.status(403).json({ success: false, message: 'This video has been suspended by administration' });
    }

    const rawUrl = reel.videoUrl || reel.mediaUrl;
    if (!rawUrl) {
      return res.status(404).json({ success: false, message: 'Video source not found' });
    }

    const targetUrl = normalizeMediaUrl(rawUrl, 'video');

    // If targetUrl is a local upload path
    if (targetUrl.startsWith('/uploads/') || targetUrl.startsWith('uploads/')) {
      const path = require('path');
      const fs = require('fs');
      const filePath = path.resolve(__dirname, '../../', targetUrl.replace(/^\//, ''));
      if (fs.existsSync(filePath)) {
        return res.sendFile(filePath);
      }
    }

    const headers = {};
    if (req.headers.range) {
      headers['Range'] = req.headers.range;
    }

    const upstreamRes = await fetch(targetUrl, {
      method: req.method === 'HEAD' ? 'HEAD' : 'GET',
      headers,
    });

    res.status(upstreamRes.status);
    res.setHeader('Content-Type', upstreamRes.headers.get('content-type') || 'video/mp4');
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Access-Control-Allow-Origin', '*');

    if (upstreamRes.headers.get('content-range')) {
      res.setHeader('Content-Range', upstreamRes.headers.get('content-range'));
    }
    if (upstreamRes.headers.get('content-length')) {
      res.setHeader('Content-Length', upstreamRes.headers.get('content-length'));
    }

    if (req.method === 'HEAD' || !upstreamRes.body) {
      return res.end();
    }

    const { Readable } = require('stream');
    const nodeStream = Readable.fromWeb(upstreamRes.body);
    nodeStream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).end();
      }
    });
    nodeStream.pipe(res);
  } catch (error) {
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Failed to stream video' });
    }
  }
};

const uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No media file attached' });
    }
    const isImage = req.file.mimetype && req.file.mimetype.startsWith('image/');
    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: isImage ? 'image' : 'video',
      folder: 'reels',
    });

    const optimizedUrl = isImage ? result.secure_url : optimizeCloudinaryVideoUrl(result.secure_url);
    const thumbnail = isImage ? result.secure_url : getCloudinaryVideoThumbnail(result.secure_url);

    return res.status(200).json({
      success: true,
      data: {
        rawUrl: result.secure_url,
        url: optimizedUrl,
        thumbnailUrl: thumbnail,
        mediaType: isImage ? 'image' : 'video',
        duration: result.duration ? Math.min(60, Math.round(result.duration)) : 15,
        publicId: result.public_id,
        bytes: result.bytes,
      },
    });
  } catch (err) {
    console.error('Error in uploadMedia:', err);
    return res.status(500).json({ success: false, message: err.message || 'Media upload failed' });
  }
};

const getCloudinaryConfig = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME || 'gphexfmz',
      uploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET || 'myprofile_reels',
    },
  });
};

/**
 * Boost any Reel or Image Post (costs 25 coins, boosts discovery rank for 24h)
 * POST /api/v1/reels/:id/boost
 */
const boostReel = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'This demo item cannot be boosted. Boost any live post or upload your own!',
      });
    }
    const reel = await Reel.findById(id).populate({
      path: 'profileId',
      select: 'name username userId',
    });

    if (!reel || reel.status === 'taken_down') {
      return res.status(404).json({
        success: false,
        message: 'Reel or post not found',
      });
    }

    await ensureUserEconomyInitialized(req.user);

    // Atomically deduct 25 coins if balance is sufficient
    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user._id, coins: { $gte: BOOST_COST_COINS } },
      {
        $inc: {
          coins: -BOOST_COST_COINS,
          totalCoinsSpent: BOOST_COST_COINS,
        },
      },
      { new: true }
    );

    if (!updatedUser) {
      const latestUser = await User.findById(req.user._id).select('coins');
      return res.status(400).json({
        success: false,
        code: 'INSUFFICIENT_COINS',
        message: `You need ${BOOST_COST_COINS} coins to boost a post. Share your referral link to earn +25 coins!`,
        data: {
          currentCoins: latestUser?.coins ?? 0,
          requiredCoins: BOOST_COST_COINS,
        },
      });
    }

    const actorProfile = await Profile.findOne({ userId: req.user._id }).select('_id username name');
    const nowMs = Date.now();
    const currentBoostEnd = reel.boostedUntil ? new Date(reel.boostedUntil).getTime() : 0;
    const baseMs = currentBoostEnd > nowMs ? currentBoostEnd : nowMs;
    const nextBoostedUntil = new Date(baseMs + BOOST_DURATION_HOURS * 60 * 60 * 1000);

    const updatedReel = await Reel.findByIdAndUpdate(
      id,
      {
        $inc: {
          boostCount: 1,
          boostCoinsTotal: BOOST_COST_COINS,
        },
        $set: {
          boostedUntil: nextBoostedUntil,
          lastBoostedAt: new Date(nowMs),
          lastBoostedBy: actorProfile?._id || null,
        },
      },
      { new: true }
    );

    const targetCreatorUsername = reel.profileId?.username ? `@${reel.profileId.username}` : 'creator';
    const rawCaption = String(reel.caption || '').trim();
    const captionSnippet = rawCaption
      ? `"${rawCaption.slice(0, 42)}${rawCaption.length > 42 ? '…' : ''}"`
      : '';
    const txDescription = captionSnippet
      ? `Boosted ${captionSnippet} by ${targetCreatorUsername} (-${BOOST_COST_COINS} coins)`
      : `Boosted ${targetCreatorUsername}'s post (-${BOOST_COST_COINS} coins)`;

    await CoinTransaction.create({
      userId: req.user._id,
      type: 'boost_spend',
      amount: -BOOST_COST_COINS,
      balanceAfter: updatedUser.coins,
      relatedReelId: reel._id,
      description: txDescription,
    });

    // Notify post creator if someone else boosted their post
    try {
      const ownerUserId = reel.profileId?.userId;
      if (ownerUserId && ownerUserId.toString() !== req.user._id.toString()) {
        await createNotificationHelper({
          recipientUserId: ownerUserId,
          actorProfileId: actorProfile?._id || null,
          type: 'boost',
          title: 'Your Post Was Boosted! 🚀',
          message: `@${actorProfile?.username || 'A supporter'} spent 25 coins to boost your post in the discovery feed.`,
          entityId: reel._id,
          entityType: 'Reel',
        });
      }
    } catch (notifErr) {
      console.log('Boost notification notice:', notifErr.message);
    }

    const reelObj = attachBoostMeta(updatedReel.toObject());
    reelObj.algorithmicScore = calculateReelScore({
      ...reelObj,
      profileId: reel.profileId,
    });

    return res.status(200).json({
      success: true,
      message: 'Post boosted to the top of the discovery feed for 24h! 🚀',
      data: {
        coins: updatedUser.coins,
        totalCoinsSpent: updatedUser.totalCoinsSpent,
        totalCoinsEarned: updatedUser.totalCoinsEarned,
        boostCost: BOOST_COST_COINS,
        reel: {
          _id: reelObj._id,
          caption: reelObj.caption || '',
          thumbnailUrl: normalizeMediaUrl(reelObj.thumbnailUrl, 'thumbnail'),
          boostCount: reelObj.boostCount,
          boostCoinsTotal: reelObj.boostCoinsTotal,
          boostedUntil: reelObj.boostedUntil,
          isBoosted: reelObj.isBoosted,
          algorithmicScore: reelObj.algorithmicScore,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFeed,
  getFollowingFeed,
  getSavedReels,
  toggleBookmark,
  togglePinReel,
  createReel,
  getReelById,
  recordView,
  likeReel,
  shareReel,
  boostReel,
  deleteReel,
  addComment,
  getComments,
  deleteComment,
  getMyReels,
  updateReel,
  updateReelVisibility,
  streamReelVideo,
  uploadMedia,
  getCloudinaryConfig,
};

