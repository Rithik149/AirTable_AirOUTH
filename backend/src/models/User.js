const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
  airtableUserId: String,
  name: String,
  email: String,
  accessToken: String,
  refreshToken: String,
  tokenExpiresAt: Date,
  lastLoginAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
