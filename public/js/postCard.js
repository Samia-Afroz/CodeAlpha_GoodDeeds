/* =========================================================
   postCard.js — renders a post card and handles all of its
   interactions (like, comments, edit, delete, likes list,
   image lightbox) via event delegation.
   Requires api.js + ui.js.
   ========================================================= */

function postHTML(post) {
  const a = post.author || {};
  const profileUrl = `/profile.html?u=${encodeURIComponent(a.username || '')}`;
  const edited = new Date(post.updatedAt) - new Date(post.createdAt) > 5000;

  return `
  <article class="card post-card" data-post-id="${post._id}">
    <header class="post-header">
      <a href="${profileUrl}"><img class="avatar" src="${escapeHTML(avatarSrc(a))}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" /></a>
      <div class="post-author">
        <a class="name" href="${profileUrl}">${escapeHTML(a.name || 'Unknown')}</a>
        <div class="post-meta">
          @${escapeHTML(a.username || '')} ·
          <a href="/post.html?id=${post._id}" class="muted" title="${new Date(post.createdAt).toLocaleString()}">${timeAgo(post.createdAt)}</a>
          ${edited ? ' · edited' : ''}
        </div>
      </div>
      ${post.isOwner ? `
      <div class="post-menu">
        <button type="button" data-action="menu" aria-label="Post options">${ICONS.dots}</button>
        <div class="dropdown">
          <button type="button" data-action="edit">${ICONS.edit} Edit</button>
          <button type="button" data-action="delete" style="color:var(--danger)">${ICONS.trash} Delete</button>
        </div>
      </div>` : ''}
    </header>

    <div class="post-body">
      <span class="chip" data-cat="${escapeHTML(post.category)}">${categoryEmoji(post.category)} ${escapeHTML(post.category)}</span>
      <p class="post-text">${escapeHTML(post.text)}</p>
    </div>

    ${post.image ? `<img class="post-image" src="${escapeHTML(post.image)}" alt="Good deed photo" loading="lazy" data-action="lightbox" onerror="this.remove()" />` : ''}

    <div class="post-stats">
      <button type="button" data-action="likes"><span data-likes-count>${post.likesCount}</span> ${post.likesCount === 1 ? 'like' : 'likes'}</button>
      <button type="button" data-action="comments"><span data-comments-count>${post.commentsCount}</span> comments</button>
    </div>

    <div class="post-actions">
      <button type="button" class="post-action ${post.isLiked ? 'liked' : ''}" data-action="like">${ICONS.heart} <span>${post.isLiked ? 'Liked' : 'Like'}</span></button>
      <button type="button" class="post-action" data-action="comments">${ICONS.comment} <span>Comment</span></button>
      <button type="button" class="post-action" data-action="share">${ICONS.share} <span>Share</span></button>
    </div>

    <section class="comments hidden" data-comments></section>
  </article>`;
}

function commentHTML(c) {
  const a = c.author || {};
  return `
  <div class="comment" data-comment-id="${c._id}">
    <a href="/profile.html?u=${encodeURIComponent(a.username || '')}"><img class="avatar avatar-sm" src="${escapeHTML(avatarSrc(a))}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" /></a>
    <div style="flex:1;min-width:0">
      <div class="comment-bubble">
        <a class="name" href="/profile.html?u=${encodeURIComponent(a.username || '')}">${escapeHTML(a.name || 'Unknown')}</a>
        <p>${escapeHTML(c.text)}</p>
      </div>
      <div class="comment-foot">
        <span>${timeAgo(c.createdAt)}</span>
        ${c.canDelete ? '<button type="button" data-action="delete-comment">Delete</button>' : ''}
      </div>
    </div>
  </div>`;
}

