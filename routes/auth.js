const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/authController');

router.get('/github', ctrl.githubRedirect);
router.get('/github/callback', ctrl.githubCallback);

// router.get('/gitlab', ctrl.gitlabRedirect);
// router.get('/gitlab/callback', ctrl.gitlabCallback);

module.exports = router;
