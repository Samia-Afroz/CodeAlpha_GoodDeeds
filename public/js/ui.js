/* =========================================================
   ui.js — shared UI helpers: navbar, toasts, modals, icons,
   formatting, follow buttons, user lists.
   Requires api.js to be loaded first.
   ========================================================= */

const CATEGORIES = [
  { name: 'Charity', emoji: '💝', desc: 'Donations, fundraising & giving' },
  { name: 'Environment', emoji: '🌱', desc: 'Planting, cleaning & protecting nature' },
  { name: 'Helping People', emoji: '🤝', desc: 'Lending a hand to those in need' },
  { name: 'Animal Welfare', emoji: '🐾', desc: 'Rescue, feeding & caring for animals' },
  { name: 'Education', emoji: '📚', desc: 'Teaching, tutoring & sharing books' },
  { name: 'Community Service', emoji: '🏘️', desc: 'Making neighbourhoods better together' },
  { name: 'Random Acts of Kindness', emoji: '✨', desc: 'Little surprises that brighten days' },
];
const categoryEmoji = (name) => (CATEGORIES.find((c) => c.name === name) || {}).emoji || '💚';

const ICONS = {
  logo: '<svg viewBox="0 0 24 24" fill="none" stroke="#1f3a32" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.35-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.65-9.5 9-9.5 9z"/><path d="M12 10v6M9 13h6"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.35-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.65-9.5 9-9.5 9z"/></svg>',
  comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
};

const DEFAULT_AVATAR = '/images/default-avatar.svg';

/* ---------- Formatting ---------- */
function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function avatarSrc(user) {
  return (user && user.avatar) || DEFAULT_AVATAR;
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 45) return 'just now';
  const units = [
    ['year', 31536000], ['month', 2592000], ['week', 604800],
    ['day', 86400], ['hour', 3600], ['minute', 60],
  ];
  for (const [unit, secs] of units) {
    const value = Math.floor(seconds / secs);
    if (value >= 1) return `${value} ${unit}${value > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function qs(name) {
  return new URLSearchParams(window.location.search).get(name);
}

/* ---------- Toasts ---------- */
function toast(message, type = 'info') {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity .3s';
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

/* ---------- Modal ---------- */
function openModal({ title = '', html = '', className = '' } = {}) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal ${className}" role="dialog" aria-modal="true">
      <div class="modal-head"><h3>${escapeHTML(title)}</h3><button class="modal-close" aria-label="Close">&times;</button></div>
      <div class="modal-body">${html}</div>
    </div>`;
  document.body.appendChild(backdrop);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => backdrop.classList.add('open'));

  const close = () => {
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    setTimeout(() => backdrop.remove(), 250);
  };
  const onKey = (e) => e.key === 'Escape' && close();
  document.addEventListener('keydown', onKey);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop || e.target.closest('.modal-close')) close();
  });

  return { el: backdrop.querySelector('.modal-body'), close };
}

function openLightbox(src) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop open lightbox';
  backdrop.innerHTML = `<img src="${escapeHTML(src)}" alt="Post image" />`;
  backdrop.addEventListener('click', () => backdrop.remove());
  document.body.appendChild(backdrop);
}

function confirmDialog(message, confirmText = 'Delete') {
  return new Promise((resolve) => {
    const modal = openModal({
      title: 'Are you sure?',
      html: `<p class="muted" style="margin-bottom:1.25rem">${escapeHTML(message)}</p>
        <div style="display:flex;gap:.6rem;justify-content:flex-end">
          <button class="btn btn-ghost" data-no>Cancel</button>
          <button class="btn btn-danger" data-yes>${escapeHTML(confirmText)}</button>
        </div>`,
    });
    modal.el.querySelector('[data-no]').onclick = () => { modal.close(); resolve(false); };
    modal.el.querySelector('[data-yes]').onclick = () => { modal.close(); resolve(true); };
  });
}

/* ---------- Auth guard ---------- */
function requireAuth() {
  if (!Auth.isLoggedIn()) {
    window.location.href = '/login.html';
    throw new Error('Not logged in');
  }
  return Auth.getUser();
}

async function refreshMe() {
  const { user } = await api.get('/auth/me');
  Auth.setUser(user);
  return user;
}

/* ---------- Navbars ---------- */
function logoHTML() {
  return `<a href="/" class="logo"><span class="logo-mark">${ICONS.logo}</span><span class="word">GoodDeeds</span></a>`;
}

function renderPublicNav() {
  const el = document.getElementById('public-nav');
  if (!el) return;
  const loggedIn = Auth.isLoggedIn();
  el.className = 'public-nav';
  el.innerHTML = `
    <div class="container">
      ${logoHTML()}
      <nav>
        <a href="/#features">Features</a>
        <a href="/#categories">Categories</a>
        <a href="/about.html">About</a>
        ${loggedIn
          ? '<a href="/feed.html" class="btn btn-primary btn-sm">Open my feed</a>'
          : '<a href="/login.html" class="btn btn-ghost btn-sm">Log in</a><a href="/register.html" class="btn btn-primary btn-sm">Join free</a>'}
      </nav>
    </div>`;
}

