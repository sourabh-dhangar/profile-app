const Conversation = require('../models/Conversation');
const ChatMessage = require('../models/ChatMessage');
const Profile = require('../models/Profile');
const User = require('../models/User');
const { createNotificationHelper } = require('./notificationController');

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/v1/chat/conversations
 * Get all active direct chat conversations for current user
 */
exports.getConversations = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    const conversations = await Conversation.find({
      participants: currentUserId,
    })
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();

    const formatted = await Promise.all(
      conversations.map(async (conv) => {
        const otherUserId = conv.participants.find(
          (p) => p.toString() !== currentUserId.toString()
        );

        const otherProfile = await Profile.findOne({ userId: otherUserId })
          .select('name username photoUrl profileType category subCategory status')
          .lean();

        const unreadCount =
          conv.unreadCounts && conv.unreadCounts[currentUserId.toString()]
            ? conv.unreadCounts[currentUserId.toString()]
            : 0;

        return {
          _id: conv._id,
          otherProfile: otherProfile || {
            name: 'User',
            username: 'user',
            photoUrl: '',
          },
          lastMessage: conv.lastMessage || null,
          unreadCount,
          updatedAt: conv.updatedAt,
        };
      })
    );

    // Filter out conversations where otherProfile is missing (e.g. deleted accounts)
    const validConversations = formatted.filter((c) => c.otherProfile);

    res.status(200).json({
      success: true,
      data: {
        conversations: validConversations,
      },
    });
  } catch (error) {
    console.error('getConversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve conversations',
    });
  }
};

/**
 * GET /api/v1/chat/conversations/:username
 * Retrieve or start a conversation thread with a specific creator/user
 */
exports.getOrCreateConversationWithUser = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const targetUsername = req.params.username.toLowerCase().trim().replace(/^@+/, '');

    const targetProfile = await Profile.findOne({ username: targetUsername })
      .select('name username photoUrl profileType category subCategory userId bio contactDetails')
      .lean();

    if (!targetProfile) {
      return res.status(404).json({
        success: false,
        message: `User @${targetUsername} not found`,
      });
    }

    if (targetProfile.userId.toString() === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot start a direct chat with yourself',
      });
    }

    // Find existing conversation between these 2 users
    let conv = await Conversation.findOne({
      participants: { $all: [currentUserId, targetProfile.userId] },
    });

    if (!conv) {
      conv = await Conversation.create({
        participants: [currentUserId, targetProfile.userId],
        unreadCounts: {},
      });
    }

    // Fetch conversation messages
    const messages = await ChatMessage.find({
      conversationId: conv._id,
    })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();

    // Mark messages sent to current user as read
    await ChatMessage.updateMany(
      {
        conversationId: conv._id,
        recipientId: currentUserId,
        read: false,
      },
      { read: true }
    );

    // Reset unread counter for current user
    if (conv.unreadCounts && conv.unreadCounts.set) {
      conv.unreadCounts.set(currentUserId.toString(), 0);
      await conv.save();
    }

    const safeTargetProfile = {
      ...targetProfile,
      contactDetails: {
        showPhone: Boolean(targetProfile.contactDetails?.showPhone),
        phone: targetProfile.contactDetails?.showPhone
          ? targetProfile.contactDetails?.phone || ''
          : '',
      },
    };

    res.status(200).json({
      success: true,
      data: {
        conversation: conv,
        targetProfile: safeTargetProfile,
        messages,
      },
    });
  } catch (error) {
    console.error('getOrCreateConversationWithUser error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve conversation',
    });
  }
};

/**
 * POST /api/v1/chat/conversations/:username/messages
 * Send a 1-on-1 direct message
 */
