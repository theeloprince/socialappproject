const express = require('express');
const router = express.Router();
const groupController = require('../controllers/GroupController');
const auth = require('../middleware/auth');

router.get('/search', auth, groupController.searchGroups);
router.get('/members/:id', auth, groupController.getGroupMembers);
router.post('/', auth, groupController.createGroup);
router.get('/', auth, groupController.getAllGroups);
router.get('/:id', auth, groupController.getGroup);
router.put('/:id', auth, groupController.editGroup);
router.delete('/:id', auth, groupController.deleteGroup);
router.post('/:id/join', auth, groupController.joinGroup);
router.post('/:id/leave', auth, groupController.leaveGroup);
router.post('/:id/add/:userId', auth, groupController.addMember);
router.post('/:id/approve/:userId', auth, groupController.approveMember);
router.delete('/:id/remove/:userId', auth, groupController.removeMember);

module.exports = router;