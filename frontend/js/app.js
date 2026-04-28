/* ═══════════════════════════════════════════════════════════════════════════
   app.js — Main application logic
═══════════════════════════════════════════════════════════════════════════ */

let allVideos     = [];
let savedIds      = new Set();
let currentTopic  = null;
let sidebarOpen   = false;

// ── Init ──────────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
  loadSavedIds();
  // Auto-expand CS category
  document.getElementById('cs-items').style.display = 'block';
  document.getElementById('cs-arrow').classList.add('open');
});

// ── Load saved bookmark IDs ───────────────────────────────────────────────────
function loadSavedIds() {
  const local = localStorage.getItem('xai_bookmarks_ids');
  savedIds = local ? new Set(JSON.parse(local)) : new Set();
}

function persistSavedIds() {
  localStorage.setItem('xai_bookmarks_ids', JSON.stringify([...savedIds]));
}

// ── Section Visibility ────────────────────────────────────────────────────────
function showSection(id) {
  ['heroSection','videosSection','bookmarksSection','progressSection'].forEach(s => {
    const el = document.getElementById(s);
    if (el) el.style.display = 'none';
  });
  const target = document.getElementById(id);
  if (target) target.style.display = 'block';
}

function showHero() {
  showSection('heroSection');
  currentTopic = null;
  clearActiveTopics();
}

// ── Category Toggle ───────────────────────────────────────────────────────────
function toggleCat(id) {
  const items = document.getElementById(`${id}-items`);
  const arrow = document.getElementById(`${id}-arrow`);
  const open  = items.style.display !== 'none';
  items.style.display = open ? 'none' : 'block';
  arrow.classList.toggle('open', !open);
}

function clearActiveTopics() {
  document.querySelectorAll('.topic-btn').forEach(b => b.classList.remove('active'));
}

// ── Load Topic Videos ─────────────────────────────────────────────────────────
async function loadTopic(topic) {
  currentTopic = topic;
  closeSidebar();

  // Update active state
  clearActiveTopics();
  document.querySelectorAll('.topic-btn').forEach(b => {
    if (b.getAttribute('onclick')?.includes(`'${topic}'`)) b.classList.add('active');
  });

  showSection('videosSection');
  setLoading(true);
  clearGrid();

  const label = topicLabel(topic);
  document.getElementById('sectionTitle').textContent = label;
  document.getElementById('sectionSub').textContent   = `Best courses on ${label} — sorted by quality`;

  try {
    const data = await API.getVideos(topic, 12);
    allVideos = data.videos || [];
    renderVideos(allVideos);
    if (data.source === 'mock') showBanner('⚠️ Using sample data. Add your YouTube API key for live content.');
  } catch (e) {
    console.error(e);
    showBanner('Could not fetch videos. Check your API keys.');
    renderVideos([]);
  } finally {
    setLoading(false);
  }
}

// ── Search ────────────────────────────────────────────────────────────────────
function handleSearch(e) {
  if (e.key !== 'Enter') return;
  const q = document.getElementById('globalSearch').value.trim();
  if (!q) return;
  const topicSlug = q.toLowerCase().replace(/\s+/g, '-');
  document.getElementById('sectionTitle').textContent = `Search: "${q}"`;
  loadTopic(topicSlug);
  document.getElementById('globalSearch').value = '';
}

// ── Filters ───────────────────────────────────────────────────────────────────
function applyFilters() {
  const lang = document.getElementById('langFilter').value;
  const diff = document.getElementById('diffFilter').value;
  let filtered = allVideos;
  if (lang) filtered = filtered.filter(v => v.language === lang);
  if (diff) filtered = filtered.filter(v => v.difficulty === diff);
  renderVideos(filtered);
}

// ── Render Videos ─────────────────────────────────────────────────────────────
function renderVideos(videos) {
  const grid  = document.getElementById('videoGrid');
  const empty = document.getElementById('emptyState');
  grid.innerHTML = '';

  if (!videos.length) {
    empty.style.display = 'flex';
    return;
  }
  empty.style.display = 'none';

  videos.forEach((v, i) => {
    const card = buildCard(v, i);
    grid.appendChild(card);
  });
}

