const User = require('../models/User');

// ─── Register ─────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    console.log('body:', req.body);
    const { username, email, password, age, bio, interests } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'נא למלא את כל השדות' });
    }

    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });
    if (existingUser) {
      return res.status(400).json({ message: 'המשתמש או המייל כבר קיים' });
    }

    const user = new User({ 
      username, 
      email, 
      password,
      age: age || 18,
      bio: bio || '',
      interests: interests || []
    });
    await user.save();

    res.status(201).json({ message: 'נרשמת בהצלחה!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Login ────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'נא למלא את כל השדות' });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ message: 'משתמש לא קיים' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'סיסמה שגויה' });
    }

    req.session.user = {
      id: user._id,
      username: user.username
    };

    res.status(200).json({ message: 'התחברת בהצלחה!', username: user.username });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Logout ───────────────────────────────────────────────────
exports.logout = (req, res) => {
  req.session.destroy();
  res.status(200).json({ message: 'התנתקת בהצלחה' });
};

// ─── Get Suggested Users (לדף Discover) ──────────────────────
exports.getSuggestedUsers = async (req, res) => {
  try {
    const currentUser = await User.findById(req.session.user.id);

    // מביא משתמשים שאינם חברים ולא דולגו
    const users = await User.find({
      _id: { 
        $nin: [
          currentUser._id,
          ...currentUser.friends,
          ...currentUser.skipped,
          ...currentUser.pendingRequests
        ] 
      }
    }).select('-password');

    res.status(200).json(users);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Swipe Right (בקשת חברות) ────────────────────────────────
exports.swipeRight = async (req, res) => {
  try {
    const currentUser = await User.findById(req.session.user.id);
    const targetId = req.params.id;

    if (!currentUser.pendingRequests.includes(targetId)) {
      currentUser.pendingRequests.push(targetId);
      await currentUser.save();
    }

    res.status(200).json({ message: 'בקשת חברות נשלחה!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Swipe Left (דילוג) ───────────────────────────────────────
exports.swipeLeft = async (req, res) => {
  try {
    const currentUser = await User.findById(req.session.user.id);
    const targetId = req.params.id;

    if (!currentUser.skipped.includes(targetId)) {
      currentUser.skipped.push(targetId);
      await currentUser.save();
    }

    res.status(200).json({ message: 'דולג!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get Profile ──────────────────────────────────────────────
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id)
      .select('-password')
      .populate('friends', 'username profilePic');

    res.status(200).json(user);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Update Profile ───────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  try {
    const { bio, age, interests } = req.body;

    await User.findByIdAndUpdate(req.session.user.id, {
      bio,
      age,
      interests
    });

    res.status(200).json({ message: 'הפרופיל עודכן בהצלחה!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};// ─── Search Users ─────────────────────────────────────────────
exports.searchUsers = async (req, res) => {
  try {
    const { username, minAge, maxAge, interest } = req.query;

    const query = { _id: { $ne: req.session.user.id } };

    if (username) query.username = { $regex: username, $options: 'i' };
    if (minAge) query.age = { ...query.age, $gte: parseInt(minAge) };
    if (maxAge) query.age = { ...query.age, $lte: parseInt(maxAge) };
    if (interest) query.interests = { $in: [new RegExp(interest, 'i')] };

    const users = await User.find(query).select('-password');

    res.status(200).json(users);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};