/* ═══════════════════════════════════════════════════════════════════════════
   api.js — Centralized API calls
═══════════════════════════════════════════════════════════════════════════ */

const API_BASE = '/api';

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('xai_token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(API_BASE + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

const API = {
  // Videos
  getVideos: (topic, limit = 12)  => apiFetch(`/videos?topic=${topic}&limit=${limit}`),
  searchVideos: (q)                => apiFetch(`/videos?topic=${encodeURIComponent(q)}`),

  // Auth
  signup: (body)  => apiFetch('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login:  (body)  => apiFetch('/auth/login',  { method: 'POST', body: JSON.stringify(body) }),
  me:     ()      => apiFetch('/auth/me'),

  // Bookmarks
  getBookmarks: ()     => apiFetch('/bookmarks'),
  addBookmark:  (body) => apiFetch('/bookmarks', { method: 'POST', body: JSON.stringify(body) }),
  delBookmark:  (id)   => apiFetch(`/bookmarks/${id}`, { method: 'DELETE' }),

  // Progress
  getProgress:  ()     => apiFetch('/progress'),
  saveProgress: (body) => apiFetch('/progress', { method: 'POST', body: JSON.stringify(body) }),

  // Roadmap
  getRoadmap: (body) => apiFetch('/roadmap', { method: 'POST', body: JSON.stringify(body) }),
};
