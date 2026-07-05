const Post = require('../models/Post');
const User = require('../models/User');

// ─── Create Post ──────────────────────────────────────────────
exports.createPost = async (req, res) => {
  try {
    const { content, mediaUrl, mediaType, tags } = req.body;

    if (!content && !mediaUrl) {
      return res.status(400).json({ message: 'נא להוסיף תוכן או מדיה' });
    }

    const post = new Post({
      author: req.session.user.id,
      content: content || '',
      mediaUrl: mediaUrl || '',
      mediaType: mediaType || 'none',
      tags: tags || []
    });

    await post.save();

    res.status(201).json({ message: 'הפוסט פורסם!', post });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get Feed (פוסטים של חברים) ──────────────────────────────
exports.getFeed = async (req, res) => {
  try {
    const currentUser = await User.findById(req.session.user.id);

    // פוסטים של חברים
    const friendPosts = await Post.find({
      author: { $in: currentUser.friends }
    })
      .populate('author', 'username profilePic')
      .sort({ createdAt: -1 });

    // פוסטים מוצעים (לא חברים)
    const suggestedPosts = await Post.find({
      author: { 
        $nin: [...currentUser.friends, currentUser._id] 
      }
    })
      .populate('author', 'username profilePic')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({ friendPosts, suggestedPosts });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Get My Posts (לדף פרופיל) ───────────────────────────────
exports.getMyPosts = async (req, res) => {
  try {
    const posts = await Post.find({ author: req.session.user.id })
      .populate('author', 'username profilePic')
      .sort({ createdAt: -1 });

    res.status(200).json(posts);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Like Post ────────────────────────────────────────────────
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const userId = req.session.user.id;

    if (!post) {
      return res.status(404).json({ message: 'פוסט לא נמצא' });
    }

    // אם כבר עשה לייק — הסר
    if (post.likes.includes(userId)) {
      post.likes = post.likes.filter(id => id.toString() !== userId);
    } else {
      post.likes.push(userId);
    }

    await post.save();

    res.status(200).json({ message: 'עודכן!', likes: post.likes.length });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Add Comment ──────────────────────────────────────────────
exports.addComment = async (req, res) => {
  try {
    const { content } = req.body;
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'פוסט לא נמצא' });
    }

    if (!content) {
      return res.status(400).json({ message: 'נא להוסיף תוכן לתגובה' });
    }

    post.comments.push({
      author: req.session.user.id,
      content
    });

    await post.save();

    res.status(201).json({ message: 'תגובה נוספה!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Delete Post ──────────────────────────────────────────────
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'פוסט לא נמצא' });
    }

    // רק הכותב יכול למחוק
    if (post.author.toString() !== req.session.user.id) {
      return res.status(403).json({ message: 'אין הרשאה למחוק פוסט זה' });
    }

    await Post.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'הפוסט נמחק!' });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Update Post ──────────────────────────────────────────────
exports.updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'פוסט לא נמצא' });
    }

    if (post.author.toString() !== req.session.user.id) {
      return res.status(403).json({ message: 'אין הרשאה לערוך פוסט זה' });
    }

    const { content, mediaUrl, mediaType, tags } = req.body;

    post.content = content || post.content;
    post.mediaUrl = mediaUrl || post.mediaUrl;
    post.mediaType = mediaType || post.mediaType;
    post.tags = tags || post.tags;

    await post.save();

    res.status(200).json({ message: 'הפוסט עודכן!', post });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};

// ─── Search Posts ─────────────────────────────────────────────
exports.searchPosts = async (req, res) => {
  try {
    const { keyword, tag, author, startDate, endDate } = req.query;

    const query = {};

    if (keyword) query.content = { $regex: keyword, $options: 'i' };
    if (tag) query.tags = { $in: [tag] };
    if (author) {
      const user = await User.findOne({ username: { $regex: author, $options: 'i' } });
      if (user) query.author = user._id;
    }
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const posts = await Post.find(query)
      .populate('author', 'username profilePic')
      .sort({ createdAt: -1 });

    res.status(200).json(posts);

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};
// ─── Get Post Stats (for D3 charts) ────────────────────────────
exports.getMyPostStats = async (req, res) => {
  try {
    const posts = await Post.find({ author: req.session.user.id })
      .sort({ createdAt: 1 });

    // Posts per month
    const monthCounts = {};
    posts.forEach(post => {
      const date = new Date(post.createdAt);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthCounts[key] = (monthCounts[key] || 0) + 1;
    });

    const postsPerMonth = Object.entries(monthCounts)
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month));

    // Likes per post (last 10 posts)
    const likesPerPost = posts
      .slice(-10)
      .map((post, i) => ({
        label: post.content ? post.content.slice(0, 15) + '...' : `פוסט ${i + 1}`,
        likes: post.likes ? post.likes.length : 0
      }));

    res.status(200).json({ postsPerMonth, likesPerPost });

  } catch (err) {
    console.log('ERROR:', err);
    res.status(500).json({ message: 'שגיאת שרת', error: err.message });
  }
};