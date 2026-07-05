const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static('views'));

// ─── Session ──────────────────────────────────────────────────
app.use(session({
  secret: 'social_network_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

// ─── HTML Routes ──────────────────────────────────────────────
app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'auth', 'signup.html'));
});
app.get('/search', (req, res) => {
  if (!req.session.user) return res.redirect('/signin');
  res.sendFile(path.join(__dirname, 'views', 'search.html'));
});
app.get('/signin', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'auth', 'signin.html'));
});

app.get('/', (req, res) => {
  if (!req.session.user) return res.redirect('/signin');
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/discover', (req, res) => {
  if (!req.session.user) return res.redirect('/signin');
  res.sendFile(path.join(__dirname, 'views', 'discover.html'));
});

app.get('/feed', (req, res) => {
  if (!req.session.user) return res.redirect('/signin');
  res.sendFile(path.join(__dirname, 'views', 'feed.html'));
});

app.get('/profile', (req, res) => {
  if (!req.session.user) return res.redirect('/signin');
  res.sendFile(path.join(__dirname, 'views', 'profile.html'));
});

app.get('/reels', (req, res) => {
  if (!req.session.user) return res.redirect('/signin');
  res.sendFile(path.join(__dirname, 'views', 'reels.html'));
});

app.get('/chat', (req, res) => {
  if (!req.session.user) return res.redirect('/signin');
  res.sendFile(path.join(__dirname, 'views', 'chat.html'));
});

app.get('/groups', (req, res) => {
  if (!req.session.user) return res.redirect('/signin');
  res.sendFile(path.join(__dirname, 'views', 'groups.html'));
});
app.get('/react/video-player', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'react', 'VideoPlayer.html'));
});
// ─── API Routes ───────────────────────────────────────────────
app.use('/users', require('./routes/Users'));
app.use('/posts', require('./routes/Posts'));
app.use('/api/groups', require('./routes/Groups'));
app.use('/messages', require('./routes/Messages'));

// ─── Socket.io ────────────────────────────────────────────────
const onlineUsers = {};

io.on('connection', (socket) => {
  console.log('משתמש התחבר:', socket.id);

  socket.on('user_connected', (username) => {
    onlineUsers[username] = socket.id;
    io.emit('online_users', Object.keys(onlineUsers));
    console.log(`${username} מחובר`);
  });

  socket.on('join_group', (groupId) => {
    socket.join(`group_${groupId}`);
  });

  socket.on('send_message', (data) => {
    const { sender, receiver, message } = data;
    const receiverSocketId = onlineUsers[receiver];

    if (receiverSocketId) {
      io.to(receiverSocketId).emit('receive_message', {
        sender,
        message,
        time: new Date().toLocaleTimeString('he-IL')
      });
    }

    socket.emit('receive_message', {
      sender,
      message,
      time: new Date().toLocaleTimeString('he-IL')
    });
  });

  socket.on('send_group_message', (data) => {
    const { groupId, sender, message } = data;
    io.to(`group_${groupId}`).emit('receive_group_message', {
      groupId,
      sender,
      message,
      time: new Date().toLocaleTimeString('he-IL')
    });
  });

  socket.on('disconnect', () => {
    const username = Object.keys(onlineUsers).find(
      key => onlineUsers[key] === socket.id
    );
    if (username) {
      delete onlineUsers[username];
      io.emit('online_users', Object.keys(onlineUsers));
      console.log(`${username} התנתק`);
    }
  });
});

// ─── MongoDB Connection ───────────────────────────────────────
mongoose.connect('mongodb://localhost:27017/social_network')
  .then(() => {
    console.log('✅ Connected to MongoDB');
    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });