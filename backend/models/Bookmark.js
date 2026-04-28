const mongoose = require('mongoose');

const bookmarkSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  videoId:   { type: String, required: true },
  title:     { type: String, required: true },
  thumbnail: { type: String },
  channel:   { type: String },
  topic:     { type: String },
  category:  { type: String },
  savedAt:   { type: Date, default: Date.now }
});

bookmarkSchema.index({ user: 1, videoId: 1 }, { unique: true });

module.exports = mongoose.model('Bookmark', bookmarkSchema);
