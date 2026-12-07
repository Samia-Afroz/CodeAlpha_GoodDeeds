/* Profile page: /profile.html?u=<username> */
(async function initProfile() {
  const me = requireAuth();
  renderAppNav('profile');

  const username = (qs('u') || me.username || '').toLowerCase();
  const header = document.getElementById('profile-header');
  const postsEl = document.getElementById('posts');
  const loader = document.getElementById('loader');
  const loadMoreBtn = document.getElementById('load-more');
  const store = new Map();
  const state = { page: 1, hasMore: true, loading: false, category: '' };
  let profile;

  function headerHTML(data) {
    const u = data.user;
    let actions = '';
    if (data.isMe) {
      actions = `<a href="/edit-profile.html" class="btn btn-outline">${ICONS.edit} Edit profile</a>`;
    } else {
      actions = followButtonHTML({ _id: u._id, isFollowing: data.isFollowing }, '');
    }
    return `
      <div class="profile-cover"></div>
      <div class="profile-info">
        <img class="avatar avatar-xl" src="${escapeHTML(avatarSrc(u))}" alt="${escapeHTML(u.name)}" onerror="this.src='${DEFAULT_AVATAR}'" />
        <div class="profile-details">
          <h1>${escapeHTML(u.name)}</h1>
          <div class="handle">@${escapeHTML(u.username)}</div>
          ${u.bio ? `<p class="profile-bio">${escapeHTML(u.bio)}</p>` : (data.isMe ? '<p class="profile-bio muted">Add a bio to tell people what causes you care about.</p>' : '')}
          <div class="profile-meta">
            ${u.location ? `<span>${ICONS.pin} ${escapeHTML(u.location)}</span>` : ''}
            <span>${ICONS.calendar} Joined ${formatDate(u.createdAt)}</span>
          </div>
          <div class="profile-stats">
            <button type="button" disabled style="cursor:default"><strong>${u.postsCount}</strong><span>Good deeds</span></button>
            <button type="button" data-list="followers"><strong id="followers-count">${u.followersCount}</strong><span>Followers</span></button>
            <button type="button" data-list="following"><strong>${u.followingCount}</strong><span>Following</span></button>
          </div>
        </div>
        <div class="profile-actions">${actions}</div>
      </div>`;
  }

  try {
    profile = await api.get(`/users/${encodeURIComponent(username)}`);
  } catch (err) {
    header.innerHTML = `<div class="empty"><div class="emoji">🔍</div><h3>User not found</h3><p>${escapeHTML(err.message)}</p>
      <a href="/feed.html" class="btn btn-primary" style="margin-top:1rem">Back to feed</a></div>`;
    return;
  }

  document.title = `${profile.user.name} (@${profile.user.username}) — GoodDeeds`;
  header.innerHTML = headerHTML(profile);

  header.addEventListener('click', (e) => {
    const listBtn = e.target.closest('[data-list]');
    if (!listBtn) return;
    const type = listBtn.dataset.list;
    showUserListModal(type === 'followers' ? 'Followers' : 'Following', `/users/${profile.user._id}/${type}`);
  });

  bindFollowButtons(header, (id, following, followersCount) => {
    if (id === profile.user._id) document.getElementById('followers-count').textContent = followersCount;
  });

  /* ---------- Category filter for this user's posts ---------- */
  const cats = [{ name: '', emoji: '🌈', label: 'All' }, ...CATEGORIES.map((c) => ({ ...c, label: c.name }))];
  const catsEl = document.getElementById('profile-cats');
  const renderCats = () => {
    catsEl.innerHTML = cats
      .map((c) => `<button class="chip ${state.category === c.name ? 'active' : ''}" data-filter="${c.name}">${c.emoji} ${c.label}</button>`)
      .join('');
  };
  catsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    state.category = b.dataset.filter;
    renderCats();
    reset();
  });
  renderCats();

  /* ---------- Posts ---------- */
  async function loadPosts() {
    if (state.loading || !state.hasMore) return;
    state.loading = true;
    loader.classList.remove('hidden');
    loadMoreBtn.classList.add('hidden');
    const params = new URLSearchParams({ author: profile.user._id, page: state.page, limit: 10 });
    if (state.category) params.set('category', state.category);
    try {
      const data = await api.get(`/posts?${params}`);
      data.posts.forEach((p) => store.set(p._id, p));
      if (state.page === 1 && !data.posts.length) {
        postsEl.innerHTML = `<div class="card empty"><div class="emoji">🌱</div>
          <h3>${profile.isMe ? 'You have not shared any good deeds yet' : 'No good deeds shared yet'}</h3>
          ${profile.isMe ? '<p>Head to your feed and share your first one!</p><a href="/feed.html" class="btn btn-primary" style="margin-top:1rem">Share a deed</a>' : ''}</div>`;
      } else {
        postsEl.insertAdjacentHTML('beforeend', data.posts.map(postHTML).join(''));
      }
      state.hasMore = data.hasMore;
      state.page += 1;
      loadMoreBtn.classList.toggle('hidden', !state.hasMore);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      state.loading = false;
      loader.classList.add('hidden');
    }
  }

  function reset() {
    state.page = 1;
    state.hasMore = true;
    store.clear();
    postsEl.innerHTML = '';
    loadPosts();
  }

  loadMoreBtn.addEventListener('click', loadPosts);
  attachPostEvents(postsEl, store);
  loadPosts();
})();
