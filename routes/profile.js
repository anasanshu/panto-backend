const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { RepoSetting } = require('../models');

router.get('/', auth, async (req,res)=>{
  const user = req.user;
  const totalRepos = await /* best-effort: count repos from providers */ (async ()=>{
    let c = 0;
    if(user.githubAccessToken){
      const gh = require('../services/providerService').listGitHubRepos;
      const r = await gh(user.githubAccessToken); c += r.length;
    }
    if(user.gitlabAccessToken){
      const gl = require('../services/providerService').listGitLabRepos;
      const r = await gl(user.gitlabAccessToken); c += r.length;
    }
    return c;
  })();

  const autoCount = await RepoSetting.count({ where:{ userId:user.id, autoReview:true }});
  res.send({
    name:user.name, email:user.email,
    totalRepos, autoReviewEnabledCount:autoCount
  });
});

module.exports = router;
