module.exports = (sequelize) => {
  const { DataTypes } = require('sequelize');
  return sequelize.define('User', {
    id:{type:DataTypes.INTEGER, primaryKey:true, autoIncrement:true},
    provider: { type: DataTypes.STRING }, // 'github' or 'gitlab'
    providerUserId: { type: DataTypes.STRING, unique:true },
    name: { type: DataTypes.STRING },
    email: { type: DataTypes.STRING },
    githubAccessToken: { type: DataTypes.TEXT }, // nullable
    gitlabAccessToken: { type: DataTypes.TEXT }
  }, { timestamps:true });
};