async function loadComments(card) {
  const section = card.querySelector('[data-comments]');
  const me = Auth.getUser() || {};
  section.innerHTML = '<div class="spinner" style="margin:1rem auto"></div>';
  try {
    const { comments } = await api.get(`/posts/${card.dataset.postId}/comments`);
    section.innerHTML = `
      <div data-comment-list>${comments.length ? comments.map(commentHTML).join('') : '<p class="muted small" data-no-comments style="margin-bottom:.8rem">No comments yet — be the first to cheer them on! 🎉</p>'}</div>
      <form class="comment-form" data-comment-form>
        <img class="avatar avatar-sm" src="${escapeHTML(avatarSrc(me))}" alt="" onerror="this.src='${DEFAULT_AVATAR}'" />
        <input class="input" name="text" maxlength="500" placeholder="Write a kind comment..." autocomplete="off" required />
        <button class="btn btn-primary btn-sm" type="submit">Post</button>
      </form>`;
    section.dataset.loaded = 'true';
  } catch (err) {
    section.innerHTML = `<div class="form-error">${escapeHTML(err.message)}</div>`;
  }
}

function updateCount(card, selector, value, singular, plural) {
  const el = card.querySelector(selector);
  if (!el) return;
  el.textContent = value;
  if (singular) el.parentElement.lastChild.textContent = ` ${value === 1 ? singular : plural}`;
}

function openEditModal(card, post, onUpdated) {
  const modal = openModal({
    title: 'Edit your good deed',
    html: `
      <form data-edit-form>
        <div class="form-error hidden" data-error></div>
        <div class="form-group">
          <label for="edit-text">What did you do?</label>
          <textarea id="edit-text" class="textarea" name="text" maxlength="1000" required>${escapeHTML(post.text)}</textarea>
        </div>
        <div class="form-group">
          <label for="edit-cat">Category</label>
          <select id="edit-cat" class="select" name="category">${categoryOptionsHTML(post.category)}</select>
        </div>
        <div class="form-group">
          <label>Photo</label>
          <div data-current-img>${post.image ? `<div class="image-preview"><img src="${escapeHTML(post.image)}" alt="" /><button type="button" data-remove-img title="Remove image">&times;</button></div>` : '<p class="muted small">No photo attached.</p>'}</div>
          <label class="file-btn" style="margin-top:.6rem">${ICONS.image} ${post.image ? 'Replace photo' : 'Add photo'}
            <input type="file" name="image" accept="image/*" hidden />
          </label>
        </div>
        <div style="display:flex;gap:.6rem;justify-content:flex-end">
          <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
          <button type="submit" class="btn btn-primary">Save changes</button>
        </div>
      </form>`,
  });

  const form = modal.el.querySelector('[data-edit-form]');
  const imgBox = form.querySelector('[data-current-img]');
  const fileInput = form.querySelector('input[type=file]');
  let removeImage = false;

  form.querySelector('[data-cancel]').onclick = modal.close;

  imgBox.addEventListener('click', (e) => {
    if (e.target.closest('[data-remove-img]')) {
      removeImage = true;
      fileInput.value = '';
      imgBox.innerHTML = '<p class="muted small">Photo will be removed.</p>';
    }
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (!file) return;
    removeImage = false;
    imgBox.innerHTML = `<div class="image-preview"><img src="${URL.createObjectURL(file)}" alt="" /><button type="button" data-remove-img>&times;</button></div>`;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]');
    const errBox = form.querySelector('[data-error]');
    errBox.classList.add('hidden');
    btn.disabled = true;
    btn.textContent = 'Saving...';

    const fd = new FormData();
    fd.append('text', form.text.value);
    fd.append('category', form.category.value);
    if (fileInput.files[0]) fd.append('image', fileInput.files[0]);
    if (removeImage) fd.append('removeImage', 'true');

    try {
      const { post: updated } = await api.put(`/posts/${post._id}`, fd);
      modal.close();
      toast('Post updated ✨', 'success');
      onUpdated(updated);
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
      btn.disabled = false;
      btn.textContent = 'Save changes';
    }
  });
}

/**
 * Attach all post interactions to a container.
 * store: Map of postId -> post object (kept up to date for editing).
 * options.onDeleted(postId) optional callback.
 */
