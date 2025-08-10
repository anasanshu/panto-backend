const jwt = require('jsonwebtoken');
const { User } = require('../models');

module.exports = async (req,res,next)=>{
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).send({error:'no token'});
  const token = auth.replace('Bearer ','');
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.id);
    if(!user) return res.status(401).send({error:'invalid user'});
    req.user = user;
    next();
  }catch(e){ return res.status(401).send({error:'invalid token'}); }
};
