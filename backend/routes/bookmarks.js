const router   = require('express').Router();
const auth     = require('../middleware/auth');
const Bookmark = require('../models/Bookmark');

// GET /api/bookmarks
router.get('/', auth, async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user.id }).sort('-savedAt');
    res.json(bookmarks);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/bookmarks
router.post('/', auth, async (req, res) => {
  try {
    const { videoId, title, thumbnail, channel, topic, category } = req.body;
    if (!videoId || !title) return res.status(400).json({ error: 'videoId and title required' });

    const bm = await Bookmark.findOneAndUpdate(
      { user: req.user.id, videoId },
      { user: req.user.id, videoId, title, thumbnail, channel, topic, category, savedAt: new Date() },
      { upsert: true, new: true }
    );
    res.status(201).json(bm);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/bookmarks/:videoId
router.delete('/:videoId', auth, async (req, res) => {
  try {
    await Bookmark.findOneAndDelete({ user: req.user.id, videoId: req.params.videoId });
    res.json({ message: 'Removed' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
