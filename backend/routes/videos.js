const router = require('express').Router();
const axios  = require('axios');

// ── Category → Search Term Map ───────────────────────────────────────────────
const TOPIC_MAP = {
  // Computer Science
  'ai':             'artificial intelligence full course lecture',
  'machine-learning':'machine learning full course tutorial',
  'data-science':   'data science complete course',
  'web-development':'web development full course 2024',
  'programming':    'programming tutorial complete beginner',
  'databases':      'database SQL NoSQL full course',
  // Science
  'physics':        'physics complete course lecture university',
  'chemistry':      'chemistry full course lecture',
  'biology':        'biology complete course tutorial',
  // Mathematics
  'algebra':        'algebra complete course lecture',
  'calculus':       'calculus full course tutorial',
  'statistics':     'statistics complete course lecture',
  // Language
  'english':        'english learning full course',
  'ielts':          'ielts preparation complete course',
  'spoken-english': 'spoken english practice complete course',
  // General
  'study-skills':   'study skills techniques complete guide',
  'productivity':   'productivity skills course tutorial',
  'career-guidance':'career guidance advice complete',
};

// ── Gemini Summary ────────────────────────────────────────────────────────────
async function getAISummary(title, topic) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  try {
    const prompt = `You are an educational content analyzer. Given a YouTube video titled "${title}" about "${topic}", provide a JSON response with exactly these fields:
{
  "summary": "2-3 sentence summary of what this video covers",
  "willLearn": ["point 1", "point 2", "point 3"],
  "difficulty": "Beginner" or "Intermediate" or "Advanced",
  "score": a number from 1-10 rating how valuable this is for learners
}
Return ONLY valid JSON, no markdown.`;

    const res = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
      { contents: [{ parts: [{ text: prompt }] }] },
      { timeout: 8000 }
    );

    const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

// ── Detect Language ───────────────────────────────────────────────────────────
function detectLanguage(title, desc = '') {
  const text = (title + ' ' + desc).toLowerCase();
  if (/urdu|اردو|پاکستان|pakistan/.test(text)) return 'Urdu';
  if (/hindi|हिंदी|हिन्दी|india/.test(text)) return 'Hindi';
  return 'English';
}

// ── GET /api/videos?topic=ai&page=1 ─────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const topic    = (req.query.topic || 'ai').toLowerCase();
    const maxRes   = Math.min(parseInt(req.query.limit) || 12, 15);
    const apiKey   = process.env.YOUTUBE_API_KEY;

    if (!apiKey) {
      return res.json({ videos: getMockVideos(topic), source: 'mock' });
    }

    const searchQuery = TOPIC_MAP[topic] || `${topic} full course tutorial`;

    // Step 1: Search
    const searchRes = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part:          'snippet',
        q:             searchQuery,
        type:          'video',
        videoDuration: 'long',
        order:         'relevance',
        maxResults:    maxRes,
        key:           apiKey,
        relevanceLanguage: 'en',
        safeSearch:    'strict',
      },
      timeout: 10000
    });

    const items = searchRes.data.items || [];
    const ids   = items.map(i => i.id.videoId).join(',');

    // Step 2: Get stats
    const statsRes = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
      params: { part: 'statistics,contentDetails', id: ids, key: apiKey },
      timeout: 10000
    });

    const statsMap = {};
    (statsRes.data.items || []).forEach(v => { statsMap[v.id] = v; });

    // Step 3: Build + enrich
    const videos = await Promise.all(items.map(async (item) => {
      const vid   = item.id.videoId;
      const snip  = item.snippet;
      const stats = statsMap[vid]?.statistics || {};
      const dur   = statsMap[vid]?.contentDetails?.duration || '';

      const base = {
        id:          vid,
        title:       snip.title,
        channel:     snip.channelTitle,
        thumbnail:   snip.thumbnails?.high?.url || snip.thumbnails?.default?.url,
        description: snip.description?.slice(0, 200),
        publishedAt: snip.publishedAt,
        views:       parseInt(stats.viewCount || 0),
        likes:       parseInt(stats.likeCount || 0),
        duration:    parseDuration(dur),
        language:    detectLanguage(snip.title, snip.description),
        topic,
        url:         `https://www.youtube.com/watch?v=${vid}`,
        aiSummary:   null,
      };

      // AI enrichment (async, best-effort)
      const ai = await getAISummary(snip.title, topic).catch(() => null);
      if (ai) {
        base.aiSummary   = ai.summary;
        base.willLearn   = ai.willLearn;
        base.difficulty  = ai.difficulty;
        base.score       = ai.score;
      } else {
        base.difficulty  = guessdifficulty(snip.title);
        base.score       = Math.min(10, Math.round(base.views / 100000) + 5);
      }

      return base;
    }));

    // Filter out shorts (< 5 min) and sort by views
    const filtered = videos
      .filter(v => v.duration.totalMinutes >= 5)
      .sort((a, b) => b.views - a.views);

    res.json({ videos: filtered, total: filtered.length, topic, source: 'youtube' });
  } catch (err) {
    console.error('Videos error:', err.message);
    res.json({ videos: getMockVideos(req.query.topic || 'ai'), source: 'mock', error: err.message });
  }
});

