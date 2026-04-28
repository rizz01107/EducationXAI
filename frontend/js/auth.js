/* ═══════════════════════════════════════════════════════════════════════════
   auth.js — Authentication state management
═══════════════════════════════════════════════════════════════════════════ */

let currentUser = null;

function openAuth()  { document.getElementById('authModal').style.display = 'flex'; }
function closeAuth() { document.getElementById('authModal').style.display = 'none'; }

function switchTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.auth-tab[onclick="switchTab('${tab}')"]`).classList.add('active');
  document.getElementById('loginForm').style.display  = tab === 'login'  ? 'flex' : 'none';
  document.getElementById('signupForm').style.display = tab === 'signup' ? 'flex' : 'none';
  document.getElementById('loginError').textContent  = '';
  document.getElementById('signupError').textContent = '';
}

async function doLogin() {
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl    = document.getElementById('loginError');
  errEl.textContent = '';
  try {
    const data = await API.login({ email, password });
    setAuth(data.token, data.user);
    closeAuth();
  } catch (e) { errEl.textContent = e.message; }
}

async function doSignup() {
  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  const errEl    = document.getElementById('signupError');
  errEl.textContent = '';
  try {
    const data = await API.signup({ name, email, password });
    setAuth(data.token, data.user);
    closeAuth();
  } catch (e) { errEl.textContent = e.message; }
}

function setAuth(token, user) {
  localStorage.setItem('xai_token', token);
  localStorage.setItem('xai_user', JSON.stringify(user));
  currentUser = user;
  updateNavUser();
}

function doLogout() {
  localStorage.removeItem('xai_token');
  localStorage.removeItem('xai_user');
  currentUser = null;
  updateNavUser();
  document.getElementById('userMenu').style.display = 'none';
  showHero();
}

function updateNavUser() {
  const loginBtn  = document.getElementById('loginBtn');
  const userNav   = document.getElementById('navUser');
  const avatar    = document.getElementById('userAvatar');
  const menuName  = document.getElementById('userMenuName');

  if (currentUser) {
    loginBtn.style.display = 'none';
    userNav.style.display  = 'block';
    avatar.textContent     = currentUser.name?.[0]?.toUpperCase() || '?';
    if (menuName) menuName.textContent = currentUser.name || 'User';
  } else {
    loginBtn.style.display = 'block';
    userNav.style.display  = 'none';
  }
}

function toggleUserMenu() {
  if (!currentUser) { openAuth(); return; }
  const menu = document.getElementById('userMenu');
  menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
}

// Close menu on outside click
document.addEventListener('click', e => {
  const menu = document.getElementById('userMenu');
  if (menu && !menu.contains(e.target) && !document.getElementById('navUser').contains(e.target)) {
    menu.style.display = 'none';
  }
});

// Restore session
window.addEventListener('DOMContentLoaded', () => {
  const stored = localStorage.getItem('xai_user');
  if (stored) {
    try { currentUser = JSON.parse(stored); } catch {}
    updateNavUser();
  } else {
    updateNavUser();
  }
});

function openRoadmap() {
  if (!currentUser) { openAuth(); return; }
  document.getElementById('roadmapModal').style.display = 'flex';
  document.getElementById('roadmapResult').style.display = 'none';
  document.querySelector('.roadmap-form').style.display = 'flex';
}