exports.sendMessage = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const targetUsername = req.params.username.toLowerCase().trim().replace(/^@+/, '');
    const { text } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message text cannot be empty',
      });
    }

    if (text.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot exceed 2000 characters',
      });
    }

    const targetProfile = await Profile.findOne({ username: targetUsername });
    if (!targetProfile) {
      return res.status(404).json({
        success: false,
        message: `User @${targetUsername} not found`,
      });
    }

    if (targetProfile.userId.toString() === currentUserId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a message to yourself',
      });
    }

    let conv = await Conversation.findOne({
      participants: { $all: [currentUserId, targetProfile.userId] },
    });

    if (!conv) {
      conv = await Conversation.create({
        participants: [currentUserId, targetProfile.userId],
        unreadCounts: {},
      });
    }

    const newMsg = await ChatMessage.create({
      conversationId: conv._id,
      senderId: currentUserId,
      recipientId: targetProfile.userId,
      text: text.trim(),
    });

    // Update conversation last message
    conv.lastMessage = {
      text: text.trim(),
      senderId: currentUserId,
      createdAt: new Date(),
    };

    // Increment recipient unread count safely (works for Mongoose Map or plain object)
    const recipientKey = targetProfile.userId.toString();
    if (conv.unreadCounts && typeof conv.unreadCounts.get === 'function') {
      const currentUnread = conv.unreadCounts.get(recipientKey) || 0;
      conv.unreadCounts.set(recipientKey, currentUnread + 1);
    } else {
      const nextMap = new Map(Object.entries(conv.unreadCounts || {}));
      nextMap.set(recipientKey, (Number(nextMap.get(recipientKey)) || 0) + 1);
      conv.unreadCounts = nextMap;
    }

    await conv.save();

    // Notify recipient in the background (DB + Push Notification)
    Profile.findOne({ userId: currentUserId })
      .then((senderProfile) => {
        createNotificationHelper({
          recipientUserId: targetProfile.userId,
          actorProfileId: senderProfile?._id || null,
          type: 'chat',
          title: `Message from ${senderProfile?.name || 'Someone'}`,
          message: text.trim().slice(0, 100),
          entityId: conv._id,
          entityType: 'conversation',
          metadata: {
            username: senderProfile?.username,
            conversationId: conv._id.toString(),
          },
        }).catch((notifErr) => console.log('Chat notification error:', notifErr.message));
      })
      .catch((profErr) => console.log('Sender profile lookup notice:', profErr.message));

    res.status(201).json({
      success: true,
      data: newMsg,
    });
  } catch (error) {
    console.error('sendMessage error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
    });
  }
};

/**
 * GET /api/v1/chat/unread-count
 * Get total unread direct messages for current user
 */
exports.getUnreadCount = async (req, res) => {
  try {
    const unreadCount = await ChatMessage.countDocuments({
      recipientId: req.user._id,
      read: false,
    });

    res.status(200).json({
      success: true,
      data: {
        unreadCount,
      },
    });
  } catch (error) {
    console.error('getUnreadCount error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get unread count',
    });
  }
};

/**
 * GET /api/v1/chat/search-users?q=...
 * Search registered creators/users by name, @username, phone number, category, or city
 */
exports.searchUsers = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const rawQuery = (req.query.q || '').trim();

    const filter = {
      userId: { $ne: currentUserId },
      status: 'published',
    };

    if (rawQuery) {
      const withoutAt = rawQuery.replace(/^@+/, '');
      const safeRegex = new RegExp(escapeRegex(withoutAt || rawQuery), 'i');

      const orConditions = [
        { name: safeRegex },
        { username: safeRegex },
        { category: safeRegex },
        { customCategory: safeRegex },
        { subCategory: safeRegex },
        { profileType: safeRegex },
        { city: safeRegex },
        { 'businessDetails.businessName': safeRegex },
      ];

      const digitsOnly = rawQuery.replace(/[^0-9]/g, '');
      if (digitsOnly.length >= 3) {
        const last10 = digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;
        const phonePattern = last10.split('').map(escapeRegex).join('[\\s\\-]*');
        const phoneRegex = new RegExp(phonePattern, 'i');
        orConditions.push(
          { 'contactDetails.phone': phoneRegex },
          { 'contactDetails.whatsapp': phoneRegex },
          { 'businessDetails.whatsappNumber': phoneRegex }
        );

        const matchedUsers = await User.find({
          _id: { $ne: currentUserId },
          mobile: phoneRegex,
          accountStatus: 'active',
        })
          .select('_id')
          .lean();
        if (matchedUsers.length > 0) {
          orConditions.push({ userId: { $in: matchedUsers.map((u) => u._id) } });
        }
      }

      filter.$or = orConditions;
    }

    const profiles = await Profile.find(filter)
      .select('name username photoUrl category customCategory subCategory profileType city businessDetails.businessName userId')
      .populate('userId', 'accountStatus')
      .sort({ followersCount: -1, updatedAt: -1 })
      .limit(30)
      .lean();

    const activeUsers = profiles
      .filter((p) => !p.userId || !p.userId.accountStatus || p.userId.accountStatus === 'active')
      .map(({ userId, ...rest }) => rest);

    res.status(200).json({
      success: true,
      data: {
        users: activeUsers,
      },
    });
  } catch (error) {
    console.error('searchUsers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search users',
    });
  }
};
