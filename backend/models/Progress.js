const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  videoId:   { type: String, required: true },
  title:     { type: String },
  topic:     { type: String },
  watched:   { type: Boolean, default: false },
  percent:   { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now }
});

progressSchema.index({ user: 1, videoId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
