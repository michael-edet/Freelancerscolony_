document.addEventListener('DOMContentLoaded', function() {
  // Mobile Menu Toggle
  const menuIcon = document.getElementById('menuIcon');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuIcon && mobileMenu) {
    menuIcon.addEventListener('click', function() {
      mobileMenu.classList.toggle('active');
    });

    const mobileLinks = mobileMenu.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', function() {
        mobileMenu.classList.remove('active');
      });
    });
  }

  // Header scroll effect
  const header = document.querySelector('.fixed-header');
  if (header) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // Education Hub Tabs (used on index.html)
  const tabBtns = document.querySelectorAll('.education .tab-btn');
  const tabContents = document.querySelectorAll('.education .tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));

      this.classList.add('active');
      const tabId = this.getAttribute('data-tab');
      const target = document.getElementById(tabId);
      if (target) target.classList.add('active');
    });
  });

  // Content Creation Tabs (used on index.html)
  const contentTabBtns = document.querySelectorAll('.content-tab-btn');
  const contentTabContents = document.querySelectorAll('.content-tab-content');

  contentTabBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      contentTabBtns.forEach(b => b.classList.remove('active'));
      contentTabContents.forEach(content => content.classList.remove('active'));

      this.classList.add('active');
      const tabId = this.getAttribute('data-content-tab');
      const target = document.getElementById(tabId);
      if (target) target.classList.add('active');
    });
  });

  // Smooth Scrolling for Anchor Links (guard against bare "#")
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#' || targetId.length < 2) return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });

  // Set current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Sync cart count across pages
  try {
    const cart = JSON.parse(localStorage.getItem('fc_cart') || '[]');
    const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = String(count);
    });
  } catch {
    // ignore storage errors
  }

  // Newsletter Form Submission
  document.querySelectorAll('.newsletter-form').forEach(newsletterForm => {
    newsletterForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const emailInput = this.querySelector('input[type="email"]');
      let msg = this.parentElement.querySelector('.newsletter-feedback');
      if (!msg) {
        msg = document.createElement('p');
        msg.className = 'newsletter-feedback';
        msg.style.marginTop = '12px';
        msg.style.color = '#FF6B00';
        msg.style.fontWeight = '600';
        this.insertAdjacentElement('afterend', msg);
      }
      msg.textContent = 'Thank you for subscribing to our newsletter!';
      if (emailInput) emailInput.value = '';
    });
  });
});