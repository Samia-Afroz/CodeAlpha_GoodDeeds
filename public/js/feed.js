/* Feed page: composer, feed tabs, category filter, infinite "load more", suggestions */
(async function initFeed() {
  requireAuth();
  renderAppNav('feed');
  document.getElementById('year').textContent = new Date().getFullYear();

  const TIPS = [
    'Carry a reusable bottle and refill water bowls for street animals on hot days.',
    'Donate books you have finished reading to a local school or library.',
    'Compliment a stranger today — it costs nothing and can make their week.',
    'Pick up five pieces of litter on your next walk.',
    'Teach someone a skill you know, even for 15 minutes.',
    'Check in on an elderly neighbour and ask if they need anything.',
    'Share a meal with someone who might be eating alone.',
  ];
  document.getElementById('tip').textContent = TIPS[Math.floor(Math.random() * TIPS.length)];

  const state = {
    feed: 'all',
    category: qs('category') || '',
    page: 1,
    loading: false,
    hasMore: true,
  };
  const store = new Map(); // postId -> post
  const postsEl = document.getElementById('posts');
  const loader = document.getElementById('loader');
  const loadMoreBtn = document.getElementById('load-more');

  /* ---------- Current user ---------- */
  let me = Auth.getUser();
  try {
    me = await refreshMe();
  } catch {
    /* api.js handles 401 redirects */
  }

  function renderMiniProfile() {
    document.getElementById('mini-profile').innerHTML = `
      <div class="cover"></div>
      <a href="/profile.html?u=${encodeURIComponent(me.username)}"><img class="avatar avatar-lg" src="${escapeHTML(avatarSrc(me))}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" /></a>
      <div class="body">
        <h3>${escapeHTML(me.name)}</h3>
        <p class="muted small">@${escapeHTML(me.username)}</p>
        ${me.bio ? `<p class="small" style="margin-top:.4rem">${escapeHTML(me.bio)}</p>` : ''}
      </div>
      <div class="mini-stats">
        <div><strong>${me.followers ? me.followers.length : 0}</strong><span>Followers</span></div>
        <div><strong>${me.following ? me.following.length : 0}</strong><span>Following</span></div>
      </div>`;
    document.getElementById('composer-avatar').src = avatarSrc(me);
  }
  renderMiniProfile();

  if (qs('welcome')) toast(`Welcome to GoodDeeds, ${me.name.split(' ')[0]}! 🌱`, 'success');

  /* ---------- Category filters ---------- */
  const allCats = [{ name: '', emoji: '🌈', label: 'All causes' }, ...CATEGORIES.map((c) => ({ ...c, label: c.name }))];

  function renderCategories() {
    document.getElementById('category-list').innerHTML = allCats
      .map((c) => `<button class="category-btn ${state.category === c.name ? 'active' : ''}" data-cat="${c.name}"><span class="emoji">${c.emoji}</span>${c.label}</button>`)
      .join('');
    document.getElementById('mobile-cats').innerHTML = allCats
      .map((c) => `<button class="chip ${state.category === c.name ? 'active' : ''}" data-cat="${c.name}">${c.emoji} ${c.label}</button>`)
      .join('');

    const filterEl = document.getElementById('active-filter');
    if (state.category) {
      filterEl.innerHTML = `<span class="chip" data-cat="${escapeHTML(state.category)}">${categoryEmoji(state.category)} Showing: ${escapeHTML(state.category)}
        <button data-cat="" style="margin-left:.35rem;font-weight:800" title="Clear filter">&times;</button></span>`;
      filterEl.classList.remove('hidden');
    } else {
      filterEl.classList.add('hidden');
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn || btn.closest('.post-card') || btn.tagName !== 'BUTTON') return;
    state.category = btn.dataset.cat;
    const url = new URL(window.location);
    if (state.category) url.searchParams.set('category', state.category);
    else url.searchParams.delete('category');
    history.replaceState(null, '', url);
    renderCategories();
    resetAndLoad();
  });

  /* ---------- Feed tabs ---------- */
  document.querySelectorAll('[data-feed]').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-feed]').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      state.feed = tab.dataset.feed;
      resetAndLoad();
    });
  });

  /* ---------- Loading posts ---------- */
  function emptyStateHTML() {
    if (state.feed === 'following') {
      return `<div class="card empty"><div class="emoji">🌱</div><h3>Your following feed is quiet</h3>
        <p>Follow some kind people to see their good deeds here, or switch to “Everyone”.</p></div>`;
    }
    return `<div class="card empty"><div class="emoji">💚</div><h3>No good deeds yet${state.category ? ` in ${escapeHTML(state.category)}` : ''}</h3>
      <p>Be the first to share one — small acts make big changes!</p></div>`;
  }

  async function loadPosts() {
    if (state.loading || !state.hasMore) return;
    state.loading = true;
    loader.classList.remove('hidden');
    loadMoreBtn.classList.add('hidden');

    const params = new URLSearchParams({ feed: state.feed, page: state.page, limit: 10 });
    if (state.category) params.set('category', state.category);

    try {
      const data = await api.get(`/posts?${params}`);
      data.posts.forEach((p) => store.set(p._id, p));
      if (state.page === 1 && data.posts.length === 0) {
        postsEl.innerHTML = emptyStateHTML();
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

  function resetAndLoad() {
    state.page = 1;
    state.hasMore = true;
    store.clear();
    postsEl.innerHTML = '';
    loadPosts();
  }

  loadMoreBtn.addEventListener('click', loadPosts);
  attachPostEvents(postsEl, store, {
    onDeleted: () => {
      if (!postsEl.querySelector('.post-card')) setTimeout(() => { postsEl.innerHTML = emptyStateHTML(); }, 350);
    },
  });

  /* ---------- Composer ---------- */
  const composer = document.getElementById('composer');
  const textEl = document.getElementById('composer-text');
  const imageInput = document.getElementById('composer-image');
  const preview = document.getElementById('composer-preview');
  const catSelect = document.getElementById('composer-category');
  const errBox = document.getElementById('composer-error');
  const countEl = document.getElementById('composer-count');

  catSelect.innerHTML = `<option value="">Choose a cause…</option>${categoryOptionsHTML(state.category)}`;

  textEl.addEventListener('input', () => {
    countEl.textContent = `${textEl.value.length}/1000`;
  });

  imageInput.addEventListener('change', () => {
    const file = imageInput.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast('Image is too large (max 5 MB)', 'error');
      imageInput.value = '';
      return;
    }
    preview.querySelector('img').src = URL.createObjectURL(file);
    preview.classList.remove('hidden');
  });

  document.getElementById('composer-remove-img').addEventListener('click', () => {
    imageInput.value = '';
    preview.classList.add('hidden');
  });

  composer.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.classList.add('hidden');
    const text = textEl.value.trim();
    if (!text) {
      errBox.textContent = 'Please write something about your good deed.';
      errBox.classList.remove('hidden');
      return;
    }
    if (!catSelect.value) {
      errBox.textContent = 'Please choose a cause for your post.';
      errBox.classList.remove('hidden');
      return;
    }

    const btn = composer.querySelector('[type=submit]');
    btn.disabled = true;
    btn.textContent = 'Sharing...';

    const fd = new FormData();
    fd.append('text', text);
    fd.append('category', catSelect.value);
    if (imageInput.files[0]) fd.append('image', imageInput.files[0]);

    try {
      const { post } = await api.post('/posts', fd);
      store.set(post._id, post);
      const empty = postsEl.querySelector('.empty');
      if (empty) empty.remove();
      postsEl.insertAdjacentHTML('afterbegin', postHTML(post));
      composer.reset();
      preview.classList.add('hidden');
      countEl.textContent = '0/1000';
      toast('Your good deed is live! 🎉', 'success');
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Share deed';
    }
  });

  /* ---------- Suggestions ---------- */
  async function loadSuggestions() {
    const box = document.getElementById('suggestions');
    try {
      const { users } = await api.get('/users/suggestions');
      box.innerHTML = users.length
        ? users.map(userItemHTML).join('')
        : '<p class="muted small">You are following everyone. Wow! 🎉</p>';
    } catch {
      box.innerHTML = '<p class="muted small">Could not load suggestions.</p>';
    }
  }
  bindFollowButtons(document.getElementById('suggestions'), async () => {
    me = Auth.getUser();
    try { me = await refreshMe(); } catch { /* ignore */ }
    renderMiniProfile();
    if (state.feed === 'following') resetAndLoad();
  });

  renderCategories();
  loadPosts();
  loadSuggestions();
})();