function renderAppNav(active = '') {
  const el = document.getElementById('app-nav');
  if (!el) return;
  const me = Auth.getUser() || {};
  el.className = 'app-nav';
  el.innerHTML = `
    <div class="container">
      ${logoHTML()}
      <form class="nav-search" action="/search.html" method="get" role="search">
        ${ICONS.search}
        <input type="search" name="q" placeholder="Search people or good deeds..." value="${escapeHTML(active === 'search' ? qs('q') || '' : '')}" aria-label="Search" />
      </form>
      <div class="nav-links">
        <a href="/feed.html" class="nav-link ${active === 'feed' ? 'active' : ''}" title="Feed">${ICONS.home}</a>
        <a href="/search.html" class="nav-link ${active === 'search' ? 'active' : ''}" title="Search">${ICONS.search}</a>
        <a href="/notifications.html" class="nav-link ${active === 'notifications' ? 'active' : ''}" title="Notifications">
          ${ICONS.bell}<span class="badge hidden" id="notif-badge"></span>
        </a>
        <div class="nav-profile">
          <button type="button" id="profile-toggle" aria-label="Account menu">
            <img class="avatar avatar-sm" src="${escapeHTML(avatarSrc(me))}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" />
          </button>
          <div class="dropdown" id="profile-dropdown">
            <div style="padding:.6rem .8rem">
              <strong>${escapeHTML(me.name || '')}</strong>
              <div class="muted small">@${escapeHTML(me.username || '')}</div>
            </div>
            <hr />
            <a href="/profile.html?u=${encodeURIComponent(me.username || '')}">${ICONS.user} My profile</a>
            <a href="/edit-profile.html">${ICONS.edit} Edit profile</a>
            <a href="/about.html">${ICONS.info} About GoodDeeds</a>
            <hr />
            <button type="button" id="logout-btn">${ICONS.logout} Log out</button>
          </div>
        </div>
      </div>
    </div>`;

  const dd = el.querySelector('#profile-dropdown');
  el.querySelector('#profile-toggle').addEventListener('click', (e) => {
    e.stopPropagation();
    dd.classList.toggle('open');
  });
  el.querySelector('#logout-btn').addEventListener('click', () => Auth.logout());

  updateNotifBadge();
  setInterval(updateNotifBadge, 30000);
}

async function updateNotifBadge() {
  const badge = document.getElementById('notif-badge');
  if (!badge || !Auth.isLoggedIn()) return;
  try {
    const { count } = await api.get('/notifications/unread-count');
    badge.textContent = count > 99 ? '99+' : count;
    badge.classList.toggle('hidden', count === 0);
  } catch {
    /* ignore */
  }
}

// Close any open dropdown when clicking elsewhere
document.addEventListener('click', (e) => {
  document.querySelectorAll('.dropdown.open').forEach((dd) => {
    if (!dd.parentElement.contains(e.target)) dd.classList.remove('open');
  });
});

/* ---------- Users & follow ---------- */
function followButtonHTML(user, size = 'btn-sm') {
  if (user.isMe) return '';
  return user.isFollowing
    ? `<button class="btn btn-following ${size}" data-follow="${user._id}" data-following="true">Following</button>`
    : `<button class="btn btn-primary ${size}" data-follow="${user._id}" data-following="false">Follow</button>`;
}

function userItemHTML(user) {
  return `
    <div class="user-item">
      <a href="/profile.html?u=${encodeURIComponent(user.username)}">
        <img class="avatar" src="${escapeHTML(avatarSrc(user))}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" />
      </a>
      <div class="info">
        <a href="/profile.html?u=${encodeURIComponent(user.username)}">${escapeHTML(user.name)}</a>
        <span>@${escapeHTML(user.username)}${user.bio ? ` · ${escapeHTML(user.bio)}` : ''}</span>
      </div>
      ${followButtonHTML(user)}
    </div>`;
}

/**
 * Event delegation for every [data-follow] button inside container.
 * onChange(userId, following, followersCount) is optional.
 */
function bindFollowButtons(container, onChange) {
  container.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-follow]');
    if (!btn) return;
    e.preventDefault();
    btn.disabled = true;
    try {
      const data = await api.post(`/users/${btn.dataset.follow}/follow`);
      // Update every button for this user on the page
      document.querySelectorAll(`[data-follow="${btn.dataset.follow}"]`).forEach((b) => {
        b.dataset.following = String(data.following);
        b.textContent = data.following ? 'Following' : 'Follow';
        b.classList.toggle('btn-following', data.following);
        b.classList.toggle('btn-primary', !data.following);
      });
      toast(data.following ? 'You are now following them 💚' : 'Unfollowed', 'success');
      refreshMe().catch(() => {});
      if (onChange) onChange(btn.dataset.follow, data.following, data.followersCount);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  });
}

// Follow-button hover text: "Following" -> "Unfollow"
document.addEventListener('mouseover', (e) => {
  const b = e.target.closest('[data-following="true"]');
  if (b) b.textContent = 'Unfollow';
});
document.addEventListener('mouseout', (e) => {
  const b = e.target.closest('[data-following="true"]');
  if (b) b.textContent = 'Following';
});

async function showUserListModal(title, path) {
  const modal = openModal({ title, html: '<div class="spinner"></div>' });
  try {
    const { users } = await api.get(path);
    modal.el.innerHTML = users.length
      ? users.map(userItemHTML).join('')
      : '<div class="empty"><div class="emoji">🌱</div><p>Nobody here yet.</p></div>';
    bindFollowButtons(modal.el);
  } catch (err) {
    modal.el.innerHTML = `<div class="form-error">${escapeHTML(err.message)}</div>`;
  }
}

/* ---------- Category select options ---------- */
function categoryOptionsHTML(selected = '') {
  return CATEGORIES.map(
    (c) => `<option value="${c.name}" ${c.name === selected ? 'selected' : ''}>${c.emoji} ${c.name}</option>`
  ).join('');
}

/* Image <img> fallback for landing/about photos that may be missing */
function markMissing(img) {
  img.classList.add('img-missing');
}
