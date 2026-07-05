const Group = require('../models/Group');
const User = require('../models/User');

// ─── Create Group ─────────────────────────────────────────────
exports.createGroup = async (req, res) => {
  try {
    const { name, description, isPrivate, interests } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'נא להוסיף שם לקבוצה' });
    }

    const group = new Group({
      name,
      description: description || '',
      isPrivate: isPrivate || false,
      interests: interests || [],
      admin: req.session.user.id,
      members: [req.session.user.id]
    });

    await group.save();

    res.status(201).json({ message: 'הקבוצה נוצרה!', group });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get All Groups ───────────────────────────────────────────
exports.getAllGroups = async (req, res) => {
  try {
    const userId = req.session.user.id;

    const groups = await Group.find({
      $or: [
        { isPrivate: false },
        { members: userId },
        { admin: userId }
      ]
    })
      .populate('admin', 'username profilePic')
      .sort({ createdAt: -1 });

    res.status(200).json(groups);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};
// ─── Get Single Group ─────────────────────────────────────────
exports.getGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('admin', 'username profilePic')
      .populate('members', 'username profilePic')
      .populate('posts');

    if (!group) {
      return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    }

    // אם קבוצה פרטית — רק חברים יכולים לראות
    if (group.isPrivate) {
      const isMember = group.members.some(
        m => m._id.toString() === req.session.user.id
      );
      if (!isMember) {
        return res.status(403).json({ message: 'אין הרשאה לצפות בקבוצה זו' });
      }
    }

    res.status(200).json(group);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Join Group ───────────────────────────────────────────────
exports.joinGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    const userId = req.session.user.id;

    if (!group) {
      return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    }

    const isMember = group.members.includes(userId);
    if (isMember) {
      return res.status(400).json({ message: 'כבר חבר בקבוצה' });
    }

    // קבוצה פרטית — ממתין לאישור
    if (group.isPrivate) {
      group.pendingMembers.push(userId);
      await group.save();
      return res.status(200).json({ message: 'בקשתך נשלחה לאישור המנהל' });
    }

    // קבוצה פתוחה — הצטרף ישירות
    group.members.push(userId);
    await group.save();

    res.status(200).json({ message: 'הצטרפת לקבוצה!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Approve Member (מנהל בלבד) ──────────────────────────────
exports.approveMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    const userId = req.params.userId;

    if (!group) {
      return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    }

    // רק מנהל יכול לאשר
    if (group.admin.toString() !== req.session.user.id) {
      return res.status(403).json({ message: 'רק מנהל יכול לאשר חברים' });
    }

    group.pendingMembers = group.pendingMembers.filter(
      id => id.toString() !== userId
    );
    group.members.push(userId);

    await group.save();

    res.status(200).json({ message: 'החבר אושר!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Remove Member (מנהל בלבד) ───────────────────────────────
exports.removeMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    const userId = req.params.userId;

    if (!group) {
      return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    }

    if (group.admin.toString() !== req.session.user.id) {
      return res.status(403).json({ message: 'רק מנהל יכול להסיר חברים' });
    }

    group.members = group.members.filter(
      id => id.toString() !== userId
    );

    await group.save();

    res.status(200).json({ message: 'החבר הוסר!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Delete Group (מנהל בלבד) ────────────────────────────────
exports.deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    }

    if (group.admin.toString() !== req.session.user.id) {
      return res.status(403).json({ message: 'רק מנהל יכול למחוק את הקבוצה' });
    }

    await Group.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'הקבוצה נמחקה!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Search Groups ────────────────────────────────────────────
exports.searchGroups = async (req, res) => {
  try {
    const { name, interest, isPrivate } = req.query;

    const query = {};

    if (name) query.name = { $regex: name, $options: 'i' };
    if (interest) query.interests = { $in: [new RegExp(interest, 'i')] };
    if (isPrivate !== undefined && isPrivate !== '') {
      query.isPrivate = isPrivate === 'true';
    }

    const groups = await Group.find(query)
      .populate('admin', 'username profilePic')
      .sort({ createdAt: -1 });

    res.status(200).json(groups);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};
// ─── Leave Group ──────────────────────────────────────────────
exports.leaveGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    const userId = req.session.user.id;

    if (!group) {
      return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    }

    if (group.admin.toString() === userId) {
      return res.status(400).json({ message: 'מנהל קבוצה לא יכול לעזוב — מחק את הקבוצה במקום' });
    }

    if (!group.members.includes(userId)) {
      return res.status(400).json({ message: 'אינך חבר בקבוצה זו' });
    }

    group.members = group.members.filter(m => m.toString() !== userId);
    await group.save();

    res.status(200).json({ message: 'עזבת את הקבוצה' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};
exports.editGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    }

    if (group.admin.toString() !== req.session.user.id) {
      return res.status(403).json({ message: 'רק מנהל יכול לערוך את הקבוצה' });
    }

    const { name, description, interests } = req.body;

    if (name) group.name = name;
    if (description !== undefined) group.description = description;
    if (interests) group.interests = interests;

    await group.save();

    res.status(200).json({ message: 'הקבוצה עודכנה!', group });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};
exports.searchGroups = async (req, res) => {
  try {
    const { name, interest } = req.query;

    // Always exclude private groups from search
    const query = { isPrivate: false };

    if (name) query.name = { $regex: name, $options: 'i' };
    if (interest) query.interests = { $in: [new RegExp(interest, 'i')] };

    const groups = await Group.find(query)
      .populate('admin', 'username profilePic')
      .sort({ createdAt: -1 });

    res.status(200).json(groups);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};
exports.getGroupMembers = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('members', 'username profilePic')
      .populate('pendingMembers', 'username profilePic');

    if (!group) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    if (group.admin.toString() !== req.session.user.id)
      return res.status(403).json({ message: 'רק מנהל יכול לנהל חברים' });

    // Get all users not in group
    const allUsers = await User.find({
      _id: { $nin: [...group.members.map(m => m._id), group.admin] }
    }).select('username profilePic');

    res.status(200).json({
      members: group.members,
      pendingMembers: group.pendingMembers,
      nonMembers: allUsers
    });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};
exports.addMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    const userId = req.params.userId;

    if (!group) return res.status(404).json({ message: 'קבוצה לא נמצאה' });
    if (group.admin.toString() !== req.session.user.id)
      return res.status(403).json({ message: 'רק מנהל יכול להוסיף חברים' });

    if (group.members.includes(userId))
      return res.status(400).json({ message: 'המשתמש כבר חבר בקבוצה' });

    group.members.push(userId);
    group.pendingMembers = group.pendingMembers.filter(m => m.toString() !== userId);
    await group.save();

    res.status(200).json({ message: 'החבר נוסף בהצלחה!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};