/* =========================================================================
   SHARED API HELPER
   Centralizes all fetch() calls to the backend and handles the auth token.
   ========================================================================= */

// Since the backend also serves the frontend (same origin), a relative
// path works both locally and once deployed. If you ever split them onto
// different domains, change this to your backend's full URL.
const API_BASE = '/api';

const Auth = {
  getToken() {
    return localStorage.getItem('token');
  },
  getUser() {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  },
  setSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  isLoggedIn() {
    return !!this.getToken();
  },
};

/**
 * Wrapper around fetch() that adds the JSON content type, attaches the
 * auth token if present, and throws a readable error on failure.
 */
async function apiRequest(endpoint, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = Auth.getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }

  return data;
}

/* ----------------------------- Toast helper ----------------------------- */
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = type === 'error' ? 'error visible' : 'visible';
  setTimeout(() => {
    toast.classList.remove('visible');
  }, 2800);
}

/* ------------------------- Navbar cart count sync ------------------------ */
async function refreshCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;

  if (!Auth.isLoggedIn()) {
    badge.textContent = '0';
    return;
  }

  try {
    const cart = await apiRequest('/cart');
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = count;
  } catch (error) {
    badge.textContent = '0';
  }
}

/* ------------------------- Shared navbar auth state ----------------------- */
function updateNavAuthUI() {
  const loginLink = document.getElementById('nav-login-link');
  const logoutBtn = document.getElementById('nav-logout-btn');
  const userGreeting = document.getElementById('nav-user-greeting');
  const user = Auth.getUser();

  if (Auth.isLoggedIn() && user) {
    if (loginLink) loginLink.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'inline-flex';
    if (userGreeting) {
      userGreeting.style.display = 'inline';
      userGreeting.textContent = `Hi, ${user.name.split(' ')[0]}`;
    }
  } else {
    if (loginLink) loginLink.style.display = 'inline';
    if (logoutBtn) logoutBtn.style.display = 'none';
    if (userGreeting) userGreeting.style.display = 'none';
  }
}

function handleLogout() {
  Auth.clearSession();
  showToast('Logged out successfully.');
  setTimeout(() => (window.location.href = 'index.html'), 600);
}

document.addEventListener('DOMContentLoaded', () => {
  updateNavAuthUI();
  refreshCartBadge();

  const logoutBtn = document.getElementById('nav-logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
});
