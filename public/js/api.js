/* =========================================================
   api.js — tiny wrapper around fetch() for the GoodDeeds REST API
   Stores the JWT + current user in localStorage.
   ========================================================= */
const API_BASE = '/api';
const TOKEN_KEY = 'gd_token';
const USER_KEY = 'gd_user';

const Auth = {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },
  getUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },
  setSession(token, user) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
  isLoggedIn() {
    return Boolean(localStorage.getItem(TOKEN_KEY));
  },
  logout() {
    Auth.clear();
    window.location.href = '/login.html';
  },
};

/**
 * Generic request helper.
 * body can be a plain object (sent as JSON) or FormData (for file uploads).
 */
async function apiRequest(method, path, body) {
  const headers = {};
  const token = Auth.getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const options = { method, headers };
  if (body instanceof FormData) {
    options.body = body; // browser sets multipart boundary automatically
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(API_BASE + path, options);
  } catch {
    throw new Error('Cannot reach the server. Is it running?');
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  if (res.status === 401 && token) {
    // Token invalid or expired -> back to login
    Auth.clear();
    if (!/login|register|index|about/.test(window.location.pathname) && window.location.pathname !== '/') {
      window.location.href = '/login.html?expired=1';
    }
  }

  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

const api = {
  get: (path) => apiRequest('GET', path),
  post: (path, body) => apiRequest('POST', path, body),
  put: (path, body) => apiRequest('PUT', path, body),
  del: (path) => apiRequest('DELETE', path),
};