function buildCard(v, idx) {
  const isSaved   = savedIds.has(v.id);
  const diffClass = `tag-${(v.difficulty || 'beginner').toLowerCase()}`;
  const scoreStr  = v.score ? `${'★'.repeat(Math.round(v.score / 2))} ${v.score}/10` : '';

  const card = document.createElement('div');
  card.className = 'video-card';
  card.style.animationDelay = `${idx * 0.05}s`;

  card.innerHTML = `
    <div class="card-thumb-wrap">
      <img class="card-thumb" src="${v.thumbnail}" alt="${escHtml(v.title)}" loading="lazy"
           onerror="this.src='https://via.placeholder.com/480x270/111418/00c853?text=No+Thumbnail'" />
      <div class="card-duration">${v.duration?.display || 'N/A'}</div>
      <div class="card-play-overlay" onclick="openVideo('${v.url}','${escHtml(v.id)}','${escHtml(v.title)}','${escHtml(v.topic || '')}')">
        <div class="play-btn">▶</div>
      </div>
    </div>
    <div class="card-body">
      <div class="card-tags">
        <span class="tag tag-lang">${v.language || 'English'}</span>
        <span class="tag ${diffClass}">${v.difficulty || 'Beginner'}</span>
      </div>
      <div class="card-title">${escHtml(v.title)}</div>
      <div class="card-channel">📺 ${escHtml(v.channel || '')}</div>
      ${scoreStr ? `<div class="card-score">${scoreStr}</div>` : ''}
      ${v.aiSummary ? `
        <div class="card-ai">
          <div class="card-ai-label">✨ AI Summary</div>
          ${escHtml(v.aiSummary)}
        </div>` : ''}
      <div class="card-actions">
        <a href="${v.url}" target="_blank" rel="noopener" class="btn-watch">▶ Watch</a>
        <button class="btn-save ${isSaved ? 'saved' : ''}" id="save-${v.id}"
                onclick="toggleSave(event, ${JSON.stringify(v).replace(/"/g,'&quot;')})">
          ${isSaved ? '🔖 Saved' : '＋ Save'}
        </button>
      </div>
    </div>
  `;
  return card;
}

// ── Open Video (track progress) ───────────────────────────────────────────────
async function openVideo(url, id, title, topic) {
  window.open(url, '_blank', 'noopener');
  if (!currentUser) return;
  try {
    await API.saveProgress({ videoId: id, title, topic, watched: true, percent: 100 });
  } catch {}
}

// ── Save / Unsave ─────────────────────────────────────────────────────────────
async function toggleSave(e, video) {
  e.preventDefault(); e.stopPropagation();
  const btn  = document.getElementById(`save-${video.id}`);
  const was  = savedIds.has(video.id);

  if (was) {
    savedIds.delete(video.id);
    btn.textContent = '＋ Save'; btn.classList.remove('saved');
    if (currentUser) { try { await API.delBookmark(video.id); } catch {} }
  } else {
    savedIds.add(video.id);
    btn.textContent = '🔖 Saved'; btn.classList.add('saved');
    if (currentUser) {
      try {
        await API.addBookmark({
          videoId: video.id, title: video.title,
          thumbnail: video.thumbnail, channel: video.channel,
          topic: video.topic, category: currentTopic
        });
      } catch {}
    } else {
      // Store locally for guest
      const local = JSON.parse(localStorage.getItem('xai_bm_data') || '[]');
      local.push(video);
      localStorage.setItem('xai_bm_data', JSON.stringify(local));
    }
  }
  persistSavedIds();
}

// ── View Bookmarks ────────────────────────────────────────────────────────────
async function viewBookmarks() {
  document.getElementById('userMenu').style.display = 'none';
  showSection('bookmarksSection');
  const grid = document.getElementById('bookmarksGrid');
  grid.innerHTML = '<div class="loading-state"><div class="spinner"></div><p>Loading bookmarks...</p></div>';

  let videos = [];
  if (currentUser) {
    try {
      const bms = await API.getBookmarks();
      videos = bms.map(b => ({
        id: b.videoId, title: b.title, thumbnail: b.thumbnail,
        channel: b.channel, topic: b.topic, url: `https://www.youtube.com/watch?v=${b.videoId}`,
        language: 'English', difficulty: 'N/A', duration: { display: '' }
      }));
    } catch {}
  } else {
    videos = JSON.parse(localStorage.getItem('xai_bm_data') || '[]');
  }

  grid.innerHTML = '';
  if (!videos.length) { grid.innerHTML = '<div class="empty-state"><div style="font-size:3rem">🔖</div><p>No saved courses yet.</p></div>'; return; }
  videos.forEach((v, i) => grid.appendChild(buildCard(v, i)));
}

// ── View Progress ─────────────────────────────────────────────────────────────
async function viewProgress() {
  document.getElementById('userMenu').style.display = 'none';
  showSection('progressSection');
  const list = document.getElementById('progressList');
  list.innerHTML = '<div class="loading-state"><div class="spinner"></div></div>';

  if (!currentUser) { list.innerHTML = '<p style="color:var(--text-400);padding:2rem">Login to track progress.</p>'; return; }
  try {
    const items = await API.getProgress();
    if (!items.length) { list.innerHTML = '<div class="empty-state"><div style="font-size:3rem">📈</div><p>No progress tracked yet. Watch some courses!</p></div>'; return; }
    list.innerHTML = items.map(p => `
      <div class="progress-item">
        <div class="progress-title">${escHtml(p.title || p.videoId)}</div>
        <div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${p.percent || 0}%"></div></div>
        <div class="progress-pct">${p.percent || 0}%</div>
        ${p.watched ? '<div class="progress-done">✓ Done</div>' : ''}
      </div>`).join('');
  } catch { list.innerHTML = '<p style="color:var(--danger);padding:1rem">Error loading progress.</p>'; }
}

