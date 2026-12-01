document.addEventListener('DOMContentLoaded', function() {
  // Content Tabs
  const tabBtns = document.querySelectorAll('.content-section .tab-btn');
  const tabContents = document.querySelectorAll('.content-section .tab-content');

  function activateTab(tabId) {
    const target = document.getElementById(tabId);
    if (!target) return;
    tabBtns.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    const matchingBtn = document.querySelector(`.content-section .tab-btn[data-tab="${tabId}"]`);
    if (matchingBtn) matchingBtn.classList.add('active');
    target.classList.add('active');
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      activateTab(this.getAttribute('data-tab'));
    });
  });

  // Support deep linking via ?tab=videos or ?tab=podcasts or #benefits
  const params = new URLSearchParams(window.location.search);
  const initialTab = params.get('tab');
  if (initialTab) {
    activateTab(initialTab);
  } else if (window.location.hash === '#benefits') {
    activateTab('podcasts');
  }

  // Live search filter on Content Creation page
  const searchInput = document.querySelector('.content-hero .search-box input');
  const searchBtn = document.querySelector('.content-hero .search-box button');

  function filterContent() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    document.querySelectorAll('.blog-card, .video-card, .podcast-card').forEach(card => {
      const text = card.textContent.toLowerCase();
      card.style.display = !q || text.includes(q) ? '' : 'none';
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterContent);
  }
  if (searchBtn) {
    searchBtn.addEventListener('click', function(e) {
      e.preventDefault();
      filterContent();
    });
  }
});