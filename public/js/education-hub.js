document.addEventListener('DOMContentLoaded', function() {
  // Education Hub Tabs
  const tabBtns = document.querySelectorAll('.education-section .tab-btn');
  const tabContents = document.querySelectorAll('.education-section .tab-content');

  function activateTab(tabId) {
    const target = document.getElementById(tabId);
    if (!target) return;
    tabBtns.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    const matchingBtn = document.querySelector(`.education-section .tab-btn[data-tab="${tabId}"]`);
    if (matchingBtn) matchingBtn.classList.add('active');
    target.classList.add('active');
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      activateTab(this.getAttribute('data-tab'));
    });
  });

  // Support deep linking via ?tab=tutorials or ?tab=workshops
  const params = new URLSearchParams(window.location.search);
  const initialTab = params.get('tab');
  if (initialTab) {
    activateTab(initialTab);
  }

  // Live search filter on Education Hub
  const searchInput = document.querySelector('.education-hero .search-box input');
  const searchBtn = document.querySelector('.education-hero .search-box button');

  function filterEducation() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    document.querySelectorAll('.course-card, .tutorial-card, .workshop-card').forEach(card => {
      const text = card.textContent.toLowerCase();
      card.style.display = !q || text.includes(q) ? '' : 'none';
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterEducation);
  }
  if (searchBtn) {
    searchBtn.addEventListener('click', function(e) {
      e.preventDefault();
      filterEducation();
    });
  }
});