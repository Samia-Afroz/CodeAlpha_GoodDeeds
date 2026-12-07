/* Landing page */
(function initLanding() {
  renderPublicNav();
  document.getElementById('year').textContent = new Date().getFullYear();

  // Show "Go to feed" buttons instead of "Join" when already logged in
  if (Auth.isLoggedIn()) {
    document.querySelectorAll('[data-guest]').forEach((el) => el.classList.add('hidden'));
    document.querySelectorAll('[data-member]').forEach((el) => el.classList.remove('hidden'));
  }

  // Category cards — image files live in /public/images/categories/
  const files = {
    Charity: 'charity.jpg',
    Environment: 'environment.jpg',
    'Helping People': 'helping-people.jpg',
    'Animal Welfare': 'animal-welfare.jpg',
    Education: 'education.jpg',
    'Community Service': 'community-service.jpg',
    'Random Acts of Kindness': 'kindness.jpg',
  };

  document.getElementById('cat-grid').innerHTML = CATEGORIES.map(
    (c) => `
      <a class="cat-card" href="${Auth.isLoggedIn() ? `/feed.html?category=${encodeURIComponent(c.name)}` : '/register.html'}">
        <img src="/images/categories/${files[c.name]}" alt="${c.name}" loading="lazy" onerror="this.classList.add('img-missing')" />
        <div class="overlay">
          <span class="emoji">${c.emoji}</span>
          <h3>${c.name}</h3>
          <p>${c.desc}</p>
        </div>
      </a>`
  ).join('');
})();
