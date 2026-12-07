/* Single post page: /post.html?id=<postId> — comments open by default */
(async function initPostPage() {
  requireAuth();
  renderAppNav('');

  const container = document.getElementById('post');
  const id = qs('id');
  const store = new Map();

  if (!id) {
    container.innerHTML = '<div class="card empty"><div class="emoji">🤔</div><h3>No post selected</h3></div>';
    return;
  }

  attachPostEvents(container, store, {
    onDeleted: () => setTimeout(() => { window.location.href = '/feed.html'; }, 400),
  });

  try {
    const { post } = await api.get(`/posts/${encodeURIComponent(id)}`);
    store.set(post._id, post);
    document.title = `${post.author.name}: ${post.text.slice(0, 40)}… — GoodDeeds`;
    container.innerHTML = postHTML(post);
    container.querySelector('[data-action=comments]').click(); // open comments
  } catch (err) {
    container.innerHTML = `<div class="card empty"><div class="emoji">🍃</div><h3>Post not found</h3><p>${escapeHTML(err.message)}</p></div>`;
  }
})();
