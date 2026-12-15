const router   = require('express').Router();
const auth     = require('../middleware/auth');
const Progress = require('../models/Progress');
const { parseProgressInput } = require('../utils/validation');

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
    const { value, error } = parseProgressInput(req.body);
    if (error) return res.status(400).json({ error });
    const { videoId, title, topic, watched, percent } = value;

    const p = await Progress.findOneAndUpdate(
      { user: req.user.id, videoId },
      { user: req.user.id, videoId, title, topic, watched, percent, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json(p);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
