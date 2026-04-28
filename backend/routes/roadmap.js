const router = require('express').Router();
const axios  = require('axios');
const auth   = require('../middleware/auth');

// POST /api/roadmap
router.post('/', auth, async (req, res) => {
  try {
    const { goal, level, timeframe } = req.body;
    if (!goal) return res.status(400).json({ error: 'Goal is required' });

    const key = process.env.GEMINI_API_KEY;
    if (!key) return res.json({ roadmap: getMockRoadmap(goal) });

    const prompt = `You are an expert educational roadmap creator. Create a structured learning roadmap for someone who wants to "${goal}".
Their current level: ${level || 'Beginner'}
Available time: ${timeframe || '3 months'}

Return a JSON object with this exact structure:
{
  "title": "Roadmap title",
  "goal": "${goal}",
  "duration": "${timeframe || '3 months'}",
  "phases": [
    {
      "phase": 1,
      "title": "Phase title",
      "duration": "2 weeks",
      "topics": ["topic1", "topic2", "topic3"],
      "resources": ["resource1", "resource2"],
      "milestone": "What you can do after this phase"
    }
  ],
  "tips": ["tip1", "tip2", "tip3"],
  "finalOutcome": "What the learner will be able to do at the end"
}

Create 4-5 phases. Return ONLY valid JSON, no markdown or extra text.`;

    const gemRes = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
      { contents: [{ parts: [{ text: prompt }] }] },
      { timeout: 15000 }
    );

    const text = gemRes.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/```json|```/g, '').trim();
    const roadmap = JSON.parse(cleaned);
    res.json({ roadmap });
  } catch (err) {
    console.error('Roadmap error:', err.message);
    res.json({ roadmap: getMockRoadmap(req.body.goal || 'Programming') });
  }
});

function getMockRoadmap(goal) {
  return {
    title: `Complete Roadmap: ${goal}`,
    goal,
    duration: '3 months',
    phases: [
      { phase: 1, title: 'Foundations', duration: '2 weeks', topics: ['Core concepts', 'Basic terminology', 'Setup environment'], resources: ['Official docs', 'YouTube beginner course'], milestone: 'Understand core concepts and complete first project' },
      { phase: 2, title: 'Core Skills', duration: '4 weeks', topics: ['Main techniques', 'Hands-on projects', 'Problem solving'], resources: ['Intermediate course', 'Practice exercises'], milestone: 'Build 2-3 real projects independently' },
      { phase: 3, title: 'Advanced Topics', duration: '4 weeks', topics: ['Advanced patterns', 'Best practices', 'Optimization'], resources: ['Advanced course', 'Documentation deep-dive'], milestone: 'Tackle complex problems with confidence' },
      { phase: 4, title: 'Portfolio & Jobs', duration: '2 weeks', topics: ['Portfolio project', 'Resume prep', 'Interview skills'], resources: ['Career guides', 'Mock interviews'], milestone: 'Job-ready portfolio and application submitted' },
    ],
    tips: ['Practice daily even for 30 minutes', 'Build projects from day one', 'Join a community and ask questions'],
    finalOutcome: `You will be proficient in ${goal} and ready for real-world application`
  };
}

module.exports = router;