// ── GET /api/videos/search?q=python ─────────────────────────────────────────
router.get('/search', async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json({ error: 'Query required' });
  req.query.topic = q.toLowerCase().replace(/\s+/g, '-');
  return router.handle({ ...req, url: `/?topic=${req.query.topic}` }, res, () => {});
});

// ── Helpers ───────────────────────────────────────────────────────────────────
function parseDuration(iso) {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return { display: 'N/A', totalMinutes: 0 };
  const h = parseInt(match[1] || 0);
  const m = parseInt(match[2] || 0);
  const s = parseInt(match[3] || 0);
  const total = h * 60 + m + Math.round(s / 60);
  return {
    display: h > 0 ? `${h}h ${m}m` : `${m}m`,
    totalMinutes: total
  };
}

function guessdifficulty(title) {
  const t = title.toLowerCase();
  if (/advanced|expert|master|deep dive/.test(t)) return 'Advanced';
  if (/intermediate|mid|professional/.test(t)) return 'Intermediate';
  return 'Beginner';
}

function getMockVideos(topic) {
  const mockData = {
    'ai': [
      { id:'kCc8FmEb1nY', title:'Neural Networks: Zero to Hero - Andrej Karpathy', channel:'Andrej Karpathy', thumbnail:'https://i.ytimg.com/vi/kCc8FmEb1nY/hqdefault.jpg', views:2100000, difficulty:'Intermediate', score:9, language:'English', duration:{display:'1h 56m', totalMinutes:116}, topic, url:'https://www.youtube.com/watch?v=kCc8FmEb1nY', aiSummary:'A ground-up introduction to neural networks and backpropagation, building everything from scratch in Python.', willLearn:['Backpropagation math','Building GPT from scratch','Gradient descent intuition'] },
      { id:'aircAruvnKk', title:'But what is a neural network? | Deep learning', channel:'3Blue1Brown', thumbnail:'https://i.ytimg.com/vi/aircAruvnKk/hqdefault.jpg', views:14000000, difficulty:'Beginner', score:10, language:'English', duration:{display:'19m', totalMinutes:19}, topic, url:'https://www.youtube.com/watch?v=aircAruvnKk', aiSummary:'A beautiful visual explanation of what neural networks are and how they learn from data.', willLearn:['What neurons are','How layers work','Visual intuition for learning'] },
    ],
    'machine-learning': [
      { id:'NWONeJKn6kc', title:'Machine Learning Full Course - Andrew Ng Stanford', channel:'Stanford Online', thumbnail:'https://i.ytimg.com/vi/NWONeJKn6kc/hqdefault.jpg', views:3500000, difficulty:'Intermediate', score:10, language:'English', duration:{display:'11h 30m', totalMinutes:690}, topic, url:'https://www.youtube.com/watch?v=NWONeJKn6kc', aiSummary:'The legendary Andrew Ng ML course covering supervised learning, neural networks, and practical ML.', willLearn:['Linear regression','Neural nets','ML project workflow'] },
    ],
    'python': [
      { id:'_uQrJ0TkZlc', title:'Python Tutorial - Python Full Course for Beginners', channel:'Programming with Mosh', thumbnail:'https://i.ytimg.com/vi/_uQrJ0TkZlc/hqdefault.jpg', views:26000000, difficulty:'Beginner', score:9, language:'English', duration:{display:'6h 14m', totalMinutes:374}, topic, url:'https://www.youtube.com/watch?v=_uQrJ0TkZlc', aiSummary:'Complete beginner Python course covering all fundamentals needed to start programming.', willLearn:['Python syntax','OOP concepts','File handling'] },
    ]
  };
  return mockData[topic] || mockData['ai'];
}

module.exports = router;
