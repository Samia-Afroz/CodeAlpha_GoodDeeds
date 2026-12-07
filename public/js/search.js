/* Search page: people + posts, with category filter for posts */
(function initSearch() {
  requireAuth();
  renderAppNav('search');

  const form = document.getElementById('search-form');
  const input = document.getElementById('search-input');
  const peopleEl = document.getElementById('people-results');
  const postsEl = document.getElementById('post-results');
  const catsEl = document.getElementById('search-cats');
  const loadMoreBtn = document.getElementById('load-more');
  const store = new Map();

  const state = {
    q: qs('q') || '',
    tab: qs('tab') === 'posts' ? 'posts' : 'people',
    category: qs('category') || '',
    page: 1,
    hasMore: false,
  };
  input.value = state.q;

  function syncUrl() {
    const url = new URL(window.location);
    url.search = '';
    if (state.q) url.searchParams.set('q', state.q);
    if (state.tab === 'posts') url.searchParams.set('tab', 'posts');
    if (state.category) url.searchParams.set('category', state.category);
    history.replaceState(null, '', url);
  }

  /* ---------- People ---------- */
  async function searchPeople() {
    if (!state.q) {
      peopleEl.innerHTML = '<div class="empty"><div class="emoji">🙋</div><h3>Find kind people</h3><p>Search by name or username.</p></div>';
      return;
    }
    peopleEl.innerHTML = '<div class="spinner"></div>';
    try {
      const { users } = await api.get(`/users/search?q=${encodeURIComponent(state.q)}`);
      peopleEl.innerHTML = users.length
        ? users.map(userItemHTML).join('')
        : `<div class="empty"><div class="emoji">🍃</div><h3>No people found</h3><p>Nobody matches “${escapeHTML(state.q)}”.</p></div>`;
    } catch (err) {
      peopleEl.innerHTML = `<div class="form-error">${escapeHTML(err.message)}</div>`;
    }
  }
  bindFollowButtons(peopleEl);

  /* ---------- Posts ---------- */
  async function searchPosts(reset = true) {
    if (reset) {
      state.page = 1;
      store.clear();
      postsEl.innerHTML = '<div class="spinner"></div>';
    }
    loadMoreBtn.classList.add('hidden');
    const params = new URLSearchParams({ page: state.page, limit: 10 });
    if (state.q) params.set('q', state.q);
    if (state.category) params.set('category', state.category);
    try {
      const data = await api.get(`/posts?${params}`);
      data.posts.forEach((p) => store.set(p._id, p));
      if (reset) postsEl.innerHTML = '';
      if (reset && !data.posts.length) {
        postsEl.innerHTML = '<div class="card empty"><div class="emoji">🍃</div><h3>No good deeds found</h3><p>Try a different word or cause.</p></div>';
      } else {
        postsEl.insertAdjacentHTML('beforeend', data.posts.map(postHTML).join(''));
      }
      state.hasMore = data.hasMore;
      state.page += 1;
      loadMoreBtn.classList.toggle('hidden', !state.hasMore);
    } catch (err) {
      postsEl.innerHTML = `<div class="form-error">${escapeHTML(err.message)}</div>`;
    }
  }
  attachPostEvents(postsEl, store);
  loadMoreBtn.addEventListener('click', () => searchPosts(false));

  /* ---------- Category chips (posts tab) ---------- */
  const cats = [{ name: '', emoji: '🌈', label: 'All causes' }, ...CATEGORIES.map((c) => ({ ...c, label: c.name }))];
  function renderCats() {
    catsEl.innerHTML = cats
      .map((c) => `<button class="chip ${state.category === c.name ? 'active' : ''}" data-filter="${c.name}">${c.emoji} ${c.label}</button>`)
      .join('');
  }
  catsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    state.category = b.dataset.filter;
    renderCats();
    syncUrl();
    searchPosts();
  });

  /* ---------- Tabs ---------- */
  function showTab() {
    document.querySelectorAll('[data-tab]').forEach((t) => t.classList.toggle('active', t.dataset.tab === state.tab));
    const posts = state.tab === 'posts';
    peopleEl.classList.toggle('hidden', posts);
    postsEl.classList.toggle('hidden', !posts);
    catsEl.classList.toggle('hidden', !posts);
    loadMoreBtn.classList.toggle('hidden', !posts || !state.hasMore);
  }
  document.querySelectorAll('[data-tab]').forEach((t) => {
    t.addEventListener('click', () => {
      state.tab = t.dataset.tab;
      syncUrl();
      showTab();
      if (state.tab === 'posts') searchPosts();
      else searchPeople();
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    state.q = input.value.trim();
    syncUrl();
    if (state.tab === 'posts') searchPosts();
    else searchPeople();
  });

  renderCats();
  showTab();
  if (state.tab === 'posts') searchPosts();
  else searchPeople();
})();
