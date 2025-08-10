module.exports = (sequelize) => {
  const { DataTypes } = require('sequelize');
  return sequelize.define('RepoSetting', {
    id:{type:DataTypes.INTEGER, primaryKey:true, autoIncrement:true},
    userId:{type:DataTypes.INTEGER},
    providerRepoId:{type:DataTypes.STRING}, // repo id from provider
    provider:{type:DataTypes.STRING}, // 'github'/'gitlab'
    fullName:{type:DataTypes.STRING}, // owner/repo
    autoReview:{type:DataTypes.BOOLEAN, defaultValue:false},
    linesCount:{type:DataTypes.INTEGER, allowNull:true},
    linesCountUpdatedAt:{type:DataTypes.DATE, allowNull:true}
  }, { timestamps:true });
};
