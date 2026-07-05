const Message = require('../models/Message');
const User = require('../models/User');
const Group = require('../models/Group');

// ─── Send Message ─────────────────────────────────────────────
exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;

    if (!receiverId || !content) {
      return res.status(400).json({ message: 'נא למלא את כל השדות' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: 'משתמש לא נמצא' });
    }

    const message = new Message({
      sender: req.session.user.id,
      receiver: receiverId,
      content
    });

    await message.save();

    res.status(201).json({ message: 'ההודעה נשלחה!', data: message });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Send Group Message ────────────────────────────────────────
exports.sendGroupMessage = async (req, res) => {
  try {
    const { groupId, content } = req.body;

    if (!groupId || !content) {
      return res.status(400).json({ message: 'נא למלא את כל השדות' });
    }

    const message = new Message({
      sender: req.session.user.id,
      group: groupId,
      content,
      readBy: [req.session.user.id] // sender has "read" their own message
    });

    await message.save();
    await message.populate('sender', 'username profilePic');

    res.status(201).json({ message: 'נשלח!', data: message });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get Group Conversation ────────────────────────────────────
exports.getGroupConversation = async (req, res) => {
  try {
    const groupId = req.params.groupId;
    const userId = req.session.user.id;

    const messages = await Message.find({ group: groupId })
      .populate('sender', 'username profilePic')
      .sort({ createdAt: 1 });

    // Mark all as read by this user
    await Message.updateMany(
      { group: groupId, readBy: { $ne: userId } },
      { $addToSet: { readBy: userId } }
    );

    res.status(200).json(messages);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get Conversation ─────────────────────────────────────────
exports.getConversation = async (req, res) => {
  try {
    const otherUserId = req.params.userId;
    const currentUserId = req.session.user.id;

    let otherUser = await User.findById(otherUserId);
    if (!otherUser) {
      otherUser = await User.findOne({ username: otherUserId });
    }
    if (!otherUser) {
      return res.status(404).json({ message: 'משתמש לא נמצא' });
    }

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: otherUser._id },
        { sender: otherUser._id, receiver: currentUserId }
      ]
    })
      .populate('sender', 'username profilePic')
      .populate('receiver', 'username profilePic')
      .sort({ createdAt: 1 });

    await Message.updateMany(
      { sender: otherUser._id, receiver: currentUserId, isRead: false },
      { isRead: true }
    );

    res.status(200).json(messages);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get All Conversations ────────────────────────────────────
exports.getAllConversations = async (req, res) => {
  try {
    const currentUserId = req.session.user.id;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId },
        { receiver: currentUserId }
      ]
    })
      .populate('sender', 'username profilePic')
      .populate('receiver', 'username profilePic')
      .sort({ createdAt: -1 });

    const conversations = [];
    const seen = new Set();

    for (const msg of messages) {
      if (!msg.receiver) continue;
      const otherId = msg.sender._id.toString() === currentUserId
        ? msg.receiver._id.toString()
        : msg.sender._id.toString();

      if (!seen.has(otherId)) {
        seen.add(otherId);
        conversations.push({
          user: msg.sender._id.toString() === currentUserId
            ? msg.receiver
            : msg.sender,
          lastMessage: msg.content,
          isRead: msg.isRead,
          createdAt: msg.createdAt
        });
      }
    }

    res.status(200).json(conversations);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Delete Message ───────────────────────────────────────────
exports.deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'הודעה לא נמצאה' });
    }

    if (message.sender.toString() !== req.session.user.id) {
      return res.status(403).json({ message: 'אין הרשאה למחוק הודעה זו' });
    }

    await Message.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'ההודעה נמחקה!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get Unread Count (friends + groups combined, for navbar badge) ──
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.session.user.id;

    // Unique friend senders with unread DMs
    const unreadSenders = await Message.find({
      receiver: userId,
      isRead: false
    }).distinct('sender');

    // Groups user belongs to
    const myGroups = await Group.find({ members: userId }).select('_id');
    const groupIds = myGroups.map(g => g._id);

    // Groups with at least one unread message (not authored by user, not read by user)
    const unreadGroups = await Message.find({
      group: { $in: groupIds },
      sender: { $ne: userId },
      readBy: { $ne: userId }
    }).distinct('group');

    const totalSources = unreadSenders.length + unreadGroups.length;
    const count = Math.min(totalSources, 9);

    res.status(200).json({ count });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get Unread Count Per Friend ───────────────────────────────
exports.getUnreadPerUser = async (req, res) => {
  try {
    const messages = await Message.find({
      receiver: req.session.user.id,
      isRead: false
    });

    const unreadMap = {};
    messages.forEach(msg => {
      const senderId = msg.sender.toString();
      unreadMap[senderId] = (unreadMap[senderId] || 0) + 1;
      if (unreadMap[senderId] > 9) unreadMap[senderId] = '9+';
    });

    res.status(200).json(unreadMap);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get Unread Count Per Group ────────────────────────────────
exports.getUnreadPerGroup = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const myGroups = await Group.find({ members: userId }).select('_id');
    const groupIds = myGroups.map(g => g._id);

    const messages = await Message.find({
      group: { $in: groupIds },
      sender: { $ne: userId },
      readBy: { $ne: userId }
    });

    const unreadMap = {};
    messages.forEach(msg => {
      const groupId = msg.group.toString();
      unreadMap[groupId] = (unreadMap[groupId] || 0) + 1;
      if (unreadMap[groupId] > 9) unreadMap[groupId] = '9+';
    });

    res.status(200).json(unreadMap);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};