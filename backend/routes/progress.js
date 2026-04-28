const router   = require('express').Router();
const auth     = require('../middleware/auth');
const Progress = require('../models/Progress');

// GET /api/progress
router.get('/', auth, async (req, res) => {
  try {
    const progress = await Progress.find({ user: req.user.id });
    res.json(progress);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/progress
router.post('/', auth, async (req, res) => {
  try {
    const { videoId, title, topic, watched, percent } = req.body;
    if (!videoId) return res.status(400).json({ error: 'videoId required' });

    const p = await Progress.findOneAndUpdate(
      { user: req.user.id, videoId },
      { user: req.user.id, videoId, title, topic, watched, percent, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json(p);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
