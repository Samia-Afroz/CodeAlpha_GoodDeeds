/* Notifications page */
(async function initNotifications() {
  requireAuth();
  renderAppNav('notifications');

  const list = document.getElementById('notifications');

  const ICON = { like: '❤️', comment: '💬', follow: '🌱' };
  const TEXT = {
    like: 'liked your good deed',
    comment: 'commented on your good deed',
    follow: 'started following you',
  };

  function linkFor(n) {
    return n.type === 'follow' || !n.post
      ? `/profile.html?u=${encodeURIComponent(n.sender.username)}`
      : `/post.html?id=${n.post._id}`;
  }

  function itemHTML(n) {
    return `
      <div class="notif ${n.read ? '' : 'unread'}" data-id="${n._id}" data-href="${linkFor(n)}">
        <img class="avatar" src="${escapeHTML(avatarSrc(n.sender))}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" />
        <span class="icon ${n.type}">${ICON[n.type]}</span>
        <div class="text">
          <p><strong>${escapeHTML(n.sender.name)}</strong> ${TEXT[n.type]}</p>
          ${n.post && n.post.text ? `<div class="snippet">“${escapeHTML(n.post.text)}”</div>` : ''}
          <div class="muted small">${timeAgo(n.createdAt)}</div>
        </div>
        ${n.post && n.post.image ? `<img class="notif-thumb" src="${escapeHTML(n.post.image)}" alt="" onerror="this.remove()" />` : ''}
        ${n.read ? '' : '<span class="dot" title="Unread"></span>'}
      </div>`;
  }

  async function load() {
    try {
      const { notifications } = await api.get('/notifications');
      list.innerHTML = notifications.length
        ? notifications.map(itemHTML).join('')
        : '<div class="empty"><div class="emoji">🔕</div><h3>No notifications yet</h3><p>When people like, comment on or follow you, you will see it here.</p></div>';
    } catch (err) {
      list.innerHTML = `<div class="form-error">${escapeHTML(err.message)}</div>`;
    }
  }

  list.addEventListener('click', async (e) => {
    const item = e.target.closest('.notif');
    if (!item) return;
    if (item.classList.contains('unread')) {
      try { await api.put(`/notifications/${item.dataset.id}/read`); } catch { /* ignore */ }
    }
    window.location.href = item.dataset.href;
  });

  document.getElementById('mark-all').addEventListener('click', async () => {
    try {
      await api.put('/notifications/read-all');
      list.querySelectorAll('.notif.unread').forEach((n) => {
        n.classList.remove('unread');
        const dot = n.querySelector('.dot');
        if (dot) dot.remove();
      });
      updateNotifBadge();
      toast('All caught up ✨', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  load();
})();
