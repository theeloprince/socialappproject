const express = require('express');
const router = express.Router();
const postController = require('../controllers/PostController');
const auth = require('../middleware/auth');

router.post('/', auth, postController.createPost);
router.get('/feed', auth, postController.getFeed);
router.get('/my-posts', auth, postController.getMyPosts);
router.get('/my-stats', auth, postController.getMyPostStats);
router.get('/search', auth, postController.searchPosts);
router.put('/:id', auth, postController.updatePost);
router.delete('/:id', auth, postController.deletePost);
router.post('/:id/like', auth, postController.likePost);
router.post('/:id/comment', auth, postController.addComment);

module.exports = router;