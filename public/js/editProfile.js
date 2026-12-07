/* Edit profile page */
(async function initEditProfile() {
  requireAuth();
  renderAppNav('profile');

  const form = document.getElementById('profile-form');
  const errBox = document.getElementById('form-error');
  const avatarInput = document.getElementById('avatar-input');
  const avatarPreview = document.getElementById('avatar-preview');
  const bio = document.getElementById('bio');
  const bioCount = document.getElementById('bio-count');
  let removeAvatar = false;

  let me;
  try {
    me = await refreshMe();
  } catch (err) {
    toast(err.message, 'error');
    return;
  }

  document.getElementById('cancel-link').href = `/profile.html?u=${encodeURIComponent(me.username)}`;
  avatarPreview.src = avatarSrc(me);
  avatarPreview.onerror = () => { avatarPreview.src = DEFAULT_AVATAR; };
  document.getElementById('name').value = me.name;
  document.getElementById('username').value = `@${me.username}`;
  bio.value = me.bio || '';
  bioCount.textContent = bio.value.length;
  document.getElementById('location').value = me.location || '';

  bio.addEventListener('input', () => { bioCount.textContent = bio.value.length; });

  avatarInput.addEventListener('change', () => {
    const file = avatarInput.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast('Image is too large (max 5 MB)', 'error');
      avatarInput.value = '';
      return;
    }
    removeAvatar = false;
    avatarPreview.src = URL.createObjectURL(file);
  });

  document.getElementById('remove-avatar').addEventListener('click', () => {
    avatarInput.value = '';
    removeAvatar = true;
    avatarPreview.src = DEFAULT_AVATAR;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.classList.add('hidden');
    const name = document.getElementById('name').value.trim();
    if (name.length < 2) {
      errBox.textContent = 'Name must be at least 2 characters.';
      errBox.classList.remove('hidden');
      return;
    }

    const fd = new FormData();
    fd.append('name', name);
    fd.append('bio', bio.value.trim());
    fd.append('location', document.getElementById('location').value.trim());
    if (avatarInput.files[0]) fd.append('avatar', avatarInput.files[0]);
    if (removeAvatar) fd.append('removeAvatar', 'true');

    const btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    btn.textContent = 'Saving...';
    try {
      const { user } = await api.put('/users/me', fd);
      Auth.setUser(user);
      toast('Profile updated 💚', 'success');
      setTimeout(() => { window.location.href = `/profile.html?u=${encodeURIComponent(user.username)}`; }, 600);
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
      btn.disabled = false;
      btn.textContent = 'Save profile';
    }
  });
})();
