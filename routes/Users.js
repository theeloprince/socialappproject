const express = require('express');
const router = express.Router();
const userController = require('../controllers/UserController');
const auth = require('../middleware/auth');

// ─── Auth ─────────────────────────────────────────────────────
router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/logout', auth, userController.logout);

// ─── Profile ──────────────────────────────────────────────────
router.get('/profile', auth, userController.getProfile);
router.put('/profile', auth, userController.updateProfile);

// ─── Discover ─────────────────────────────────────────────────
router.get('/suggested', auth, userController.getSuggestedUsers);
router.post('/swipe-right/:id', auth, userController.swipeRight);
router.post('/swipe-left/:id', auth, userController.swipeLeft);
router.get('/search', auth, userController.searchUsers);
module.exports = router;