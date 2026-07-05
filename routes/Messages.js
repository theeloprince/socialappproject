const express = require('express');
const router = express.Router();
const messageController = require('../controllers/MessageController');
const auth = require('../middleware/auth');

router.post('/', auth, messageController.sendMessage);
router.post('/group', auth, messageController.sendGroupMessage);
router.get('/group/:groupId', auth, messageController.getGroupConversation);
router.get('/conversations', auth, messageController.getAllConversations);
router.get('/unread', auth, messageController.getUnreadCount);
router.get('/unread-per-user', auth, messageController.getUnreadPerUser);
router.get('/unread-per-group', auth, messageController.getUnreadPerGroup);
router.get('/:userId', auth, messageController.getConversation);
router.delete('/:id', auth, messageController.deleteMessage);

module.exports = router;