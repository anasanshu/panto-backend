const { RepoSetting } = require('../models');
const provider = require('../services/providerService');
const lineCounter = require('../utils/lineCounter');

exports.listRepos = async (req,res)=>{
  const user = req.user;
  let repos = [];
  if(user.githubAccessToken){
    const gh = await provider.listGitHubRepos(user.githubAccessToken);
    repos.push(...gh.map(r=>({
      provider:'github', providerRepoId:String(r.id), fullName:r.full_name, name:r.name,
      owner:r.owner.login, stars:r.stargazers_count, default_branch:r.default_branch
    })));
  }
  if(user.gitlabAccessToken){
    const gl = await provider.listGitLabRepos(user.gitlabAccessToken);
    repos.push(...gl.map(r=>({
      provider:'gitlab', providerRepoId:String(r.id), fullName:r.path_with_namespace, name:r.name,
      owner:r.namespace?.path || r.namespace?.name, stars:r.star_count, default_branch:r.default_branch || 'master'
    })));
  }

  // attach autoReview from DB
  const settings = await RepoSetting.findAll({ where:{ userId:user.id }});
  const map = new Map(settings.map(s=>[s.fullName, s]));
  const merged = repos.map(r=> ({ ...r, autoReview: (map.get(r.fullName)?.autoReview) || false }));
  res.send(merged);
};

exports.toggleAutoReview = async (req,res)=>{
  const { provider, owner, repo } = req.params;
  const enabled = !!req.body.enabled;
  const fullName = provider === 'github' ? `${owner}/${repo}` : `${owner}/${repo}`; // keep consistent
  let setting = await RepoSetting.findOne({ where:{ userId:req.user.id, fullName }});
  if(!setting){
    setting = await RepoSetting.create({
      userId:req.user.id, provider, fullName, providerRepoId:'', autoReview:enabled
    });
  }else{
    setting.autoReview = enabled; await setting.save();
  }
  res.send({ ok:true, autoReview: setting.autoReview });
};

exports.repoStats = async (req,res)=>{
  const user = req.user;
  const { provider, owner, repo } = req.params;
  let repoInfo;
  let archiveStreamFn;
  let token;
  if(provider === 'github'){
    token = user.githubAccessToken;
    // fetch repo basic info
    const r = await provider.listGitHubRepos(token); // local helper; could call GET /repos/:owner/:repo
    repoInfo = r.find(x => x.full_name.toLowerCase() === `${owner}/${repo}`.toLowerCase());
    archiveStreamFn = () => provider.getGitHubRepoArchiveStream(owner, repo, repoInfo?.default_branch || 'HEAD', token);
  } else {
    token = user.gitlabAccessToken;
    // fetch from gitlab
    const gl = await provider.listGitLabRepos(token);
    repoInfo = gl.find(x => x.path_with_namespace.toLowerCase() === `${owner}/${repo}`.toLowerCase());
    archiveStreamFn = () => provider.getGitLabRepoArchiveStream(repoInfo.id, token, 'tar.gz');
  }

  // autoReview status
  const setting = await RepoSetting.findOne({ where:{ userId:user.id, fullName: provider==='github' ? repoInfo.full_name : repoInfo.path_with_namespace }});
  const autoReview = setting?.autoReview || false;

  // compute or return cached linesCount
  let lines = setting?.linesCount;
  const needsRecount = !lines || (setting.linesCountUpdatedAt && ((Date.now() - new Date(setting.linesCountUpdatedAt)) > 24*60*60*1000));
  if(!lines || needsRecount){
    const stream = await archiveStreamFn();
    lines = await lineCounter.countLinesFromTarGzStream(stream); // heavy operation
    if(setting){
      setting.linesCount = lines; setting.linesCountUpdatedAt = new Date(); await setting.save();
    } else {
      await RepoSetting.create({ userId:user.id, provider, fullName: provider==='github' ? repoInfo.full_name : repoInfo.path_with_namespace, autoReview:false, linesCount:lines, linesCountUpdatedAt:new Date()});
    }
  }

  res.send({
    provider,
    fullName: provider==='github' ? repoInfo.full_name : repoInfo.path_with_namespace,
    stars: repoInfo.stargazers_count ?? repoInfo.star_count,
    default_branch: repoInfo.default_branch || 'master',
    autoReview,
    lines
  });
};
