const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/repoController');

router.use(auth);
router.get('/', ctrl.listRepos); // GET /api/repos
router.patch('/:provider/:owner/:repo/auto-review', ctrl.toggleAutoReview);
router.get('/:provider/:owner/:repo/stats', ctrl.repoStats);

module.exports = router;
