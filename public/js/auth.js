/* Login + Register pages */
(function initAuthPages() {
  // Already logged in? Go straight to the feed
  if (Auth.isLoggedIn()) {
    window.location.href = '/feed.html';
    return;
  }

  const errorBox = document.getElementById('form-error');
  const showError = (msg) => {
    errorBox.textContent = msg;
    errorBox.classList.remove('hidden');
  };
  const hideError = () => errorBox.classList.add('hidden');

  // Show / hide password
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
    });
  });

  const setLoading = (form, loading, text) => {
    const btn = form.querySelector('[type=submit]');
    btn.disabled = loading;
    btn.textContent = text;
  };

  /* ---------- Login ---------- */
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    if (qs('expired')) showError('Your session expired. Please log in again.');

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideError();
      const identifier = loginForm.identifier.value.trim();
      const password = loginForm.password.value;
      if (!identifier || !password) return showError('Please fill in both fields.');

      setLoading(loginForm, true, 'Logging in...');
      try {
        const { token, user } = await api.post('/auth/login', { identifier, password });
        Auth.setSession(token, user);
        window.location.href = '/feed.html';
      } catch (err) {
        showError(err.message);
        setLoading(loginForm, false, 'Log in');
      }
    });
  }

  /* ---------- Register ---------- */
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideError();
      const f = registerForm.elements;
      const data = {
        name: f.name.value.trim(),
        username: f.username.value.trim().toLowerCase(),
        email: f.email.value.trim(),
        password: f.password.value,
      };

      // Quick client-side checks (the server validates again)
      if (data.name.length < 2) return showError('Please enter your name.');
      if (!/^[a-z0-9_.]{3,30}$/.test(data.username)) return showError('Username must be 3-30 characters: letters, numbers, _ and . only.');
      if (!/^\S+@\S+\.\S+$/.test(data.email)) return showError('Please enter a valid email.');
      if (data.password.length < 6) return showError('Password must be at least 6 characters.');
      if (data.password !== f.confirm.value) return showError('Passwords do not match.');

      setLoading(registerForm, true, 'Creating account...');
      try {
        const { token, user } = await api.post('/auth/register', data);
        Auth.setSession(token, user);
        window.location.href = '/feed.html?welcome=1';
      } catch (err) {
        showError(err.message);
        setLoading(registerForm, false, 'Create account');
      }
    });
  }
})();