// ── Roadmap Generator ─────────────────────────────────────────────────────────
async function generateRoadmap() {
  const goal      = document.getElementById('roadmapGoal').value.trim();
  const level     = document.getElementById('roadmapLevel').value;
  const timeframe = document.getElementById('roadmapTime').value;

  if (!goal) { alert('Please enter your learning goal.'); return; }

  const resultEl = document.getElementById('roadmapResult');
  const formEl   = document.querySelector('.roadmap-form');
  resultEl.style.display = 'block';
  resultEl.innerHTML     = '<div class="loading-state"><div class="spinner"></div><p>Generating your personalized roadmap...</p></div>';
  formEl.style.display   = 'none';

  try {
    const { roadmap } = await API.getRoadmap({ goal, level, timeframe });
    resultEl.innerHTML = renderRoadmap(roadmap);
  } catch (e) {
    resultEl.innerHTML = `<p style="color:var(--danger)">Error: ${e.message}</p>
      <button class="btn-primary" onclick="document.querySelector('.roadmap-form').style.display='flex';document.getElementById('roadmapResult').style.display='none'">Try Again</button>`;
  }
}

function renderRoadmap(rm) {
  return `
    <div style="margin-bottom:1.5rem">
      <h3 style="font-size:1.2rem;font-weight:700;margin-bottom:0.25rem">${escHtml(rm.title)}</h3>
      <p style="color:var(--text-400);font-size:0.875rem">⏱ ${rm.duration} • Starting at ${rm.goal}</p>
    </div>
    ${(rm.phases || []).map(p => `
      <div class="roadmap-phase">
        <div class="phase-header">
          <div class="phase-num">${p.phase}</div>
          <div class="phase-title">${escHtml(p.title)}</div>
          <div class="phase-duration">⏱ ${p.duration}</div>
        </div>
        <ul class="phase-topics">
          ${(p.topics || []).map(t => `<li class="phase-topic">${escHtml(t)}</li>`).join('')}
        </ul>
        <div class="phase-milestone">🎯 ${escHtml(p.milestone || '')}</div>
      </div>`).join('')}
    ${rm.tips?.length ? `
      <div class="roadmap-tips">
        <div style="font-weight:600;margin-bottom:0.5rem;color:var(--green-text)">💡 Pro Tips</div>
        ${rm.tips.map(t => `<div class="tip-item">• ${escHtml(t)}</div>`).join('')}
      </div>` : ''}
    <div style="margin-top:1.5rem;padding:1rem;background:var(--green-glow);border-radius:var(--radius);border:1px solid rgba(0,200,83,0.3)">
      <strong style="color:var(--green-text)">🏆 Final Goal:</strong>
      <p style="color:var(--text-200);margin-top:0.25rem;font-size:0.875rem">${escHtml(rm.finalOutcome || '')}</p>
    </div>
    <button class="btn-ghost full-w" style="margin-top:1rem;border-radius:var(--radius)"
      onclick="document.querySelector('.roadmap-form').style.display='flex';document.getElementById('roadmapResult').style.display='none';document.getElementById('roadmapGoal').value=''">
      ← Generate Another Roadmap
    </button>`;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function topicLabel(topic) {
  const map = {
    'ai':'Artificial Intelligence','machine-learning':'Machine Learning',
    'data-science':'Data Science','web-development':'Web Development',
    'programming':'Programming','databases':'Databases',
    'physics':'Physics','chemistry':'Chemistry','biology':'Biology',
    'algebra':'Algebra','calculus':'Calculus','statistics':'Statistics',
    'english':'English','ielts':'IELTS Preparation','spoken-english':'Spoken English',
    'study-skills':'Study Skills','productivity':'Productivity','career-guidance':'Career Guidance',
  };
  return map[topic] || topic.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function escHtml(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function setLoading(show) {
  document.getElementById('loadingState').style.display = show ? 'flex' : 'none';
}

function clearGrid() {
  document.getElementById('videoGrid').innerHTML = '';
  document.getElementById('emptyState').style.display = 'none';
}

let bannerTimer;
function showBanner(msg) {
  let b = document.getElementById('infoBanner');
  if (!b) {
    b = document.createElement('div');
    b.id = 'infoBanner';
    b.style.cssText = `position:fixed;bottom:1.5rem;right:1.5rem;background:var(--bg-700);border:1px solid var(--border);
      color:var(--text-200);padding:0.75rem 1.25rem;border-radius:var(--radius);font-size:0.85rem;
      z-index:999;box-shadow:var(--shadow);max-width:360px;`;
    document.body.appendChild(b);
  }
  b.textContent = msg;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.remove(), 5000);
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebarOpen = !sidebarOpen;
  sidebar.classList.toggle('open', sidebarOpen);
}

function closeSidebar() {
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('open');
    sidebarOpen = false;
  }
}

// Load AI topic by default
window.addEventListener('load', () => {
  // Show hero on load; user clicks to explore
});
