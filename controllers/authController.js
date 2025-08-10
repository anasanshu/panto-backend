const axios = require('axios');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const jwtSign = (user) => jwt.sign({ id:user.id }, process.env.JWT_SECRET, { expiresIn:'7d' });

// redirect to GitHub OAuth
exports.githubRedirect = (req,res)=>{
  const url = `https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}&scope=repo%20user&redirect_uri=http://localhost:3000/auth/github/callback`;
  https://github.com/login/oauth/authorize?client_id=Ov23liojWvpzSocR6YH1&scope=repo,user&redirect_uri=http://localhost:3000/auth/github/callback
  res.redirect(url);
};

exports.githubCallback = async (req,res)=>{
  const code = req.query.code;
  const tokenResp = await axios.post('https://github.com/login/oauth/access_token', {
    client_id: process.env.GITHUB_CLIENT_ID,
    client_secret: process.env.GITHUB_CLIENT_SECRET,
    code
  }, { headers:{ Accept:'application/json' }});
  const accessToken = tokenResp.data.access_token;
  // get user
  const me = await axios.get('https://api.github.com/user', { headers:{ Authorization:`token ${accessToken}` }});
  const emails = await axios.get('https://api.github.com/user/emails', { headers:{ Authorization:`token ${accessToken}` }});
  const primaryEmail = emails.data.find(e=>e.primary)?.email || me.data.email;

  // upsert
  let user = await User.findOne({ where:{ providerUserId: String(me.data.id) }});
  if(!user) user = await User.create({
    provider:'github', providerUserId:String(me.data.id),
    name:me.data.name || me.data.login, email:primaryEmail,
    githubAccessToken:accessToken
  });
  else user.githubAccessToken = accessToken, await user.save();

  const token = jwtSign(user);
  // redirect to frontend (or return JSON)
  res.redirect(`http://localhost:3000/auth/success?token=${token}`);
};

// GitLab flow is analogous: authorize URL -> token exchange POST to https://gitlab.com/oauth/token -> GET /api/v4/user