function attachPostEvents(container, store, options = {}) {
  container.addEventListener('click', async (e) => {
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const card = actionEl.closest('[data-post-id]');
    if (!card) return;
    const postId = card.dataset.postId;
    const action = actionEl.dataset.action;

    if (action === 'menu') {
      e.stopPropagation();
      actionEl.nextElementSibling.classList.toggle('open');
      return;
    }

    if (action === 'like') {
      actionEl.disabled = true;
      try {
        const { liked, likesCount } = await api.post(`/posts/${postId}/like`);
        actionEl.classList.toggle('liked', liked);
        actionEl.querySelector('span').textContent = liked ? 'Liked' : 'Like';
        updateCount(card, '[data-likes-count]', likesCount, 'like', 'likes');
        const p = store.get(postId);
        if (p) Object.assign(p, { isLiked: liked, likesCount });
      } catch (err) {
        toast(err.message, 'error');
      } finally {
        actionEl.disabled = false;
      }
      return;
    }

    if (action === 'comments') {
      const section = card.querySelector('[data-comments]');
      const opening = section.classList.contains('hidden');
      section.classList.toggle('hidden');
      if (opening) {
        if (!section.dataset.loaded) await loadComments(card);
        const input = section.querySelector('input[name=text]');
        if (input) input.focus();
      }
      return;
    }

    if (action === 'delete-comment') {
      const commentEl = actionEl.closest('[data-comment-id]');
      if (!(await confirmDialog('This comment will be removed permanently.'))) return;
      try {
        const { commentsCount } = await api.del(`/comments/${commentEl.dataset.commentId}`);
        commentEl.remove();
        updateCount(card, '[data-comments-count]', commentsCount);
        toast('Comment deleted', 'success');
      } catch (err) {
        toast(err.message, 'error');
      }
      return;
    }

    if (action === 'likes') {
      showUserListModal('Liked by', `/posts/${postId}/likes`);
      return;
    }

    if (action === 'share') {
      const url = `${window.location.origin}/post.html?id=${postId}`;
      try {
        await navigator.clipboard.writeText(url);
        toast('Link copied to clipboard 🔗', 'success');
      } catch {
        window.prompt('Copy this link:', url);
      }
      return;
    }

    if (action === 'lightbox') {
      openLightbox(actionEl.src);
      return;
    }

    if (action === 'edit') {
      actionEl.closest('.dropdown').classList.remove('open');
      const post = store.get(postId);
      if (!post) return;
      openEditModal(card, post, (updated) => {
        store.set(postId, updated);
        const wasOpen = !card.querySelector('[data-comments]').classList.contains('hidden');
        card.outerHTML = postHTML(updated);
        if (wasOpen) {
          const newCard = container.querySelector(`[data-post-id="${postId}"]`);
          newCard.querySelector('[data-action=comments]').click();
        }
      });
      return;
    }

    if (action === 'delete') {
      actionEl.closest('.dropdown').classList.remove('open');
      if (!(await confirmDialog('Your post and all its comments will be deleted permanently.'))) return;
      try {
        await api.del(`/posts/${postId}`);
        store.delete(postId);
        card.style.transition = 'opacity .3s, transform .3s';
        card.style.opacity = '0';
        card.style.transform = 'scale(.97)';
        setTimeout(() => card.remove(), 300);
        toast('Post deleted', 'success');
        if (options.onDeleted) options.onDeleted(postId);
      } catch (err) {
        toast(err.message, 'error');
      }
    }
  });

  // Add comment
  container.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-comment-form]');
    if (!form) return;
    e.preventDefault();
    const card = form.closest('[data-post-id]');
    const input = form.querySelector('input[name=text]');
    const text = input.value.trim();
    if (!text) return;
    const btn = form.querySelector('button');
    btn.disabled = true;
    try {
      const { comment, commentsCount } = await api.post(`/posts/${card.dataset.postId}/comments`, { text });
      const list = card.querySelector('[data-comment-list]');
      const empty = list.querySelector('[data-no-comments]');
      if (empty) empty.remove();
      list.insertAdjacentHTML('beforeend', commentHTML(comment));
      updateCount(card, '[data-comments-count]', commentsCount);
      input.value = '';
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      btn.disabled = false;
      input.focus();
    }
  });
}
