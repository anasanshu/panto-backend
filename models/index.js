const { Sequelize } = require('sequelize');
require('dotenv').config();
const sequelize = new Sequelize(process.env.DATABASE_URL, { logging:false });

const User = require('./user.js')(sequelize);
const RepoSetting = require('./repoSetting')(sequelize);

User.hasMany(RepoSetting, { foreignKey:'userId' });
RepoSetting.belongsTo(User, { foreignKey:'userId' });

module.exports = { sequelize, User, RepoSetting };
