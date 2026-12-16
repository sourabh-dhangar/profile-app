const Notification = require('../models/Notification');
const Profile = require('../models/Profile');
const User = require('../models/User');

const EXPO_PUSH_ENDPOINT = 'https://exp.host/--/api/v2/push/send';

const isExpoPushToken = (token) =>
  typeof token === 'string' &&
  (token.startsWith('ExponentPushToken[') || token.startsWith('ExpoPushToken['));

/**
 * Send push notifications via Expo Push API to all registered devices for a user.
 * Fails silently so notification creation never breaks caller workflows.
 */
const sendExpoPushNotifications = async (recipientUserId, { title, body, data = {} }) => {
  try {
    if (!recipientUserId || typeof fetch !== 'function') return;

    const user = await User.findById(recipientUserId).select('pushTokens').lean();
    const tokens = (user?.pushTokens || [])
      .map((entry) => entry?.token)
      .filter(isExpoPushToken);

    if (tokens.length === 0) return;

    const messages = tokens.map((to) => ({
      to,
      sound: 'default',
      title: title || 'ProfileGO',
      body: body || '',
      data,
      priority: 'high',
      channelId: 'default',
    }));

    const response = await fetch(EXPO_PUSH_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messages),
    });

    const result = await response.json().catch(() => null);
    if (!result || !Array.isArray(result.data)) return;

    // Clean up any unregistered/stale device tokens
    const invalidTokens = [];
    result.data.forEach((ticket, idx) => {
      if (ticket?.status === 'error' && ticket?.details?.error === 'DeviceNotRegistered') {
        invalidTokens.push(tokens[idx]);
      }
    });

    if (invalidTokens.length > 0) {
      await User.updateOne(
        { _id: recipientUserId },
        { $pull: { pushTokens: { token: { $in: invalidTokens } } } }
      );
    }
  } catch (err) {
    console.error('Expo push delivery error:', err.message);
  }
};

/**
 * Get Current User's Notifications
 * GET /api/v1/notifications?page=1&limit=20
 */
const getNotifications = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
    const skip = (page - 1) * limit;

    const [notifications, unreadCount, total] = await Promise.all([
      Notification.find({ recipientId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('actorProfileId', 'name username photoUrl verifiedBadge isVerifiedBadge'),
      Notification.countDocuments({ recipientId: req.user._id, read: false }),
      Notification.countDocuments({ recipientId: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        notifications,
        unreadCount,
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
 * Mark Single Notification as Read
 * PATCH /api/v1/notifications/:id/read
 */
const markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findOneAndUpdate(
      { _id: id, recipientId: req.user._id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    const unreadCount = await Notification.countDocuments({
      recipientId: req.user._id,
      read: false,
    });

    res.status(200).json({
      success: true,
      data: {
        notification,
        unreadCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark All Notifications as Read
 * POST /api/v1/notifications/read-all
 */
const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipientId: req.user._id, read: false },
      { $set: { read: true } }
    );

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      data: {
        unreadCount: 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Register Expo Push Token for current user's device
 * POST /api/v1/notifications/push-token
 */
const registerPushToken = async (req, res, next) => {
  try {
    const { token, platform } = req.body || {};
    if (!isExpoPushToken(token)) {
      return res.status(400).json({
        success: false,
        message: 'Valid Expo push token is required',
      });
    }

    const normalizedPlatform = ['android', 'ios', 'web'].includes(platform)
      ? platform
      : 'unknown';

    // Remove this token from any other user first (in case device switched accounts)
    await User.updateMany(
      { _id: { $ne: req.user._id }, 'pushTokens.token': token },
      { $pull: { pushTokens: { token } } }
    );

    // Replace existing entry for this token on current user, or push new entry
    await User.updateOne(
      { _id: req.user._id },
      { $pull: { pushTokens: { token } } }
    );
    await User.updateOne(
      { _id: req.user._id },
      {
        $push: {
          pushTokens: {
            $each: [{ token, platform: normalizedPlatform, updatedAt: new Date() }],
            $slice: -10,
          },
        },
      }
    );

    res.status(200).json({
      success: true,
      message: 'Push token registered',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Unregister Expo Push Token (e.g. on logout)
 * DELETE /api/v1/notifications/push-token
 */
const unregisterPushToken = async (req, res, next) => {
  try {
    const token = req.body?.token || req.query?.token;
    if (token && typeof token === 'string') {
      await User.updateOne(
        { _id: req.user._id },
        { $pull: { pushTokens: { token } } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Push token unregistered',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Helper: Safely create notification in backend workflows and dispatch push notification
 */
const createNotificationHelper = async ({
  recipientUserId,
  actorProfileId,
  type,
  title,
  message,
  entityId = null,
  entityType = null,
  metadata = {},
}) => {
  try {
    if (!recipientUserId) return null;
    const notif = await Notification.create({
      recipientId: recipientUserId,
      actorProfileId: actorProfileId || null,
      type,
      title,
      message,
      entityId,
      entityType,
      metadata,
    });

    // Fire-and-forget push notification for background/closed mobile app delivery
    sendExpoPushNotifications(recipientUserId, {
      title,
      body: message,
      data: {
        notificationId: notif._id.toString(),
        type,
        entityId: entityId ? String(entityId) : null,
        entityType: entityType || null,
        ...(metadata && typeof metadata === 'object' ? metadata : {}),
      },
    });

    return notif;
  } catch (err) {
    console.error('Error creating notification helper:', err.message);
    return null;
  }
};

module.exports = {
  getNotifications,
  markNotificationRead,
  markAllRead,
  registerPushToken,
  unregisterPushToken,
  createNotificationHelper,
};
